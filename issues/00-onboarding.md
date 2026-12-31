---
title: "Onboarding screen — welcome + auth"
phase: "0"
screen: "Onboarding"
mockup: "figma-plugin/screens/index.html#onboarding"
mockup-size: "1280x800"
blocks: "ui"
connector: "none (UI only; reads nothing until a Phase 0 source is chosen)"
---

## Summary
Build the Onboarding screen. It is the first thing a user sees: a centered welcome card with an email + password form, a primary Continue button, and an outlined "Sign in with SSO" button.

## Reference
- **Design Reference:** `docs/DESIGN-REFERENCE.md` §3 (row *Onboarding*) and §2 (tokens).
- **Mockup:** `figma-plugin/screens/index.html#onboarding` (1280×800).
- **Do not invent copy.** Use the labels in the mockup (`Email & Demail`, `Password`, `Continue`, `Sign in with SSO`).

## Build
- **Top bar:** logo mark (`<span class="logo">` gradient `#4F46E5→#22D3EE`) + "ProductOps Copilot" text (16px, ink `#0F172A`) + search field placeholder "Search backlog…" + avatar circle ("A", 34px, `#E5E7EB`).
- **Welcome card:** centered, `width 1088px`, `height 560px`, `border-radius 20px`, `margin 64px auto 0`, `background #fff`.
  - Heading "Welcome to ProductOps Copilot" (40px, weight 800).
  - Subheading "the read-only advisor grounded in your backlog" (18px, muted).
  - Two input rows (64px tall, 14px radius, `background #F7F8FC`, 1px `#E2E8F0`): "Email & Demail" (✉) and "Password" (📅).
- **Actions:** `margin-top 28px` gap 20px.
  - Continue — solid blue (`#4F46E5`), 999px radius, 18px/600, white text.
  - Sign in with SSO — white, 1px `#E2E8F0` border, 999px radius, brand-blue text.

## Acceptance
- [ ] Card matches mockup dimensions, radius, and shadow exactly.
- [ ] Tokens match §2 (no off-brand color, no default spacing).
- [ ] Copy matches the mockup labels verbatim.

## Notes
- Read-only UI. No connector calls. If a Phase 0 source is later chosen, gate Continue behind that connector (see `issues/10-github-connector.md`).
