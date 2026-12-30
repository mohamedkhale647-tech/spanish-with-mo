# D55 — Section 27 vinculación: authenticated API/role single owner

Date: 2026-12-30. Status: IMPLEMENTED + TESTED local; Commit 8c8175a9752d3273020a9c412ab8178968a9244e; Preview deployment ffbb401f-c0fc-4ecf-92db-fb0b2a3907d4, Version e7fd3509-2e00-4509-a845-b4d304066817 100%, ASSETS only. Browser/axe/Lighthouse and
Mohamed PIN/phone measurement NOT RUN. Production unchanged.

## Audit and slice
Core inventory: 146 HTML, 38 JS, 18 CSS (canonical tree excl. public/
node_modules). Already unified before D55: student nav/drawer (D43/D44),
B1.1 browser catalog (D51), public footer (D52), Preview route parity
(D53), lesson tools (D54 concurrent). Remaining duplication chosen for one
focused slice: authenticated JSON transport + teacher role gate copied in
student/alumnos/tareas/calendario/acceso/rendimiento/profesor/herramientas,
with divergent timeout/error handling.

## Implementation
- `assets/swm-api-client.js`: single frozen `SWM_API` owner.
  `request()` owns token race, AbortController timeout (AI 45s, default
  15s, explicit per-page timeout preserved), Authorization, JSON body/
  parsing, timeout-vs-network classification; never fake success.
  `me()` owns /api/me role vinculación: true allowed, false confirmed
  outside page role set, null unconfirmed (retry; never expel as student).
- Eight consumers migrated; page adapters preserve return-vs-throw,
  Spanish messages, role sets (assistant only where previously allowed),
  and side effects (PanelState.myRole, window.__swmRole).
- Audio blob fetch and unauthenticated access-cookie DELETE remain separate
  responsibilities, not forced through JSON transport.
- Preview sync includes the owner; public copies generated, drift=0.
- `tools/audit-buttons.mjs` now excludes node_modules/public so counts are
  canonical (146 pages), not dependency/generated duplicates.

## Vinculación matrix (this slice)
Route: student + 7 teacher destinations load owner before use.
Component: one transport/role component, eight actual consumers.
Data: same /api/* endpoints and D1 authority; no new source of truth.
Functional: success, HTTP error, timeout, network, no-user classified.
Role: owner/teacher/assistant/student/outside/unconfirmed distinct.
Design/educational: no visual/content change; identity and lessons preserved.
Preview: owner synced to public/; deployment verified separately.
Production: not touched.

## Tests
- tests/d55-api-vinculacion.test.mjs 5/5 PASS (executes client in VM).
- Regression D40-D55 node tests 66/66 PASS.
- QA all 224 PASS / 0 FAIL / 3 SKIPPED / 5 AVAILABLE after moving two
  legacy string guards to the new owner.
- check-site 0 hard errors, 72 internal links, 0 broken, 6 warnings.
- audit-buttons 146 pages, 2013 buttons, 957 links, 0 no-alt,
  0 no-viewport, 0 duplicate-ID files.
- ESLint owned subset 0 errors (pre-existing warnings only).
- NOT RUN: Playwright/axe/Lighthouse/screenshots (Chromium WebGL policy),
  Mohamed PIN/phone, production D1/Firebase/account.

## Remaining vinculación exceptions
Server worker session catalogs vs browser catalog title drift, static
homepage/i18n/content-keyed maps, swm-theme split, teacher-shell static
nav rewrite, CSS token layers (D17), legacy Firestore merges, dead bundle/
fonts deletion (owner approval), D15/D18 decisions. None silently claimed.
