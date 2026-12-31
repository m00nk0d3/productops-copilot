// Live integration test: drives the connector against a real public GitHub repo
// and asserts it returns normalized records citing real GitHub ids.
//
// This is NOT part of the offline `npm test` gate (kept in test/integration/ so
// the committed contract gate stays network-free). Run explicitly:
//   npm run test:live
//
// SKIP_LIVE_TESTS=1 registers no test, so the deterministic gate stays
// network-free. (Node v22.24.0's test runner lacks test.skipIf, so we guard
// registration with a top-level function instead of inline skipIf.)

import test from 'node:test';
import assert from 'node:assert/strict';
import { GitHubConnector } from '../../src/github/github-connector.ts';
import type { IssueAbstraction } from '../../src/core/issue.ts';

const REPO = process.env.GITHUB_REPOSITORY ?? 'm00nk0d3/productops-copilot';

function main(): void {
  if (process.env.SKIP_LIVE_TESTS === '1') return;

  test('GitHub connector: live read-only fetch against a real repo', async () => {
    const connector = new GitHubConnector({ owner: REPO.split('/')[0], repo: REPO.split('/')[1], maxPages: 1 });
    const items: IssueAbstraction[] = await connector.fetch();

    assert.ok(items.length > 0, `expected records from ${REPO}, got none`);
    assert.ok(items.every((i) => i.source === 'github'), 'every record is sourced from github');

    const issues = items.filter((i) => i.type === 'issue' || i.type === 'pull_request');
    assert.ok(issues.length > 0, 'expected at least one issue/PR');
    for (const issue of issues) {
      assert.ok(issue.id.includes('#'), `issue id should be human-citable, got ${issue.id}`);
      assert.ok(['open', 'closed'].includes(issue.status), `unexpected status ${issue.status}`);
      assert.ok(['p0', 'p1', 'p2', 'p3'].includes(issue.priority), `unexpected priority ${issue.priority}`);
    }

    const commits = items.filter((i) => i.type === 'commit');
    assert.ok(commits.length > 0, 'expected at least one commit');
    for (const commit of commits) {
      assert.match(commit.id, /@[a-f0-9]{7,40}$/i, `commit id should carry a short sha, got ${commit.id}`);
    }
  });
}

main();
