# Product Requirements Document — ProductOps Copilot

> **Authoritative product spec.** The single source of truth for requirements, architecture, connectors, screens, phasing, and acceptance. Cross-references `docs/DESIGN.md` (architecture), `docs/REQUIREMENTS.md` (functional/non-functional), and `figma-plugin/screens/index.html` (visual reference — Digital Noir mockups).
>
> **Status:** Draft v0.1. Decisions logged in §13. Open items in §12.
>
> **Design direction: Digital Noir.** The UI is a dark-surface desktop app (obsidian canvas `#05070A`, near-black panels, cyan `#00F0FF` brand, amber `#FFB800` / emerald `#00E599` / rose `#FF3366` accents). The legacy light theme (`#4F46E5` indigo / `#F7F8FC` canvas) is **legacy** — no new screens or tokens build against it. Canonical reference: `figma-plugin/screens/index.html` (Digital Noir mockups) and `docs/DESIGN-REFERENCE.md` §2 (Noir tokens).

---

## 1. Overview

### 1.1 Vision
A read-only advisory agent grounded in a Product Owner's *actual* backlog history that advises on **what to build next, what to cut, and what is likely to break — before it bites**. It does not execute; it warns, prioritizes, and recommends — with every claim cited to specific backlog items.

### 1.2 Product statement
**ProductOps Copilot is a self-hosted desktop application that wraps a hosted advisory engine.** It reads a PO's real backlog + roadmap + incident/commit history across issue trackers, assembles grounded context, and presents cited, auditable advice. Data stays on the user's machine (desktop shell); reasoning runs on a cloud model.

### 1.3 Positioning
- **Buyer:** any Product Owner at an offshoring / delivery firm — global, not one named customer.
- **Motivation:** stop guessing; get cited advice grounded in real history; trust that the tool never executes on its own.
- **Headline:** *"Anyone can connect. Read-only. Every claim is cited."*

### 1.4 Design direction — Digital Noir
- **Surface:** dark desktop app. Canvas `#05070A` (obsidian 950); panels `#0A0E14`–`#151D29`; borders/dividers `#1F2A3B`.
- **Brand:** cyan `#00F0FF` primary (buttons, active nav, logo glow). Logo carries a subtle cyan emission.
- **Accents (semantic):** emerald `#00E599` = build / on-track; amber `#FFB800` = warning / at-risk / de-risk; rose `#FF3366` = critical / needs-attention.
- **Typography:** Inter for UI, JetBrains Mono for IDs, hashes, telemetry.
- **Structure:** 4px base grid; 12px cards / 999px buttons; faint cyan grid overlay on the canvas; every panel uses a `1px solid #1F2A3B` border.
- **Contrast:** text is light (`#E2E8F0` / `#94A3B8`); the brand cyan is used sparingly so it reads as signal, not noise.
- **Reference:** build against `figma-plugin/screens/index.html` (Noir mockups) + `docs/DESIGN-REFERENCE.md` §2 (Noir tokens). Do not reintroduce light-theme tokens.

---

## 2. Users & Personas

| Persona | Role | Goal | Pain |
|---|---|---|---|
| **Priya** (primary) | PO at offshoring firm, owns 2 clients' backlogs | Prioritize a combined backlog without losing sight of one | Velocity/capacity/direction drift; rework; difficulties surface late |
| **Marco** (secondary) | Lead coordinating multi-client teams | See all boards in one place, trust the tool is read-only | "Compound fire" across several clients' backlogs |
| **Sana** (enterprise) | Security-conscious enterprise buyer | Data on-prem, auditable, reversible | Cloud tokens as reasoning input; no silent writes |

**Trust as the headline.** "Anyone can connect, read-only, cite every claim."

---

## 3. Goals & Non-goals

### 3.1 Product goals
- Read-only advisory surface grounded in real backlog + roadmap + history.
- Every recommendation cited to specific backlog items (no generic advice).
- Pluggable connectors over one shared issue-normalization layer.
- Audit log + reversible changes so a PO can audit any advice.
- Global positioning: usable by any PO / offshoring firm.

### 3.2 Success metrics
- First connected user signs up and connects a source without a signed contract.
- Advisory answers are cited and auditable (every claim → specific item).
- Connectors added per source; guarded executive writes enabled only after read-only trust is established.

### 3.3 Non-goals (v1)
- **Not executive.** The agent advises; it does not execute or write. Writes are guarded and human-approved in later phases.
- **Not a company product.** Owned and sold to the market, not the employer.
- **Not cloud-tokens-for-everything.** Agent brain runs on a cloud model (Claude); local models are a design-phase aid only.
- **Not web SaaS.** Delivery is self-hosted desktop first; web SaaS is a later privacy-tier decision.
- **No generic, uncited advice.** Every claim is cited to an issue/commit/roadmap note.

---

## 4. Architecture

### 4.1 High-level flow
```
sources/ (pluggable connectors)
  └── issue abstraction — issue(id, type, status, priority, project, source, history[], linked[])
        └── normalization layer  (src/core/issue.ts)
              └── context assembly  (src/core/context.ts)
                    └── agent  (src/agent/)   [Claude, certified-architect brain]
                          └── advisory surface  (src/ui/)   [read-only, cited]
                                └── audit log  (src/services/audit.ts)
```

### 4.2 Data model — the whole thing rests on this
One shared issue abstraction; every source normalizes into it.

```
issue {
  id: string
  type: 'issue' | 'pull_request' | 'commit' | 'milestone'   // native per source
  status: string
  priority: 'p0' | 'p1' | 'p2' | 'p3'
  project: string
  source: string                    // jira | github | gitlab | linear
  history: HistoryEvent[]           // ordered, cited
  linked: string[]                 // linked issues/prs
}
HistoryEvent { kind: 'status'|'comment'|'link'|'commit', at: Date, by: string, note: string }
```
**Why it matters:** it is the seam between heterogeneous sources and the agent. Get it right and connectors are trivial; get it wrong and every connector rebuilds the mess.

### 4.3 Connector layer
Each connector maps its native model into the issue abstraction. Pluggable adapters, not rewrites. Connector contract in §7.

### 4.4 Context assembly
For each advisory question, assemble the issue + its history + relevant roadmap note + past incidents on that dependency.

### 4.5 Agent brain
Read-only advisory. Returns recommendations tied to specific items; never executes; never consumes local-model artifacts as reasoning input.

### 4.6 Advisory surface
Read-only, cited. Every proposed action is pre-filled and awaiting human confirmation.

### 4.7 Audit log
Every read and every advisory call is logged and reversible. A PO can audit any advice.

---

## 5. Functional requirements

| ID | Requirement | Acceptance criteria | Phase |
|---|---|---|---|
| F-1 | Connect a source read-only (Jira/GitHub/GitLab/Linear) via OAuth / API key | Source connected; reads return normalized `issue{…}`; no writes performed | 0 |
| F-2 | Ingest backlog, roadmap, and history into one issue abstraction | Backlog + roadmap + history present in one issue list; history is ordered + cited | 0 |
| F-3 | Advisory surface — what to build / cut / de-risk, each cited to items | Every recommendation cites a specific issue/commit; no uncited advice | 0 |
| F-4 | Audit log of every read and advisory call; reversible writes | Audit entry per read + advisory call; reversible write logged + undoable | 0 |
| F-5 | Config + settings persisted locally | Settings (toggle/slider/dropdown) persisted locally; no server write | 0 |
| F-6 | Cited, traceable claims | Each claim → specific item; claim traceable in audit log | 0 |
| F-7 | Guarded executive writes (later) | Writes pre-filled, human-approved; logged + reversible before enabled | 1 |
| F-8 | Connector pluggability | New source = new adapter onto shared layer; no rewrite of others | 1 |
| F-9 | Global positioning | Usable by any PO / offshoring firm, not one customer | 1 |
| F-10 | Sprint risk analysis (read-only) | For a selected sprint: surface not-delivering risk (completion vs. capacity, overdue/blocked items, per-issue risk), each cited to specific items | 0 |
| F-11 | Advisory planning (read-only propose + human-approve) | Propose next-sprint intake / cuts / sequencing grounded in history + capacity; approve triggers guarded write (Phase 1+); never auto-assigns | 1 |

### 5.1 Acceptance criteria (per screen)
- **Onboarding:** card matches §10.1; Continue/SSO use approved copy; no connector call until a source is chosen (§12).
- **Dashboard:** three cards match §10.2; cited ids resolve to real items via connector.
- **Risk detail:** gauge + cited item match §10.3; cited id maps to a real item once connector loads.
- **Settings:** sidebar + toggles/sliders/dropdown/Save match §10.4; Save is a local action.
- **Sources (connector mgmt):** four connectors listed with connect status + last synced + cited count (§10.5).
- **Sprint overview:** goal, dates, capacity, completion; owner/status table; per-issue risk; not-delivering gauge (rose `#FF3366`) + cited tips (§10).
- **Planning:** proposed next-sprint intake / cuts / sequencing, grounded in history + capacity, read-only propose + human-approve (§10).

---

## 6. Non-functional requirements

| ID | Requirement | Acceptance criteria |
|---|---|---|
| N-1 | Read-only; no client data sent to the agent model beyond assembled context | Client data leaves only as assembled context; cited claims |
| N-2 | Every advisory claim tied to specific issues (traceability) | Claim → specific issue/commit traceable |
| N-3 | Fast cold start (< 2s) via local SQLite cache of assembled context | Cold start < 2s; assembled context cached in local SQLite |
| N-4 | Privacy-first: local models stay local; agent model is cloud | Local models local-only; agent model cloud; never local artifacts as reasoning input |
| N-5 | Reversible, logged changes; no destructive write in v1 | Every change logged + reversible; no destructive write |
| N-6 | Deliverable: self-hosted desktop (Electron) | Electron (Chromium + Node) desktop shell |
| N-7 | Delivery: not web SaaS | Web SaaS deferred to a later privacy-tier decision; not v1 |
| N-8 | Delivery: not a grove workflow | Own hosted backend; grove builds it, does not *be* the product |
| N-9 | No cloud tokens as reasoning input | Local models design aid only; Claude is reasoning input |

---

## 7. Connector matrix

| Source | Auth | Key endpoints | Rate limit* | Phase | Normalization |
|---|---|---|---|---|---|
| **GitHub** | OAuth app + user token | `GET /repos/{o}/{r}/issues`, `/{o}/{r}/pulls`, `/{o}/{r}/commits` | 5000/hr authed | 0 | issue/pr/commit |
| **Jira** | OAuth2 + API token | `GET /rest/api/3/issue`, `/rest/api/3/myself` | 1000/hr | 2 | issue/work |
| **GitLab** | OAuth2 | `GET /api/v4/projects/{id}/issues`, `/merge_requests`, `/repository/commits` | 1800/hr | 2 | issue/mr/commit |
| **Linear** | OAuth | `GET /api/v1/issue/{id}`, `/workspaces/{id}/projects/{id}/issues` | 3000/hr | 2 | issue/pr/commit |

\*Approximate documented limits — **to validate against live API** before enabling.
Phase 0 = GitHub (real repo here, real data, zero new auth). GitLab + Linear deferred to Phase 2.

---

## 8. Data-flow & context assembly
For each advisory question: assemble the issue + its history + relevant roadmap note + past incidents on that dependency → feed assembled context to the agent model (read-only) → return cited recommendations → log to audit. See `docs/DESIGN.md` §4.

---

## 9. Security model

### 9.1 Threat model
- Read-only v1; no destructive writes; reversible + logged changes.
- Client data only leaves to the agent model as assembled context; cited claims.
- Secrets in `.env`, never committed.

### 9.2 Data handling
- Local SQLite cache for assembled context; secrets in `.env`.
- Desktop shell keeps data on-device; hosted engine holds nothing sensitive beyond assembled context.

### 9.3 Secrets
- Connector tokens in `.env`; gitignored; never hardcoded.

---

## 10. Screens (functional specs)

| Screen | Size | Purpose | Key controls / behavior |
|---|---|---|---|
| Onboarding | 1280×800 | Welcome + auth | email/password fields; Continue (primary, solid brand `#00F0FF`, dark surface); SSO (outlined, dark). No connector call until a Phase 0 source is chosen. |
| Dashboard | 1440×900 | Advisory home | Dark obsidian sidebar `#0F151E`; header; Build/Cut/De-risk cards on dark panels; per-dev risk; bottom risk row. Cited ids resolve via connector. |
| Sprint overview | 1440×900 | Sprint state + risk | Goal, dates, capacity, completion; owner/status table; per-issue risk; sprint-goal not-delivering gauge (rose `#FF3366`); cited tips |
| Risk detail | 800×600 | Risk assessment | Dark `#0A0E14` background, 40px padding: heading, gradient gauge, checked/cited item, notification row. |
| Settings | 1024×700 | Preferences | Dark obsidian sidebar (Data); toggles; sliders; dropdown; Save (local action). |
| Planning | 1280×760 | Advisory planning | Propose next-sprint intake/cuts/sequencing; grounded in history+capacity; read-only propose + human-approve |
| Sources | 1280×760 | Connector mgmt | Four connectors with connect status + last synced + cited count; connected source glows brand cyan. |

## 10.6 Advisory AI behavior
The advisory surface is an **analyzing agent**, not a search box. It:
1. Reads the assembled context (backlog + roadmap + history + incidents) via the connectors (§4.4).
2. **Analyzes** for delivery risk, overload, rework, and late-surfacing difficulties.
3. Produces **prioritized, actionable tips** — each cited to a specific issue/commit/roadmap note. No generic advice.
4. Every tip is read-only and pre-filled; the PO confirms/acts. Writes are guarded and human-approved.

Examples of tips the surface produces:
- "Marco is at 48% not-delivering risk (issue E3X11419.0 overdue 3d) — re-prioritize or reassign."
- "Sana has 2 blocked items + 73% risk — unblock before sprint end."
- "Priya is on track (12% risk) — keep as-is; no action."

Acceptance:
- [ ] Every tip cites a specific item (traceable in audit log).
- [ ] Tips are prioritized (needs-attention first) and actionable.
- [ ] Read-only; no tip triggers a write.

### 10.1 Onboarding
Centered welcome card + email/password + Continue + SSO. No connector call until a Phase 0 source is chosen.

### 10.2 Dashboard
`grid 240px 1fr`: dark obsidian sidebar (`#0F151E`, active "Self-board" glows brand cyan), header, three cards (Build/Cut/De-risk), bottom risk row.

### 10.3 Risk detail
`background #0A0E14`, 40px padding: heading, gradient gauge, checked item, notification.

### 10.4 Settings
`grid 240px 1fr`: sidebar (Data active), panel with two toggles, two sliders, dropdown, Save button.

### 10.5 Sources
Four connectors with connect status, last synced, cited count. Connector contract per §7.

---

## 11. Phasing

| Phase | Objective | Deliverables | Acceptance | Exit |
|---|---|---|---|---|
| 0 | One source, read-only, connected | GitHub connector; backlog + roadmap + history; cited surface; audit + reversible writes | Reads normalized; cited; auditable; no writes | Validate with first connected user |
| 1 | GitHub connector (Phase 1); expand sources; guarded writes | More sources; guarded executive writes | Writes pre-filled + human-approved + logged | Trust established |
| 2 | GitLab + Linear connectors; broader distribution | All connectors; broader distribution | All sources normalize; cited + auditable | Distribution established |

---

## 12. Risks & Open questions

| # | Risk / open | Impact | Owner | Decision |
|---|---|---|---|---|
| 1 | Connector source undecided | Blocks Phase 0 demo target | — | **GitHub** (local repo, Phase 0) |
| 2 | Rate-limit/endpoint values unverified | Connector contract may need adjustment | — | Validate against live API |
| 3 | Web SaaS scope creep | Delivery focus drift | — | Deferred to later privacy tier |

---

## 13. Decisions log

| Date | Decision | Context | Ref |
|---|---|---|---|
| 2026-12-28 | Phase 0 connector source = GitHub | Real repo here, real data, zero new auth | `#162` |
| 2026-12-28 | Delivery = self-hosted desktop (Electron), not web SaaS | Privacy/enterprise headline | PRODUCT.md §12 |
| 2026-12-28 | Mockups committed to repo as design reference (not Figma) | Image tool credential failed; repo is the reference | `docs/DESIGN-REFERENCE.md` |
| 2026-12-28 | Advisory surface = analyzing agent (not search) | AI analyzes assembled context → prioritized, actionable, cited tips; read-only, human-approved | PRD §10.6 |

---

## 14. Glossary
- **PO:** Product Owner.
- **Connector:** pluggable adapter mapping a source's native model into the issue abstraction.
- **Issue abstraction:** `issue(id, type, status, priority, project, source, history[], linked[])`.
- **Advisory surface:** read-only UI presenting cited recommendations.
- **grove:** dev executor runtime that runs agent workflows via Sandcastle + Herdr.

---

*End of PRD. Decisions in §13; open items in §12.*
