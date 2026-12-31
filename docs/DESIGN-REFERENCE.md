# Design Reference — ProductOps Copilot

> **Purpose:** visual + structural reference for the detailed build issues and PRs that develop the app. Agents build against this reference; every claim in a screen is cited to a token, a component, or a copy source below.
>
> **How to use it:** each build issue references the screen name, this doc, and the mockup path. Render every screen to match the mockup exactly (tokens, spacing, copy). Do not invent styling.

## 1. Status
- **Design direction:** **Digital Noir** (canonical). Replaced the legacy light theme (`#4F46E5` / `#F7F8FC`). Light theme is legacy — do not build against it.
- **Mockups:** committed at `figma-plugin/screens/index.html` (screens: `#onboarding`, `#dashboard`, `#riskdetail`, `#settings`, `#sources`, `#sprintoverview`, `#planning`). All rendered in Digital Noir.
- **Design tokens:** defined in §2.
- **Source of truth for build issues:** this file + `docs/DESIGN.md` (architecture) + `docs/PRODUCT.md` (product).
- **Connector (Phase 0):** OPEN — Jira | GitHub | GitLab | Linear. Recommendation: **GitHub** (real repo here, real data, zero new auth).

## 2. Design tokens — Digital Noir
Dark-surface palette. Page canvas is obsidian; all panels are near-black so the cyan brand and accent text read with high contrast.

| Token | Value | Used by |
|---|---|---|
| Background / page | `#05070A` | App canvas |
| Panel | `#0A0E14` | Cards, surfaces, panels |
| Panel 2 | `#0F151E` | Slightly lighter panels, nav, connected cards |
| Panel 3 | `#151D29` | Borders, dividers, slider tracks |
| Border | `#1F2A3B` | Field borders, dividers |
| Brand / primary | `#00F0FF` | Continue button, active nav, brand accents, logo glow |
| Brand dim | `#00B8CC` | Secondary brand / hover |
| Ink | `#E2E8F0` | Headings, primary text (light on dark) |
| Muted | `#94A3B8` | Captions, secondary text |
| Muted 2 | `#64748B` | Dimmest secondary text |
| Build card | `#0F151E` / `#00E599` (emerald) | Build metric card |
| Cut card | `#0F151E` / muted | Cut metric card |
| De-risk card | `#0F151E` / `#FFB800` (amber) | De-risk metric card |
| Rose (risk high) | `#FF3366` | Critical / needs-attention accents |
| Amber (risk med) | `#FFB800` | At-risk / warning accents |

**Spacing** — 4px base grid (4 / 8 / 12 / 16 / 24 / 32).
**Radius** — 12px cards, 999px buttons.
**Type** — Inter / system-ui; JetBrains Mono for IDs, hashes, telemetry. Heading 30px · body 14px · caption 12px.
**Elevation** — cards shadow `0 18px 48px rgba(0,0,0,.6)`; logo glow `0 0 16px rgba(0,240,255,.4)`; active surfaces carry a subtle cyan border/glow.
**Surface** — faint cyan grid overlay (`0.03` alpha 32px grid) on the app canvas; panels use `panel-border` (`1px solid #1F2A3B`).

## 3. Screens (reference table)
| Screen | Path in mockup | Size | Purpose | Key components | Copy source |
|---|---|---|---|---|---|
| Onboarding | `#onboarding` | 1280×800 | Welcome + auth | top bar · welcome card · email/password fields · Continue · SSO | real product copy |
| Dashboard | `#dashboard` | 1440×900 | Advisory home | sidebar · header · Build/Cut/De-risk cards · risk row | cited to issues |
| Risk detail | `#riskdetail` | 800×600 | Risk assessment | heading · gradient gauge · cited item · notification | cited to issue |
| Settings | `#settings` | 1024×700 | Preferences | sidebar (Data) · toggles · sliders · dropdown · Save | real labels |
| Sprint overview | `#sprintoverview` | 1440×900 | Sprint state + risk | goal · dates · capacity · owner/status table · per-issue risk · 62% not-delivering gauge · cited tips | cited to sprint issues |
| Planning | `#planning` | 1280×760 | Advisory planning | intake/cuts/sequencing proposal · capacity vs committed · Approve (guarded F-7) · Add exception | read-only propose + human-approve |
| Sources | `#sources` | 1280×760 | Connector mgmt | GitHub ● Connected · Jira ○ Pending · GitLab ○ Pending · Linear ○ Pending · cited counts | read-only, cited |

## 4. Build phase → issue → reference map
| Phase | Scope | Screens involved | Reference |
|---|---|---|---|
| Phase 0 (MVP) | one source, read-only, connected; ingest backlog + roadmap + history; cited advisory surface; audit + reversible writes | Onboarding, Dashboard, Sprint overview, Planning | this doc + `docs/DESIGN.md` §4 + connector spec |
| Phase 1 | GitHub connector (Phase 1); expand sources; guarded executive writes | Dashboard, Risk detail, Settings | this doc + connector spec |
| Phase 2 | GitLab + Linear connectors; broader distribution | all | this doc + connector spec |

## 5. Rules for build issues
1. Reference the screen by name + this doc + the mockup path.
2. Match tokens, spacing, radius, type exactly (see §2).
3. Every on-screen claim is cited to a specific issue/commit/roadmap note — no generic, uncited text.
4. Reads are read-only in v1; proposed writes are pre-filled and human-approved.
5. Do not invent copy. Use the copy in `index.html` or the approved source.
