# ProductOps Copilot — Design Builder (Figma Plugin)

Generates the four real screens of the design file into the currently-open
Figma file. No manual layout — the plugin lays down the design system and
real copy for **Onboarding**, **Dashboard**, **RiskDetail**, and **Settings**.

## Run it
1. Open the design file in Figma: `https://www.figma.com/design/i3DHh0dwSkXrg0pxWm3B70/ProductOps-Copilot`
2. Open the **Prototype** panel → **Resources** → **Dev Plugins** (or the Plugins menu).
3. Add from filesystem: select this folder (`figma-plugin/`).
4. Click **Run**. The plugin clears the page and builds all four screens.

## Contents
- `manifest.json` — plugin manifest (`editorType: ["desktop"]`).
- `main.js` — clears the document and builds the four screens from the shared design tokens.

## Screens
| Frame | Size | Purpose |
|---|---|---|
| Onboarding | 1280×800 | welcome card, email/password, Continue + SSO |
| Dashboard | 1440×900 | sidebar + Build/Cut/De-risk cards + risk row |
| RiskDetail | 800×600 | "What is likely to break" gauge + cited item |
| Settings | 1024×700 | Data sidebar + toggles, sliders, Save |

The sample copy is illustrative placeholder text for the design reference; real
content is sourced from the connected connector once Phase 0 is chosen.
