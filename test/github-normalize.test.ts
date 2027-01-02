// Offline, deterministic tests for the normalization core (no network I/O).
// Mirrors the repo's smoke-test philosophy: a committed contract gate that
// fails if the abstraction shape drifts. Run: npm test.

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  historyFromComments,
  normalizeCommit,
  normalizeIssueLike,
  priorityFromLabels,
} from '../src/github/github-normalize.ts';

const ctx = { owner: 'm00nk0d3', repo: 'productops-copilot' };
const project = `${ctx.owner}/${ctx.repo}`;

function makeIssue(overrides = {}) {
  return {
    id: 999,
    number: 5,
    title: 'Add regression gate',
    state: 'open',
    user: { login: 'marco', id: 1 },
    labels: [{ id: 1, name: 'p1', color: 'c1' }],
    comments: [
      { id: 10, user: { login: 'ana', id: 2 }, body: 'can we scope this?', created_at: '2026-12-28T10:00:00Z' },
      { id: 11, user: { login: 'lee', id: 3 }, body: 'yes, small', created_at: '2026-12-28T09:00:00Z' },
    ],
    created_at: '2026-12-28T08:00:00Z',
    updated_at: '2026-12-28T10:05:00Z',
    closed_at: null,
    html_url: 'https://github.com/m00nk0d3/productops-copilot/issues/5',
    link: { issues: [{ id: 100, number: 123 }] },
    ...overrides,
  };
}

test('normalizeIssueLike maps a native issue into the shared abstraction', () => {
  const ab = normalizeIssueLike(ctx, makeIssue());

  assert.equal(ab.id, `${project}#5`);
  assert.equal(ab.type, 'issue');
  assert.equal(ab.status, 'open');
  assert.equal(ab.priority, 'p1');
  assert.equal(ab.project, project);
  assert.equal(ab.source, 'github');
  assert.ok(Array.isArray(ab.history));
  assert.equal(ab.linked.length, 1);
  assert.equal(ab.linked[0], `${project}#123`);
  assert.deepEqual(ab.history[0], {
    kind: 'status',
    at: '2026-12-28T08:00:00Z',
    by: 'marco',
    note: 'Opened: Add regression gate',
  });
  // comments are ordered oldest-first
  assert.equal(ab.history[1].by, 'lee');
  assert.equal(ab.history[1].note, 'yes, small');
});

test('a pull request normalizes to type pull_request, not issue', () => {
  const ab = normalizeIssueLike(ctx, makeIssue({ pull_request: { url: 'x', merged_at: null, merge_commit_sha: 'abc' } }));
  assert.equal(ab.type, 'pull_request');
  assert.equal(ab.id, `${project}#5`);
});

test('priorityFromLabels honors common conventions and defaults to p3', () => {
  assert.equal(priorityFromLabels([{ name: 'P0', color: 'c' }]), 'p0');
  assert.equal(priorityFromLabels([{ name: 'priority: P1', color: 'c' }]), 'p1');
  assert.equal(priorityFromLabels([{ name: 'High', color: 'c' }]), 'p1');
  assert.equal(priorityFromLabels([{ name: 'Medium', color: 'c' }]), 'p2');
  assert.equal(priorityFromLabels([{ name: 'Low', color: 'c' }]), 'p3');
  assert.equal(priorityFromLabels([{ name: 'blocked-by', color: 'c' }]), 'p3');
  assert.equal(priorityFromLabels([]), 'p3');
});

test('normalizeCommit maps a commit with id by short sha and parses linked refs', () => {
  const ab = normalizeCommit(ctx, {
    sha: 'abcdef1234567890',
    short_sha: 'abcdef1',
    commit: {
      message: 'Fix login race\n\nCloses #45\nRelated to #7',
      author: { name: 'Ana', email: 'a@x.io' },
      committer: { name: 'Ana', email: 'a@x.io' },
    },
    author_date: '2026-12-29T12:00:00Z',
    commit_url: 'https://api.github.com/repos/m00nk0d3/productops-copilot/commits/abcdef1',
    html_url: 'https://github.com/m00nk0d3/productops-copilot/commit/abcdef1',
  });

  assert.equal(ab.id, `${project}@abcdef1`);
  assert.equal(ab.type, 'commit');
  assert.equal(ab.status, 'committed');
  assert.equal(ab.priority, 'p3');
  assert.equal(ab.history[0].kind, 'commit');
  assert.equal(ab.history[0].by, 'Ana');
  assert.equal(ab.history[0].note, 'Fix login race');
  assert.deepEqual(ab.linked, [`${project}#45`, `${project}#7`]);
});

test('comment history is ordered oldest-first even when source order is reversed', () => {
  const ab = normalizeIssueLike(ctx, makeIssue());
  assert.equal(ab.history[1].at, '2026-12-28T09:00:00Z');
  assert.equal(ab.history[2].at, '2026-12-28T10:00:00Z');
});

// ---------------------------------------------------------------------------
// Expanded comment threads (the path the GitHubConnector opens up by adding
// `?comments=100` to /issues and /pulls: GitHub then returns `comments` as a
// full array of objects instead of a bare count). These tests assert that such
// threads normalize into ordered, oldest-first history events.
// ---------------------------------------------------------------------------

test('expanded comments normalize into ordered, oldest-first history events', () => {
  // Comments supplied out of chronological order to prove the sort.
  const ab = normalizeIssueLike(ctx, makeIssue({
    comments: [
      { id: 30, user: { login: 'zoe', id: 4 }, body: 'third', created_at: '2026-12-28T11:00:00Z' },
      { id: 29, user: { login: 'yan', id: 5 }, body: 'first', created_at: '2026-12-28T09:30:00Z' },
      { id: 28, user: { login: 'xan', id: 6 }, body: 'second', created_at: '2026-12-28T10:15:00Z' },
    ],
  }));

  // [Opened] then every expanded comment, oldest-first.
  assert.equal(ab.history.length, 4);
  assert.equal(ab.history[0].kind, 'status');
  assert.equal(ab.history[0].by, 'marco');
  assert.equal(ab.history[0].note, 'Opened: Add regression gate');

  const comments = ab.history.slice(1);
  assert.equal(comments.length, 3);
  assert.deepEqual(comments.map((c) => c.kind), ['comment', 'comment', 'comment']);
  assert.deepEqual(comments.map((c) => c.by), ['yan', 'xan', 'zoe']); // oldest-first
  assert.deepEqual(comments.map((c) => c.at), [
    '2026-12-28T09:30:00Z',
    '2026-12-28T10:15:00Z',
    '2026-12-28T11:00:00Z',
  ]);
  assert.deepEqual(comments.map((c) => c.note), ['first', 'second', 'third']);
  // A commented issue now carries comment history beyond just "Opened".
  assert.ok(ab.history.length > 1, 'commented issue should have history length > 1');
});

test('historyFromComments expands an array into ordered oldest-first events', () => {
  const events = historyFromComments([
    { id: 1, user: { login: 'b', id: 1 }, body: 'later', created_at: '2026-01-02T12:00:00Z' },
    { id: 2, user: { login: 'a', id: 2 }, body: 'earlier', created_at: '2026-01-01T08:00:00Z' },
  ]);
  assert.deepEqual(events.map((e) => e.by), ['a', 'b']);
  assert.deepEqual(events.map((e) => e.note), ['earlier', 'later']);
});

test('historyFromComments degrades a bare count to no comment events (defensive)', () => {
  // When the API returns `comments` as a number (count, no expansion), there is
  // nothing to expand — callers get an empty comment list, never a crash.
  assert.deepEqual(historyFromComments(7), []);
});
