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
| GitHub   | Issue/PR/Commit      | OAuth                  | Phase 1 |
| GitLab   | Issue/MR/Commit      | OAuth / API key        | Phase 2 |
| Linear   | Issue/PR/Commit      | OAuth                  | Phase 2 |

Phase 0 uses a single source for the first paying Product Owner; additional connectors are added as pluggable adapters onto the shared normalization layer.

## Architecture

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

## Status

- Design: locked. v1 scope: defined.
- Open decision: choose the Phase 0 source; global positioning set.
