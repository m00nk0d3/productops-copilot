// GitHub connector — reads issues/PRs/commits read-only and normalizes them
// into the shared issue abstraction. Read-only in v1: GET requests only.
// See docs/DESIGN.md §4 and issues/10-github-connector.md.

import type { Connector, IssueAbstraction } from '../core/issue.ts';
import type { GitHubCommit, GitHubIssueLike } from './github-types.ts';
import { normalizeCommit, normalizeIssueLike } from './github-normalize.ts';

/** Thrown for any non-2xx GitHub response; carries status + rate-limit info. */
export class GitHubConnectorError extends Error {
  readonly status: number;
  readonly rateLimitRemaining: number | null;
  readonly rateLimitReset: number | null;
  constructor(message: string, status = 0, rateLimitRemaining: number | null = null, rateLimitReset: number | null = null) {
    super(message);
    this.name = 'GitHubConnectorError';
    this.status = status;
    this.rateLimitRemaining = rateLimitRemaining;
    this.rateLimitReset = rateLimitReset;
  }
}

/** Minimal HTTP client over the GitHub REST API. GET-only. */
export class GitHubClient {
  private readonly baseUrl = 'https://api.github.com';
  private readonly token: string | undefined;
  private readonly userAgent: string;
  private readonly onRateLimit?: () => void;

  constructor(opts: { token?: string; userAgent?: string; onRateLimit?: () => void }) {
    this.token = opts.token;
    this.userAgent = opts.userAgent ?? 'productops-copilot/0.1';
    this.onRateLimit = opts.onRateLimit;
  }

  /** Fetch a GET endpoint as JSON, flattening array responses and following `next` pagination links. */
  async getArray<T>(path: string, maxPages = 1): Promise<T[]> {
    const pages: T[] = [];
    let url = this.baseUrl + path;
    for (let page = 0; page < maxPages; page++) {
      const resp = await this.get(url);
      if (resp.status >= 400) {
        throw new GitHubConnectorError(await this.readableError(resp), resp.status);
      }
      const data = await resp.json();
      // GitHub returns arrays for list endpoints (issues/pulls/commits); a
      // single object for scalar endpoints. Normalize both to a list.
      const items = Array.isArray(data) ? data : [data];
      pages.push(...items);
      url = this.nextLink(resp);
      if (!url) break;
    }
    return pages;
  }

  /** Fetch a single GET endpoint as one JSON object. */
  async getObject<T>(path: string): Promise<T> {
    const resp = await this.get(this.baseUrl + path);
    if (resp.status >= 400) {
      throw new GitHubConnectorError(await this.readableError(resp), resp.status);
    }
    return (await resp.json()) as T;
  }

  private async get(url: string): Promise<Response> {
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': this.userAgent,
    };
    if (this.token) headers.Authorization = `Bearer ${this.token}`;

    const resp = await fetch(url, { method: 'GET', headers });
    if (resp.status === 403) {
      this.onRateLimit?.();
      const remaining = resp.headers.get('X-RateLimit-Remaining');
      const reset = resp.headers.get('X-RateLimit-Reset');
      throw new GitHubConnectorError(
        'GitHub rate limit reached (HTTP 403). Set GITHUB_TOKEN to raise the limit, or wait for the window to reset.',
        403,
        remaining ? Number(remaining) : null,
        reset ? Number(reset) : null,
      );
    }
    if (resp.status >= 400) {
      throw new GitHubConnectorError(await this.readableError(resp), resp.status);
    }
    return resp;
  }

  /** Parse the `Link` header for the `rel="next"` URL, or null if none. */
  private nextLink(resp: Response): string | null {
    const link = resp.headers.get('Link');
    if (!link) return null;
    const m = /<([^>]+)>;\s*rel="next"/.exec(link);
    return m ? m[1] : null;
  }

  /** Turn an error body into a short, human-readable message. */
  private async readableError(resp: Response): Promise<string> {
    try {
      const body = await resp.text();
      return body.slice(0, 200).trim();
    } catch {
      return `HTTP ${resp.status}`;
    }
  }
}

export interface GitHubConnectorConfig {
  owner: string;
  repo: string;
  token?: string;
  /** Max pages to follow per endpoint (public API is 60 req/min unauth). */
  maxPages?: number;
  /** Optional sink for read-audit hooks. */
  onRead?: (ids: string[]) => void;
}

/**
 * Pluggable GitHub connector. Maps native Issue/PR/Commit into the shared
 * issue abstraction. Read-only: only GET endpoints are ever called.
 */
export class GitHubConnector implements Connector {
  readonly source = 'github' as const;
  readonly name = 'GitHub';

  private readonly config: GitHubConnectorConfig;

  constructor(config: GitHubConnectorConfig) {
    this.config = config;
  }

  async fetch(): Promise<IssueAbstraction[]> {
    const client = new GitHubClient({ token: this.config.token, userAgent: 'productops-copilot/0.1', onRateLimit: () => {} });
    const ctx = { owner: this.config.owner, repo: this.config.repo };
    const abstractions: IssueAbstraction[] = [];

    // `comments=100` expands each issue/PR's `comments` field from a bare
    // COUNT to an array of up to 100 comment objects. Without it,
    // historyFromComments() has nothing to expand and every issue normalizes
    // to history = [Opened only]. Still a GET, still read-only, one request.
    const issues = await client.getArray<GitHubIssueLike[]>(
      `/repos/${this.config.owner}/${this.config.repo}/issues?state=all&per_page=100&comments=100`,
      this.config.maxPages ?? 1,
    );
    for (const gh of issues) {
      if (!gh.pull_request) {
        abstractions.push(normalizeIssueLike(ctx, gh));
      }
    }

    const prs = await client.getArray<GitHubIssueLike[]>(
      `/repos/${this.config.owner}/${this.config.repo}/pulls?state=all&per_page=100&comments=100`,
      this.config.maxPages ?? 1,
    );
    for (const gh of prs) {
      abstractions.push(normalizeIssueLike(ctx, gh));
    }

    const commits = await client.getArray<GitHubCommit>(
      `/repos/${this.config.owner}/${this.config.repo}/commits?per_page=100`,
      this.config.maxPages ?? 1,
    );
    for (const gh of commits) {
      abstractions.push(normalizeCommit(ctx, gh));
    }

    if (this.config.onRead) this.config.onRead(abstractions.map((a) => a.id));
    return abstractions;
  }

  async fetchIssues(): Promise<IssueAbstraction[]> {
    const client = new GitHubClient({ token: this.config.token, userAgent: 'productops-copilot/0.1' });
    const ctx = { owner: this.config.owner, repo: this.config.repo };
    // `comments=100` expands the comment thread (see fetch() for why).
    const issues = await client.getArray<GitHubIssueLike[]>(
      `/repos/${this.config.owner}/${this.config.repo}/issues?state=all&per_page=100&comments=100`,
      this.config.maxPages ?? 1,
    );
    return issues.map((gh) => normalizeIssueLike(ctx, gh));
  }

  async fetchPullRequests(): Promise<IssueAbstraction[]> {
    const client = new GitHubClient({ token: this.config.token, userAgent: 'productops-copilot/0.1' });
    const ctx = { owner: this.config.owner, repo: this.config.repo };
    // `comments=100` expands the comment thread (see fetch() for why).
    const prs = await client.getArray<GitHubIssueLike[]>(
      `/repos/${this.config.owner}/${this.config.repo}/pulls?state=all&per_page=100&comments=100`,
      this.config.maxPages ?? 1,
    );
    return prs.map((gh) => normalizeIssueLike(ctx, gh));
  }

  async fetchCommits(): Promise<IssueAbstraction[]> {
    const client = new GitHubClient({ token: this.config.token, userAgent: 'productops-copilot/0.1' });
    const ctx = { owner: this.config.owner, repo: this.config.repo };
    const commits = await client.getArray<GitHubCommit>(
      `/repos/${this.config.owner}/${this.config.repo}/commits?per_page=100`,
      this.config.maxPages ?? 1,
    );
    return commits.map((gh) => normalizeCommit(ctx, gh));
  }
}
