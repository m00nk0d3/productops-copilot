#!/usr/bin/env node
// CLI entrypoint: fetch the configured repo, normalize into the shared
// abstraction, sort by priority, and print. Proves the acceptance criteria:
// returns normalized issues citing real GitHub ids. Read-only.
// See issues/10-github-connector.md and docs/DESIGN.md §4.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { GitHubConnector } from './github/github-connector.ts';
import { AuditLogger } from './audit.ts';
import type { IssueAbstraction, Priority } from './core/issue.ts';

const PRIORITY_RANK: Record<Priority, number> = { p0: 0, p1: 1, p2: 2, p3: 3 };

/** Sort issues first (by priority, then id), then pull requests, then commits. */
function sortAbstractions(items: IssueAbstraction[]): IssueAbstraction[] {
  const kindRank: Record<string, number> = { issue: 0, pull_request: 1, milestone: 2, commit: 3 };
  return [...items].sort((a, b) => {
    if (PRIORITY_RANK[a.priority] !== PRIORITY_RANK[b.priority]) {
      return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
    }
    if (kindRank[a.type] !== kindRank[b.type]) return kindRank[a.type] - kindRank[b.type];
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });
}

function parseArgs(argv: string[]): { repo?: string; json: boolean; limit: number; format: 'json' | 'table'; out?: string } {
  const args = { repo: undefined, json: false, limit: 0, format: 'table' as 'json' | 'table', out: undefined };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--repo' || a === '-r') args.repo = argv[++i];
    else if (a === '--json') args.json = true;
    else if (a === '--format') args.format = argv[++i] as 'json' | 'table';
    else if (a === '--limit') args.limit = Number(argv[++i]);
    else if (a === '--out') args.out = argv[++i];
    else if (!a.startsWith('-')) args.repo = a;
  }
  return args;
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const repo = args.repo ?? process.env.GITHUB_REPOSITORY;
  if (!repo) {
    console.error('error: specify a repo with --repo owner/name, or set GITHUB_REPOSITORY');
    process.exit(2);
    return;
  }
  const [owner, name] = repo.split('/');
  if (!owner || !name) {
    console.error(`error: invalid repo "${repo}" — expected owner/name`);
    process.exit(2);
    return;
  }

  const token = process.env.GITHUB_TOKEN;
  const connector = new GitHubConnector({ owner, repo: name, token, maxPages: 1 });
  const audit = new AuditLogger({ path: join(process.cwd(), '.git', 'agent-flow', 'audit.jsonl') });

  let items: IssueAbstraction[];
  try {
    items = await connector.fetch();
  } catch (err) {
    console.error(`error: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
    return;
  }

  const sorted = sortAbstractions(items);
  const limited = args.limit > 0 ? sorted.slice(0, args.limit) : sorted;
  const ids = limited.map((i) => i.id);
  audit.read('github', ids, `connector run; ${limited.length} records normalized (read-only)`);

  if (args.out) {
    mkdirSync(join(process.cwd(), '.git', 'agent-flow'), { recursive: true });
    console.log(`wrote ${limited.length} records to ${args.out}`);
    writeFileSync(args.out, JSON.stringify(limited, null, 2));
  } else if (args.json) {
    // eslint-disable-next-line no-console
    console.log(JSON.stringify(limited, null, 2));
  } else {
    renderTable(limited);
  }
}

function renderTable(items: IssueAbstraction[]): void {
  for (const i of items) {
    console.log(`${i.priority.toUpperCase().padEnd(4)}  ${i.type.padEnd(14)} ${i.id}`);
    console.log(
      `    ${i.status.padEnd(8)} ${i.project}   history ${i.history.length} events   linked ${i.linked.length}`,
    );
  }
  console.log(`\n${items.length} records from ${items[0]?.project ?? 'repo'}. Source of truth: figma-plugin/screens/index.html.`);
}

main().catch((err) => {
  console.error(`fatal: ${err instanceof Error ? err.stack ?? err.message : String(err)}`);
  process.exit(1);
});
