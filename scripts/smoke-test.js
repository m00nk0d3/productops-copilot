#!/usr/bin/env node
// smoke-test.js — offline workspace contract check for the Phase 0 specs tree.
//
// The repository root is a specs-and-mockups workspace (no runtime product
// code). There is no established test framework, so the "test" script is a
// lightweight, deterministic gate: the spec/mockup artifacts this tree is
// responsible for must be present and its shell helpers must be well-formed.
// This is a regression check — a missing or renamed artifact fails the run —
// and it reports exactly what it finds. It performs no network I/O.
'use strict';

const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SCRIPTS = path.join(ROOT, 'scripts');

// Artifacts this Phase 0 tree is responsible for. A missing entry is a
// genuine regression (spec or mockup removed), so it fails the gate.
const REQUIRED = [
  'README.md',
  'docs/DESIGN.md',
  'docs/DESIGN-REFERENCE.md',
  'docs/REQUIREMENTS.md',
  'issues/INDEX.md',
  'issues/10-github-connector.md',
  'figma-plugin/screens/index.html',
  'scripts/issue-state.sh',
];

const failures = [];

for (const rel of REQUIRED) {
  const abs = path.join(ROOT, rel);
  const ok = fs.existsSync(abs) && fs.statSync(abs).isFile();
  if (!ok) failures.push(rel);
}

// Shell helpers must be syntactically valid.
for (const file of fs.existsSync(SCRIPTS) ? fs.readdirSync(SCRIPTS) : []) {
  if (!file.endsWith('.sh')) continue;
  const abs = path.join(SCRIPTS, file);
  try {
    execFileSync('bash', ['-n', abs], { stdio: 'ignore' });
  } catch (err) {
    failures.push(`bash -n ${file}`);
  }
}

// Dev-only scripts (secret + network) are intentionally excluded from the
// offline gate. test-figma.js reads FIGMA_TOKEN and calls the Figma API; it is
// wired to `npm run test:figma` (manual) and must never be a REQUIRED artifact.
const DEV_ONLY = ['scripts/test-figma.js'];
const devOnlyPresent = DEV_ONLY.every((rel) => {
  const abs = path.join(ROOT, rel);
  return fs.existsSync(abs) && fs.statSync(abs).isFile();
});
if (!devOnlyPresent) failures.push('dev-only script missing');
const devOnlyNotRequired = !REQUIRED.some((rel) => rel === 'scripts/test-figma.js');
if (!devOnlyNotRequired) failures.push('dev-only script must not be in REQUIRED');

if (failures.length) {
  console.error(`smoke-test: ${failures.length} problem(s):`);
  for (const rel of failures) console.error(`  - ${rel}`);
  process.exit(1);
}

console.log('smoke-test: ok — workspace contract intact');
process.exit(0);
