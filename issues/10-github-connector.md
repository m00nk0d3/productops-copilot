---
title: "GitHub connector — Phase 0 source"
phase: "1"
screen: "-"
mockup: "-"
blocks: "connector"
connector: "github (Phase 1); pluggable adapter onto the shared issue abstraction"
---

## Summary
Wire the GitHub connector onto the shared issue abstraction (`docs/DESIGN.md` §3). It reads issues/PRs/commits from a configured repo, normalizes them into `issue(id, type, status, priority, project, source, history[], linked[])`, and feeds them to the advisory surface. This is the Phase 0 source that makes the MVP demoable.

## Reference
- **Architecture:** `docs/DESIGN.md` §3 (issue abstraction) §4 (context assembly) §8 (guardrails).
- **Product:** `docs/PRODUCT.md` §6 (MVP scope), §7 (Phase 0 connector source = OPEN).

## Build
- **Connector interface:** map GitHub native model (Issue / PR / Commit) into the shared issue abstraction. Pluggable adapter — not a rewrite.
- **Auth:** OAuth (matching `docs/REQUIREMENTS.md`).
- **Normalization:** each GitHub issue → `issue { id, type:'issue', status, priority, project, source:'github', history[], linked[] }`.
- **Context assembly:** for each advisory question, assemble the issue + its history + relevant roadmap note + past incidents on that dependency.
- **Guardrails:** read-only in v1; every change logged + reversible; every claim cited to a specific issue/commit.

## Acceptance
- [ ] Connector returns normalized issues citing real GitHub ids.
- [ ] Reads are read-only; no destructive writes.
- [ ] Advisory surface cites each claim to a specific issue/commit.

## Notes
- Phase 0 uses this single source first. GitLab + Linear deferred to Phase 2. See `issues/01-dashboard.md` (cited ids resolve through this connector).
- **Handed to grove (Phase 0 connector build).** Read `issues/INDEX.md` for build order. Specs per `docs/PRD.md` §10 + `docs/DESIGN-REFERENCE.md` §3; mockups per `figma-plugin/screens/index.html`. Do not build the app shell — build the connector that feeds the existing screens.
