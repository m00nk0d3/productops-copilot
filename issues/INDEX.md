# Build Issues — ProductOps Copilot

> Reference tree for the detailed GitHub issues that develop the app. Each file is a ready-to-open GitHub issue body. Build in issue order; every build references its mockup + `docs/DESIGN-REFERENCE.md`.

## Order
| # | File | Screen | Phase |
|---|---|---|---|
| 0 | [`issues/00-onboarding.md`](./00-onboarding.md) | Onboarding | 0 |
| 1 | [`issues/01-dashboard.md`](./01-dashboard.md) | Dashboard | 0 |
| 2 | [`issues/02-riskdetail.md`](./02-riskdetail.md) | Risk detail | 0 |
| 3 | [`issues/03-settings.md`](./03-settings.md) | Settings | 0 |
| 4 | [`issues/10-github-connector.md`](./10-github-connector.md) | GitHub connector | 1 |

## How grove uses these
1. Open the issue body (front-matter + `## Build` + `## Acceptance`).
2. Render to match the mockup path exactly (`figma-plugin/screens/index.html#<screen>`).
3. Match tokens in `docs/DESIGN-REFERENCE.md` §2.
4. Cite every on-screen claim to a specific issue/commit; never generic copy.
5. Reads are read-only in v1; proposed writes are pre-filled and human-approved.

## Reference
- Design Reference: `docs/DESIGN-REFERENCE.md`
- Architecture: `docs/DESIGN.md`
- Product: `docs/PRODUCT.md`
