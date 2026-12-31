---
title: "Risk detail — what is likely to break"
phase: "0"
screen: "Risk detail"
mockup: "figma-plugin/screens/index.html#riskdetail"
mockup-size: "800x600"
blocks: "chart"
connector: "reads assembled context; cites specific issue/commit id from the connected source"
---

## Summary
Build the Risk detail card. A focused white card showing a risk assessment: a heading, a color-gradient gauge, a checked/cited item row, and a notification row.

## Reference
- **Design Reference:** `docs/DESIGN-REFERENCE.md` §3 (row *Risk detail*) and §2 (tokens).
- **Mockup:** `figma-plugin/screens/index.html#riskdetail` (800×600).

## Build
- Root: `background #fff`, 40px/40px padding.
- **Heading** "What is likely to break" (30px/800), `padding 40px 40px 0`.
- **Gauge** (44px tall, 20px radius, `margin 24px 40px 0`):
  - `background linear-gradient(90deg,#FDE68A,#60A5FA,#C4B5FD,#FB923C)`.
  - Left label "→ Jentre" (`#059669`), right label "← Rinls words".
- **Cited item** (`margin 24px 40px 0`, `background #F7F8FC`, 14px radius, flex row):
  - Green check circle (`#4F46E5`, 36×36, white ✓, 20px/800).
  - `Peesurter: 65765348.2 (B888867)` (16px/600).
  - Note (13px muted): "fited ewns wanberou precie incentent on steetages os ewth uptør".
- **Notification** (`margin 20px 40px 0`, `#F8FAFC` bg, 1px `#E2E8F0` border, 14px radius, flex row):
  - 🔔 bell (`#4F46E5`, 18px).
  - "Treed iv/notifslavelition" (brand-blue, 15px) + "Your conure a fóbj orgniquility otalit bersics" (13px muted).

## Acceptance
- [ ] Gauge gradient bands match the mockup order.
- [ ] Checked item row matches spacing, colors, and copy.
- [ ] Cited id `65765348.2 (B888867)` maps to a real item once the connector loads.

## Notes
- Read-only. The id is a placeholder for the connected source; replace with the real cited item.
