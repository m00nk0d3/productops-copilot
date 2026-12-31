// GitHub REST API response shapes (read-only, GET endpoints).
// Minimal fields the connector consumes; the GitHub API returns far more.
// See docs/DESIGN.md §3/§4 for the shared abstraction this maps into.

export interface GitHubUser {
  login: string;
  id: number;
}

export interface GitHubLabel {
  id: number;
  name: string;
  color: string;
}

export interface GitHubComment {
  id: number;
  user: GitHubUser | null;
  body: string | null;
  created_at: string;
}

/** A GitHub issue OR pull request: the /issues and /pulls endpoints return the
 * same object; a PR additionally carries a `pull_request` key. */
export interface GitHubIssueLike {
  id: number;
  number: number;
  title: string;
  state: 'open' | 'closed';
  user: GitHubUser | null;
  labels: GitHubLabel[];
  comments: GitHubComment[];
  created_at: string;
  updated_at: string;
  closed_at: string | null;
  html_url: string;
  /** Present only on pull requests. */
  pull_request?: {
    url: string;
    merged_at: string | null;
    merge_commit_sha: string | null;
  };
  /**
   * GitHub returns this as an array of comment objects, or as a count (number)
   * when comments are not fully expanded. Normalized by historyFromComments.
   */
  comments: GitHubComment[] | number;
  /** Linked records, as `{ id, number }`. */
  link?: { issues: { id: number; number: number }[] };
}

export interface GitHubCommit {
  sha: string;
  short_sha: string;
  commit: {
    message: string;
    author: { name: string; email: string } | null;
    committer: { name: string; email: string } | null;
  };
  author_date: string;
  commit_url: string;
  html_url: string;
}

export interface GitHubRepo {
  full_name: string;
  default_branch: string;
}

/** Normalized repo context passed to the normalizer so ids are consistent. */
export interface RepoContext {
  owner: string;
  repo: string;
}
