// Pure normalization: GitHub API shapes → the shared issue abstraction.
// No network I/O here — this is the deterministic, offline-testable core.
// See docs/DESIGN.md §3/§4.

import type {
  Connector,
  HistoryEvent,
  IssueAbstraction,
  IssueType,
  Priority,
  Source,
} from '../core/issue.ts';
import type {
  GitHubComment,
  GitHubCommit,
  GitHubIssueLike,
  GitHubLabel,
  RepoContext,
} from './github-types.ts';

/** Priority from labels, by common convention (case-insensitive). */
export function priorityFromLabels(labels: GitHubLabel[]): Priority {
  const list = Array.isArray(labels) ? labels : [];
  const names = list.map((l) => l.name.toLowerCase());
  // "priority: P1" style labels first — the bare "priority" prefix must not
  // hijack the p0/p1/p2/p3 scan below.
  const priorityLabel = names.find((n) => n.startsWith('priority:'));
  if (priorityLabel !== undefined) {
    return rankFromValue(priorityLabel.slice('priority:'.length).trim());
  }
  const hit = names.find((n) => {
    if (/^p0/.test(n) || n === '0') return true;
    if (/^p1/.test(n) || n === '1') return true;
    if (/^p2/.test(n) || n === '2') return true;
    if (/^p3/.test(n) || n === '3') return true;
    if (n === 'blocker' || n === 'critical' || n === 'urgent' || n === 'severe') return true;
    if (n === 'high') return true;
    if (n === 'medium' || n === 'moderate') return true;
    if (n === 'low' || n === 'trivial') return true;
    return false;
  });
  if (hit === undefined) return 'p3';
  if (/^p0/.test(hit)) return 'p0';
  if (/^p1/.test(hit)) return 'p1';
  if (/^p2/.test(hit)) return 'p2';
  if (/^p3/.test(hit)) return 'p3';
  if (/blocker|critical|urgent|severe/.test(hit)) return 'p0';
  if (/high/.test(hit)) return 'p1';
  if (/medium|moderate/.test(hit)) return 'p2';
  if (/low|trivial/.test(hit)) return 'p3';
  return 'p3';
}

/** Map a normalized priority label value (e.g. "p1", "high") to p0-p3. */
function rankFromValue(v: string): Priority {
  if (/^p0/.test(v)) return 'p0';
  if (/^p1/.test(v)) return 'p1';
  if (/^p2/.test(v)) return 'p2';
  if (/^p3/.test(v)) return 'p3';
  if (/blocker|critical|urgent|severe/.test(v)) return 'p0';
  if (/high/.test(v)) return 'p1';
  if (/medium|moderate/.test(v)) return 'p2';
  if (/low|trivial/.test(v)) return 'p3';
  return 'p3';
}

/** Ordered history events from an issue's comments. */
export function historyFromComments(comments: GitHubComment[] | number): HistoryEvent[] {
  // GitHub returns `comments` as a count (number) unless fully expanded;
  // normalize to an array so callers never touch a non-array.
  const list = Array.isArray(comments) ? comments : [];
  return list
    .slice()
    .sort((a, b) => (a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : 0))
    .map((c) => ({
      kind: 'comment',
      at: c.created_at,
      by: c.user?.login ?? 'unknown',
      note: (c.body ?? '').trim() || '(no content)',
    }));
}

/** Normalize a GitHub issue or pull request into the shared abstraction. */
export function normalizeIssueLike(
  ctx: RepoContext,
  gh: GitHubIssueLike,
): IssueAbstraction {
  const project = `${ctx.owner}/${ctx.repo}`;
  const isPr = !!gh.pull_request;
  const id = `${project}#${gh.number}`;
  const priority = priorityFromLabels(gh.labels);

  const history: HistoryEvent[] = historyFromComments(gh.comments);
  if (gh.user) {
    history.unshift({
      kind: 'status',
      at: gh.created_at,
      by: gh.user.login,
      note: `Opened: ${gh.title}`,
    });
  }

  const linked: string[] = [];
  if (gh.link?.issues) {
    for (const l of gh.link.issues) linked.push(`${project}#${l.number}`);
  }

  return {
    id,
    type: isPr ? 'pull_request' : 'issue',
    status: gh.state,
    priority,
    project,
    source: 'github',
    history,
    linked,
  };
}

/** Parse issue references (e.g. `Fixes #123`, `Closes #45`, bare `#7`) from text. */
function issueRefsFromText(text: string, project: string): string[] {
  const refs = new Set<string>();
  // Two forms: a keyword before the hash ("Closes #45"), or a bare "#7".
  const re = /\b(?:Fix(?:es|ed)?|Closes|Closed|Resolves|Related to|Refs?)\s*#(\d+)|#(\d+)\b/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    const n = m[1] ?? m[2];
    if (n) refs.add(`${project}#${n}`);
  }
  return [...refs];
}

/** Normalize a GitHub commit into the shared abstraction. */
export function normalizeCommit(
  ctx: RepoContext,
  gh: GitHubCommit,
): IssueAbstraction {
  const project = `${ctx.owner}/${ctx.repo}`;
  const author = gh.commit.author?.name ?? gh.commit.committer?.name ?? 'unknown';
  const email = gh.commit.author?.email ?? gh.commit.committer?.email ?? '';
  const subject = (gh.commit.message ?? '').split('\n')[0].trim();
  const shortSha = (gh.sha ?? '').slice(0, 7);

  const linked = issueRefsFromText(gh.commit.message, project);

  return {
    id: `${project}@${shortSha}`,
    type: 'commit',
    status: 'committed',
    priority: 'p3',
    project,
    source: 'github',
    history: [
      {
        kind: 'commit',
        at: gh.author_date,
        by: author,
        note: subject || '(no message)',
      },
    ],
    linked,
  };
}
