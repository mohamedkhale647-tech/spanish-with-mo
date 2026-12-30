# D51 — B1.1 session catalog single owner (2026-12-30)

Narrow slice only: migrate the six browser copies of the published B1.1
session catalog to `assets/swm-session-catalog.js` (`SWM_B11_SESSIONS`,
frozen, versioned URL). Consumers: app/student.js, assets/swm-pages.js,
app/calendario, app/herramientas, assets/swm-store.js,
assets/swm-activity.js. Loaders: swm-theme catalog→store/activity chains
after DOM parse; alumnos/calendario static catalog→store; lesson workers
emit catalog before activity. Sync allowlist includes the catalog.

Parity: exact 8 sessions n/title/slug/summary preserved; no route, role,
scheduling, attendance, content or design change. Server worker catalogs,
static HTML, i18n and slug-keyed content maps are separate scopes and are
not claimed migrated.

Tests: d51 3/3; D40-D51 node suite 49/49 before review fixes, rerun in
final report; QA guard html.d51-session-catalog; sync drift=0.
Independent read-only review: PASS, no blocking findings; its low findings
(duplicate injection, cache version, exact summaries, silent fallback)
were addressed in-batch. Browser/Playwright/axe/Lighthouse NOT RUN;
Mohamed PIN/phone NOT RUN; production unchanged.
