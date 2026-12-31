# QA System — Spanish with Mo (dev-only)

Implemented 2026-12-31 on branch `feature/swm-complete-qa-system`. No deploy, no
secrets, no student data, no production calls. Synthetic local static server only;
authenticated student/teacher/owner interiors are BLOCKED locally (no real session)
and are never faked — protected routes assert the fail-closed guard.

## Commands
| Command | Purpose | Coverage |
|---|---|---|
| `node tools/qa-routes.mjs --json=docs/evidence/qa-system/routes.json` | Route/link/button/form inventory | 155 pages, 211 routes (incl. 56 worker lesson sections + 8 libro), internal links, exit 1 on broken |
| `node tools/qa.mjs all` | Static suite | HTML/JS/worker/responsive/RTL/a11y/perf static + external detection |
| `npx playwright test tests/qa-system.spec.mjs` | Browser QA | Public direct loads, menu open/Escape 320/360/375/390/430, journey back/forward/refresh, theme persistence, protected fail-closed, axe wcag2a/aa critical gate, login form |
| `npx lighthouse http://127.0.0.1:4173/ ...` | Performance/a11y report | Home, local server, report only |
| `node tools/sync-skills.mjs --check` | Skills mirror drift | .agents canonical vs .github mirror |

## Tools (pinned dev-only, catalog docs/RECURSOS-GITHUB.md)
Playwright 1.66.1 (Apache-2.0), @axe-core/playwright 4.14.1 (MPL-2.0),
Lighthouse 13.9.1 (Apache-2.0, added 2026-12-31), ESLint 10.17.0,
Prettier 3.10.3, Stylelint 18.3.0, html-validate 11.30.0. No production
dependency, no React/Tailwind/framework, no paid service.

## GitHub Actions
`.github/workflows/qa.yml`: pull_request + push to QA branch + workflow_dispatch;
permissions contents:read; jobs static/browser/lighthouse; artifacts
(qa-static, qa-browser HTML report+screenshots, qa-lighthouse) retention 14 days.
Workflow file push requires GitHub App workflows permission; if the push is
rejected, that is the exact blocker (recorded in the batch report), local
execution evidence stands on its own.

## Local execution 2026-12-31 (redesign worktree, synthetic)
- qa-routes: pages=155 routes=211 links=1400 buttons=2038 forms=4 broken=0 PASS
- Playwright qa-system mobile-390: 18/18 PASS (26.7s)
- Lighthouse home local: performance 89, accessibility 100, best-practices 96, seo 100
- qa.mjs all: pass=175 fail=52 skipped=3 available=5 (legacy/public-sync failures
  in the uncommitted redesign tree; listed, not hidden, not PASS)
- NOT RUN/BLOCKED: authenticated student/teacher/owner journeys, real API
  persistence/isolation/subscription, iOS, production rendering.

## Statuses
IMPLEMENTED ≠ EXECUTED ≠ PASSED ≠ PUSHED ≠ VERIFIED ≠ ACCEPTED.
SKIPPED/BLOCKED/NOT RUN are never PASS. ACCEPTED = Mohamed only.
