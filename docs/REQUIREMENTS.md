# Requirements

## Problem statement

Product Owners (POs) juggle a backlog that outgrows their attention. Stakeholders
constantly ask for more; velocity, capacity, and direction drift apart; rework is
common; and difficulties surface late — after they cost the sprint. An advisory
agent grounded in the PO's actual backlog history advises on what to build next,
what to cut, and what is likely to break — before it bites.

## Goals

- Read-only advisory surface grounded in real backlog + roadmap + history.
- Every recommendation cited to specific backlog items (no generic advice).
- Pluggable connectors over one shared issue-normalization layer.
- Audit log + reversible changes so a PO can audit any advice.
- Global positioning: usable by any PO / offshoring firm, not one customer.

## Non-goals (v1)

- **Not executive.** The agent advises; it does not execute or write. Writes are
  guarded and human-approved in later phases.
- **Not a company product.** Owned and sold to the market, not the employer.
- **Not cloud-tokens-for-everything.** The agent brain runs on a cloud model
  (Claude); local models are a design-phase aid only.

## Functional requirements

- F-1: Connect a source read-only (Jira/GitHub/GitLab/Linear) via OAuth / API key.
- F-2: Ingest backlog, roadmap, and history into one issue abstraction.
- F-3: Advisory surface — what to build / cut / de-risk, each cited to items.
- F-4: Audit log of every read and advisory call; reversible writes.
- F-5: Config + settings persisted locally.

## Non-functional requirements

- N-1: Read-only; no client data sent to the agent model beyond assembled context.
- N-2: Every advisory claim tied to specific issues (traceability).
- N-3: Fast cold start (< 2s) via local SQLite cache of assembled context.
- N-4: Privacy-first: local models stay local; agent model is cloud.
- N-5: Reversible, logged changes; no destructive write in v1.

## Connector interface

Each connector maps its native model into the shared issue abstraction:

```
issue(id, type, status, priority, project, history[], linked[])
```

Connectors are pluggable adapters onto this layer, not independent rewrites.

## Design tooling

- **Local models** are used ONLY for design-phase mockups and brainstorming.
- The **agent brain** runs on a cloud model (Claude); it never consumes local
  model artifacts as reasoning input.
- Local artifacts (mockups, notes) live under `figma-plugin/screens/` (Noir mockups)
  and `docs/` (specs) and are not part of the runtime codebase.

## MVP scope (Phase 0)

- One source, read-only, connected.
- Backlog + roadmap + history ingestion.
- Advisory surface with cited recommendations.
- Audit log + reversible writes.
- Validation via the first connected user; then add connectors + guarded writes.
