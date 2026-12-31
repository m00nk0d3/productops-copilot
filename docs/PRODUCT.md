# ProductOps Copilot — Overall Product Description

> **The one authoritative source of truth.** Consolidates Problem, Target, Product, Features, Non-goals, Delivery, Metrics, and Business model. Cross-references `DESIGN.md` (architecture) and `REQUIREMENTS.md` (functional/non-functional).

---

## 1. Problem

Product Owners (POs) manage a backlog that outgrows their attention. Stakeholders constantly ask for more; velocity, capacity, and direction drift apart; rework is common; and difficulties surface late — after they have already cost a sprint. POs cannot hold backlog + roadmap + history + incidents in their head; they must guess.

## 2. Target Customer

- **Primary buyer:** any Product Owner at an offshoring / delivery firm — a global, not-a-named-customer positioning. Validation comes from observing who connects the tool and what they do, not from interviewing one customer.
- **Secondary buyer:** teams that must coordinate across several clients' backlogs simultaneously (compound fire), where one PO owns many boards.
- **Buyer motivation:** stop guessing, get cited advice grounded in real history, and trust that the tool never executes on its own.

## 3. Product Description

**ProductOps Copilot is a read-only advisory agent over issue trackers, delivered as a self-hosted desktop application.** It reads a PO's actual backlog history, roadmap notes, and incident/commit history, then advises on what to build next, what to cut, and what is likely to break — before it bites. Every claim is cited to specific backlog items; there is no generic, uncited advice.

It is **its own hosted backend product**, not a grove workflow, and not web SaaS. A local desktop shell (Electron) wraps the same hosted advisory engine; it does not remove the engine from the data plane.

## 4. Key Features

- **Read-only connectors** for Jira, GitHub, GitLab, Linear (Phase 1: Jira + GitHub; Phase 2: GitLab + Linear). Connectors are pluggable adapters onto a shared normalization layer — never rewrites.
- **One issue abstraction** — every source maps into `issue(id, type, status, priority, project, history[], linked[])`.
- **Grounded context assembly** — for each advisory question, assembles the issue + its history + relevant roadmap note + past incidents on that dependency.
- **Cited advisory surface** — what to build next / what to cut / what's likely to break; every recommendation tied to a specific item (traceable).
- **Advice loop** — PO acts, reports back, agent sharpens.
- **Audit log + reversible writes** — read-only in v1; every change logged and reversible; a PO can audit any advice.
- **Self-hosted desktop (Electron)** — data stays on the user's machine → privacy / enterprise headline.

## 5. Non-goals

- **Not executive in v1.** The agent writes nothing. Every proposed action is pre-filled and human-approved. Writes are guarded and human-approved in later phases.
- **Not web SaaS.** Delivery is self-hosted desktop first; web SaaS is a later privacy-tier decision.
- **Not a grove workflow.** ProductOps Copilot runs on its own backend; grove builds that backend, it does not *be* the product.
- **No generic, uncited advice.** Every claim is cited to an issue/commit/roadmap note.
- **No cloud tokens as reasoning input.** Local models are a design aid only, never a reasoning input.

## 6. Delivery Model

- **Shell:** Electron (Chromium + Node), self-hosted. Tauri deferred.
- **UI + backend:** TypeScript + Vite; Node backend for connectors.
- **Backend host:** hosted advisory engine (the product core) on a cloud backend; the user accesses it through the local desktop shell.
- **Agent brain:** Claude (cloud) for grounded reasoning. Local models: design aid only, never a reasoning input.
- **Persistence:** local SQLite cache for assembled context; secrets in `.env`, never committed.

## 7. Architecture (three layers)

| Layer | Owner | Role |
|---|---|---|
| Planner / designer | Ornith (planning agent) | Specs, architecture, requirements, tickets, design docs. Cheap, iterative. |
| Dev executor runtime | grove (CLI) | Runs agent workflows via Sandcastle + Herdr. Executes what the plan says. |
| Product backend | ProductOps Copilot TS service | The advisory agent over the connectors. **grove builds it** (as the executor when handed a build task); at runtime it runs on its own backend, never *as* grove. |

Specs are grove-ready / executable. Garbage-in-garbage-out: handoff quality is the real skill. Economics: cheap planning here, real spend in grove where agent work is needed. Note on ownership: "not grove" describes the **runtime** owner (the backend runs on its own service), not the **builder** — grove builds the backend when handed a build task, but never *becomes* the product at runtime. When an issue says "handed to grove," it means grove must produce the runtime, not just re-spec it.

## 8. Positioning

- **Global, not targeted.** The buyer is "any Product Owner," not one named PO.
- **Trust as the headline.** "Anyone can connect, read-only, cite every claim" is the selling point.
- **Distribution is a product feature.** No warm first customer; the product must earn its first user through onboarding, a demoable aha, a clear free tier, and read-only trust.

## 9. Success Metrics

- First connected user signs up and connects a source without a signed contract.
- Advisory answers are cited and auditable (every claim → specific item).
- Connectors added per source; guarded executive writes enabled only after read-only trust is established.

## 10. Business Model

- Self-hosted desktop license (per-seat / per-org). Enterprise buyers want their data on-prem; this is the headline.
- Web SaaS deferred to a later privacy-tier decision; not v1.

## 11. Timeline

- **Phase 0 (MVP):** connect one source (source TBD), read-only; ingest backlog + roadmap + history; cited advisory surface; audit + reversible writes. Validate with the first connected user.
- **Phase 1:** add GitHub connector (Phase 1); expand to more sources; guarded executive writes.
- **Phase 2:** GitLab + Linear connectors; broader distribution.

## 12. Status

- Design: locked. v1 scope: defined.
- Delivery model: self-hosted desktop (Electron), not web SaaS.
- Open decision: choose the Phase 0 connector source.

---

### Cross-references

- Architecture detail → `docs/DESIGN.md`
- Functional / non-functional requirements → `docs/REQUIREMENTS.md`
- Repo → `github.com/m00nk0d3/productops-copilot`
- Board → `users/m00nk0d3/projects/15` (ProductOps)
