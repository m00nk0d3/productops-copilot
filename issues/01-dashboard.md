---
title: "Dashboard — advisory home"
phase: "0"
screen: "Dashboard"
mockup: "figma-plugin/screens/index.html#dashboard"
mockup-size: "1440x900"
blocks: "layout"
connector: "reads assembled context; cites specific issue ids from the connected source"
---

## Summary
Build the Dashboard — the advisory home. Left sidebar (nav) + header, then three metric cards (Build / Cut / De-risk) in a row, and a bottom row with a "what is likely to break" card and a trend card.

## Reference
- **Design Reference:** `docs/DESIGN-REFERENCE.md` §3 (row *Dashboard*) and §2 (tokens).
- **Mockup:** `figma-plugin/screens/index.html#dashboard` (1440×900).

## Build
- **Layout:** `display grid; grid-template-columns 240px 1fr`.
  - **Sidebar** (`#F1F5F9`, 24px/18px padding): brand logo + nav. Active = "Self-board" (`#E0E7FF` bg, brand text). Others: Cateritmers, Pagres, buggless, Desriniees, ProketiOps.
  - **Header** (32px/40px padding): "ProductOps Copilot" (26px/700), subtitle "Ustemend go iquesr & saltuues, and medis orbearhance" (14px muted).
- **Cards** (`margin-top 28px`, 3-col grid, 24px gap):
  - **Build** — `background #ECFDF5`; tag "Build" (`#D1FAE5`/`#059669`); id `E33 X711 13`; meta "202 4:01 101, 1931 44 5541"; list of 3 rows with `#E2E8F0` dots.
  - **Cut** — `background #F8FAFC`; tag "Cut" (`#F1F5F9`); id `E3X11419.0`; meta "6Q2 466 101, 1931 25"; 3 list rows.
  - **De-risk** — `background #EFF6FF`; tag "De-risk" (`#DBEAFE`/`#2563EB`); id `114TK8764`; meta "202 46.5 101, 2.6 5708055"; 3 list rows.
  - Each card: `border-radius 16px`, 1px `rgba(0,0,0,.04)` shadow, white content area.
- **Bottom row** (`margin 40px 0 0`, 2-col grid, 24px gap):
  - "What's likely to break" card — warning pills (⚠ Quiento begince jirfert ecode; ⚠ evomendento inits recods).
  - "sushgstres (Zourty)" card — heading + rising trend bar (`linear-gradient(90deg,#34D399,#2563EB)`).

## Acceptance
- [ ] Three cards match mockup tint, tag, id, meta, and list exactly.
- [ ] Bottom row layout and trend gradient match.
- [ ] Cited ids map to real items once the connector is wired (Phase 0 source chosen).

## Notes
- Cited ids are illustrative placeholders; when the connector loads, replace with real issue/commit ids. Reads remain read-only.
