# ProductOps Copilot

> An advisory agent grounded in a Product Owner's backlog history that advises on what to build next, what to cut, and what is likely to break — before it bites.

## Vision

A read-only, certified-architect-grade agent that reads a Product Owner's actual backlog history, roadmap notes, and incident/commit history, then advises on how to go forward. It does not execute; it warns, prioritizes, and recommends — with every claim cited to specific backlog items.

## Design principles

- **Advisory, not executive (v1).** The agent reads and advises. It writes nothing. Every proposed action is pre-filled and awaiting human confirmation.
- **Grounded, never generic.** Every recommendation is cited to specific issues, commits, and roadmap notes. No citation = no trust.
- **History is the fuel.** The agent reads backlog + roadmap + history, not just open tickets. Without history it is a guesser.
- **Normalization first.** One issue abstraction models all sources. Connectors are pluggable adapters onto a shared layer, never rewrites.
- **Audit everything.** Every read and every advisory call is logged and reversible. A PO can audit any advice.

## Data sources

| Source   | Model                | Auth                   | Status |
|----------|----------------------|------------------------|--------|
| Jira     | Epic/Story/Task      | OAuth / API key        | Phase 1 |
| GitHub   | Issue/PR/Commit      | Public API (no auth); optional token | **Phase 0** |
| GitLab   | Issue/MR/Commit      | OAuth / API key        | Phase 2 |
| Linear   | Issue/PR/Commit      | OAuth                  | Phase 2 |

Phase 0 ships the **GitHub connector runtime**: a read-only adapter that maps native GitHub Issue/PR/Commit into the shared issue abstraction on the public API (unauthenticated, "zero new auth"; an optional `GITHUB_TOKEN` raises the rate limit and reads private repos). Every claim cited to a real GitHub id; every read logged to an append-only, reversible audit log. Additional connectors are added as pluggable adapters onto the shared normalization layer.

## Three-layer architecture

| Layer | Owner | Role |
|---|---|---|
| Planner / designer | Ornith (planning agent) | Specs, architecture, requirements, tickets, design docs. Cheap, iterative. |
| Dev executor runtime | grove (CLI) | Runs agent workflows (imp/review/address/ci/resolve/clean) via Sandcastle + Herdr. Executes what the plan says. |
| Product backend | ProductOps Copilot TS service | The advisory agent over Jira/GitHub/GitLab/Linear. Runs on its own backend, not grove. |

- **ProductOps Copilot is not a grove workflow.** It is its own TS backend product (advisory agent over issue trackers). Grove builds the backend; it does not *be* the product.
- **Specs are grove-ready / executable.** Every design decision is precise enough that grove can execute it without babysitting. Garbage-in-garbage-out: handoff quality is the real skill.
- **Economics:** cheap planning here, real spend in grove where agent work is needed.

```
sources/ (pluggable connectors)
  └── issue abstraction ──► normalization layer
        └── assembled, grounded context
              └── Claude (certified-architect brain)
                    └── advisory surface (cited)
                          └── audit log
```

- **Normalization layer:** every source maps into `issue(id, type, status, priority, project, history[], linked[])`.
- **Context assembly:** for each advisory question, assemble the issue + its history + relevant roadmap note + past incidents on that dependency.
- **Guardrails:** read-only connectors; reversible, logged changes; auditable advice.

## Connector runtime (TypeScript, zero dependencies)

The Phase 0 GitHub connector is a self-contained TypeScript service — no build step, no runtime dependencies. Node's type-stripping runner (`>=22.18`) loads `.ts` files directly and `node --test` runs the contract gate.

- **Type:** TypeScript, strict (`tsconfig.json`).
- **Build:** none. Imports use `.ts` extensions (Node ESM resolves the real extension under type-stripping).
- **Tests:** offline contract gate via `node --test` (`npm test`); live connector test against the public API via `npm run test:live` (self-skipping when `SKIP_LIVE_TESTS=1`).
- **Run:** `npm run connect` fetches the configured repo, normalizes into the shared abstraction, sorts by priority, and prints (table / `--json` / `--out <file>`).

See [`issues/10-github-connector.md`](issues/10-github-connector.md) for the acceptance criteria and `docs/DESIGN.md` §4 for the shared abstraction.

## Delivery model

- **Chosen: self-hosted desktop (Electron) first.** Not web SaaS.
- **Product core = hosted advisory engine.** Reads Jira/GitHub/GitLab/Linear, assembles grounded context, advises. Runs on a hosted backend.
- **User sits in a local desktop shell.** Data stays on their machine → privacy/enterprise headline.
- **grove builds the backend engine, not the desktop wrapper.** Electron wraps the same hosted service; it does not remove the service from the data plane.
- **Web SaaS deferred** to a later privacy-tier decision; not the v1 delivery.

## MVP scope (Phase 0)

1. Connect one source (source TBD) — read-only.
2. Ingest backlog + roadmap + history.
3. Advisory surface: what to build next / what to cut / what's likely to break, each cited to real backlog items.
4. Advice loop: PO acts, reports back, agent sharpens.
5. Validation via the first *connected user*, not a signed contract. Then add connectors and guarded executive writes.

## Positioning

- **Global, not targeted.** The buyer is "any Product Owner," not one named PO. Validation comes from observing who connects the tool and what they do, not from interviewing a single customer.
- **Distribution is a product feature.** No warm first customer, so the product must earn its first user through onboarding, a demoable aha, a clear free tier, and read-only trust.
- **Trust as the headline.** "Anyone can connect, read-only, cite every claim" is the selling point.

## Stack

- Desktop shell: **Electron** (Chromium + Node), self-hosted. Tauri deferred.
- UI + backend: **TypeScript**; connector runtime is zero-dependency TypeScript (Node type-stripping, no build), the rest of the product uses Vite as needed.
- Backend host: **hosted advisory engine** (the product core). Runs on a cloud backend; user accesses via local desktop shell.
- Agent brain: **Claude** (cloud) for grounded reasoning. Local models: design aid only, never a reasoning input.
- Persistence: **local SQLite** cache for assembled context; secrets in `.env`, never committed.

## Workspace & validation

This tree is a **specs-and-mockups workspace**, not a runtime product codebase:
specs, build-issue bodies, and Figma mockups live here; the executable
TypeScript backend that grove builds lives in the product backend, not in this
tree.

```
specs/ · issues/ · figma-plugin/    specs + build-issue bodies + screens
scripts/issue-state.sh             read-issue helper (read-only)
scripts/smoke-test.js              offline workspace-contract gate
.agent/                             planner scratch (exempt, not runtime)
```

`npm run test:figma` runs `node scripts/test-figma.js`, a dev-only, manual
check that requires `FIGMA_TOKEN` in `.env` and network access to
`https://api.figma.com/v1/me`. It is intentionally separate from the offline
`npm test` gate and never part of the REQUIRED artifact list: a committed
secret-plus-network script is wired and documented, never silently dead.

**Validation.** `npm test` runs `node scripts/smoke-test.js`, a deterministic,
offline (no network I/O) regression gate. It fails the run if any artifact it is
responsible for is missing or renamed:

- `README.md`
- `docs/DESIGN.md`
- `docs/DESIGN-REFERENCE.md`
- `docs/REQUIREMENTS.md`
- `issues/INDEX.md`
- `issues/10-github-connector.md`
- `figma-plugin/screens/index.html`
- `scripts/issue-state.sh`

It also checks that every `scripts/*.sh` helper passes `bash -n`. No red/green
tests and no runtime dependencies beyond this gate: the acceptance surface
(AC1–AC5) is realized in the product backend against a configured GitHub repo,
not in this specs tree.

## Status

- Design: locked. v1 scope: defined.
- **Phase 0 delivered:** GitHub connector runtime — read-only Issue/PR/Commit normalization on the public API, zero dependencies, offline contract gate green, live integration test passing.
- Open decision: global positioning set; advisory surface + advice loop (Phase 1) next.
- Delivery model: self-hosted desktop (Electron), not web SaaS.
