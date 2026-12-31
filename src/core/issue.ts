// Shared issue abstraction — the seam between heterogeneous sources and the agent.
// Every connector maps its native model into this shape. Get this right and
// connectors are trivial; get it wrong and every connector rebuilds the mess.
// See docs/DESIGN.md §3.

/** Native record type per source. */
export type IssueType = 'issue' | 'pull_request' | 'commit' | 'milestone';

/** Supported source identifiers. */
export type Source = 'jira' | 'github' | 'gitlab' | 'linear';

/** Prioritized severity, ordered p0 (highest) → p3 (lowest). */
export type Priority = 'p0' | 'p1' | 'p2' | 'p3';

/** A single ordered, cited event in a record's history. */
export interface HistoryEvent {
  /** Event kind. */
  kind: 'status' | 'comment' | 'link' | 'commit';
  /** ISO 8601 timestamp, exactly as reported by the source. */
  at: string;
  /** Actor / author / system label from the source. */
  by: string;
  /** Human-readable note. */
  note: string;
}

/**
 * One normalized record: a GitHub issue, PR, or commit (or a record from any
 * other source). This is the unit the advisory agent reasons over.
 */
export interface IssueAbstraction {
  /** Unique, human-citable id, e.g. `m00nk0d3/productops-copilot#5`. */
  id: string;
  /** Native record type for this source. */
  type: IssueType;
  /** Current status (source-dependent, e.g. `open` / `closed` / `committed`). */
  status: string;
  /** Prioritized severity. */
  priority: Priority;
  /** Owning project / repository, e.g. `m00nk0d3/productops-copilot`. */
  project: string;
  /** Source this record came from. */
  source: Source;
  /** Ordered, cited history events. */
  history: HistoryEvent[];
  /** Linked records, as their normalized ids. */
  linked: string[];
}

/**
 * Pluggable connector contract. Each connector maps its native model into the
 * shared abstraction (docs/DESIGN.md §4). Adapters, not rewrites.
 */
export interface Connector {
  /** Source this connector reads. */
  readonly source: Source;
  /** Human-readable connector name. */
  readonly name: string;
  /** Fetch every record this connector exposes, in a stable order. */
  fetch(): Promise<IssueAbstraction[]>;
}

/** A logged read/advisory action. Every claim is cited to a specific id. */
export interface AuditEntry {
  at: string;
  actor: string;
  kind: 'read' | 'advisory' | 'write';
  source: Source;
  id: string;
  note: string;
}
