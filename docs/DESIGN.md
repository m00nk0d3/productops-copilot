# Design

## 1. Problem

POs manage a backlog that outgrows their attention. Stakeholders ask for more;
velocity, capacity, and direction drift apart; rework is common; difficulties
surface late. An advisory agent grounded in the PO's actual backlog history
advises on what to build next, what to cut, and what is likely to break — before
it bites.

## 2. Goals vs. Non-goals

- **Goal:** read-only advisory surface grounded in real backlog + roadmap + history;
  every claim cited to specific items; pluggable connectors; audit + reversible;
  global positioning.
- **Non-goal (v1):** executive writes (agent does not execute); company product;
  cloud tokens as reasoning input.

## 3. Data model — the whole thing rests on this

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

Why this matters: it is the seam between heterogeneous sources and the agent.
Get it right and the connectors are trivial; get it wrong and every connector
rebuilds the mess.

## 4. Architecture

```
sources/ (pluggable connectors)
  └── issue abstraction  (src/core/issue.ts)
        └── context assembly  (src/core/context.ts)
              └── agent  (src/agent/)   [Claude, certified-architect brain]
                    └── advisory surface  (src/ui/)   [read-only, cited]
                          └── audit log  (src/services/audit.ts)
```

- **Connector interface:** each connector maps its native model into the issue
  abstraction. Pluggable adapters, not rewrites.
- **Context assembly:** for each advisory question, assemble the issue + its
  history + relevant roadmap note + past incidents on that dependency.
- **Agent interface:** read-only advisory. Returns recommendations tied to
  specific items; never executes; never consumes local-model artifacts.
- **Guardrails:** read-only connectors; reversible, logged writes; every claim
  cited to a specific issue/commit.

## 5. Stack

- Desktop shell: **Electron** (Chromium + Node). Node backend hosts connectors.
- UI + backend: TypeScript + Vite; Node backend for connectors.
- Agent brain: cloud model (Claude).
- Local models: design-phase aid only (mockups/brainstorming); never a reasoning input.
- Persistence: local SQLite cache for assembled context.

## 6. MVP scope (Phase 0)

- One source, read-only, connected.
- Backlog + roadmap + history ingestion.
- Advisory surface with cited recommendations.
- Audit log + reversible writes.

## 7. Open questions

- **Phase 0 connector source:** GitHub. — *Resolved PRD §12 Risk #1 / §13 Decision #1 (real repo, real data, zero new auth).*
- Local-model host/version for design aid. — *OPEN.*
- Enterprise SSO / team accounts. — *OPEN.*

## 8. Threat model / security

- Read-only v1; no destructive writes; reversible + logged changes.
- Client data only leaves to the agent model as assembled context; cited claims.
- Secrets in `.env`, never committed.
