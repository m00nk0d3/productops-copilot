// Audit log — append-only, reversible, every claim cited to a specific id.
// See docs/DESIGN.md §4/§8 and docs/REQUIREMENTS.md F-4 / N-5.

import { appendFileSync } from 'node:fs';

export interface AuditEntry {
  at: string;
  actor: string;
  kind: 'read' | 'advisory' | 'write';
  source: string;
  ids: string[];
  note: string;
}

/**
 * Append-only JSONL audit log. Nothing is ever deleted, so any advice is
 * reversible and auditable by a PO. Writes are JSON lines so the log stays
 * machine-readable and cheap to grep.
 */
export class AuditLogger {
  private readonly path: string;

  constructor(opts: { path: string }) {
    this.path = opts.path;
  }

  private logLine(entry: AuditEntry): void {
    const line = JSON.stringify(entry);
    appendFileSync(this.path, line + '\n', { encoding: 'utf8', flag: 'a' });
  }

  read(source: string, ids: string[], note: string, actor = 'system'): void {
    this.logLine({ at: new Date().toISOString(), actor, kind: 'read', source, ids, note });
  }

  advisory(source: string, ids: string[], note: string, actor = 'system'): void {
    this.logLine({ at: new Date().toISOString(), actor, kind: 'advisory', source, ids, note });
  }

  write(source: string, id: string, note: string, actor = 'system'): void {
    this.logLine({ at: new Date().toISOString(), actor, kind: 'write', source, ids: [id], note });
  }
}
