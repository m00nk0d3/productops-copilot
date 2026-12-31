---
title: "Settings — Data preferences"
phase: "0"
screen: "Settings"
mockup: "figma-plugin/screens/index.html#settings"
mockup-size: "1024x700"
blocks: "form"
connector: "none (settings shell; reads no connector data)"
---

## Summary
Build the Settings screen. Left sidebar (settings nav) + right panel with two toggles, two sliders, a dropdown row, and a Save button.

## Reference
- **Design Reference:** `docs/DESIGN-REFERENCE.md` §3 (row *Settings*) and §2 (tokens).
- **Mockup:** `figma-plugin/screens/index.html#settings` (1024×700).

## Build
- **Layout:** `display grid; grid-template-columns 240px 1fr`.
  - **Sidebar** (`#F1F5F9`): brand + nav. Active = "🗄 Data" (`#E0E7FF`/brand). Others: 🔒 Security, 🔔 Privacy, ⚙ About.
  - **Panel** (`#fff`, 40px padding): "ProductOps Copilot" (28px/700), sub "You new ove you re wore diifonerelneard eliment sept.." (14px muted).
- **Toggles** (2 rows, `border-bottom 1px #E2E8F0`):
  - "Depect·ckepunts usw" with switch (`#4F46E5`, 52×28, `::after` knob).
  - "Secret term apt" with switch (`#4F46E5`).
- **Sliders** (2 rows): "Edinensticapsáce", "Gurntsstipepare" — label + 8px `#E2E8F0` track with knob at 42%.
- **Dropdown row:** "Cætrigrsttfulbi" / "Insenticore & perrace." (+ chevron).
- **Save:** `margin-top 32px` button — `#4F46E5`, 10px radius, 15px/600, white text.

## Acceptance
- [ ] Sidebar active state matches mockup.
- [ ] Toggles, sliders, and Save button match layout, color, and copy.

## Notes
- Settings shell only. No connector reads. Save is a local action (no backend write in v1).
