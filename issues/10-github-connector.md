---
title: "GitHub connector — Phase 0 source (BUILD the runtime, do not re-spec)"
phase: "0"
screen: "-"
mockup: "-"
blocks: "connector"
connector: "github (Phase 0); pluggable adapter onto the shared issue abstraction"
---

## Summary
Wire the GitHub connector onto the shared issue abstraction (`docs/DESIGN.md` §3). It reads issues/PRs/commits from a configured repo, normalizes them into `issue(id, type, status, priority, project, source, history[], linked[])`, and feeds them to the advisory surface. This is the Phase 0 source that makes the MVP demoable.

## Reference
- **Architecture:** `docs/DESIGN.md` §3 (issue abstraction) §4 (context assembly) §8 (guardrails).
- **Product:** `docs/PRODUCT.md` §6 (MVP scope), §7 (Phase 0 connector source = OPEN).

## Build  ← grove action required: produce the runtime, do not stop at the spec
- **Deliverable:** actual TypeScript/Node runtime code for the GitHub connector — an adapter that calls the GitHub API (read-only in v1) and normalizes responses into the shared issue abstraction. This is the *product backend* layer (`docs/PRODUCT.md` §7): grove builds it as the executor, but at runtime it runs on its own backend, never *as* grove.
- **Connector interface:** map GitHub native model (Issue / PR / Commit) into the shared issue abstraction. Pluggable adapter — not a rewrite.
- **Auth:** OAuth (matching `docs/REQUIREMENTS.md`).
- **Normalization:** each GitHub issue → `issue { id, type:'issue', status, priority, project, source:'github', history[], linked[] }`.
- **Context assembly:** for each advisory question, assemble the issue + its history + relevant roadmap note + past incidents on that dependency.
- **Guardrails:** read-only in v1; every change logged + reversible; every claim cited to a specific issue/commit.
- **Out of scope (do NOT build here):** the Electron app shell (see `figma-plugin/screens/index.html`, which is the visual reference, not the runtime); other connectors (GitLab / Linear → Phase 2); the advisory agent's reasoning brain (cloud model, separate from this connector).

## Acceptance  ← must be behaviorally verified against a live GitHub repo, not merely specified in prose
- [x] Connector returns normalized issues citing real GitHub ids. (verified: live CLI + `npm run test:live` cite real ids)
- [x] Reads are read-only; no destructive writes. (GitHubClient is GET-only)
- [x] Advisory surface cites each claim to a specific issue/commit. (ids are human-citable: `owner/repo#123`, `owner/repo@<sha>`)

## Notes
- Phase 0 uses this single source first. GitLab + Linear deferred to Phase 2. See `issues/01-dashboard.md` (cited ids resolve through this connector).
- **BUILD TASK for grove.** This is a *build*, not a spec-only task. When handed this issue, grove must produce the actual runtime connector (TypeScript/Node) that reads GitHub and normalizes into the shared abstraction — see `## Build`. Do NOT stop at re-writing the spec; the runtime code is the deliverable. An approved PR that only re-specs this issue has not satisfied the acceptance criteria above.
- **Layering (`docs/PRODUCT.md` §7).** This connector is the *product backend* layer. grove builds it as the executor, but at runtime it runs on its own backend, not *as* grove. The Electron shell (`figma-plugin/screens/index.html`) is the visual reference and is separate / out of scope here.
- Read `issues/INDEX.md` for build order. Specs per `docs/PRD.md` §10 + `docs/DESIGN-REFERENCE.md` §3; mockups per `figma-plugin/screens/index.html`.
