# D62 evidence 2026-12-30 (main -> production only, NO Preview)
Baseline main a873f7459011a9c22553cd59734a551c395cfce3; production
deployment 8929453e-245a-4f26-9079-2bfc9b275f11 version
22238715-a350-4b43-8d9b-c138a1f51482 100% (rollback target).
Dependency check: app/teacher-shell.css loaded by 7 teacher areas
(profesor/alumnos/tareas/calendario/rendimiento/herramientas/acceso),
order vs swm-theme/swm-contract/swm-panel/inline styles differs per
page and JS injects styles, so no !important was dropped on cascade
guesses. Only provably dead declarations removed: selector lists
split, per (media-context, selector, property) the cascade winner
(!important > normal, later wins ties) kept in place, losers deleted,
consecutive identical blocks remerged. Winner map old vs new:
920 entries, identical. @page A4 print rule preserved.
Result: 274 -> 244 lines, 22982 -> ~20700 bytes, !important
227 -> 190 occurrences. Canonical navy #0F2744 cream #FAF8F3 gold
#C99A2E, original logo, 44px targets, mobile drawer unchanged.
Cache teacher-shell.css d62 in 7 pages; QA guards updated to current
d61 js/theme/guard + d62 css (stale d60 expectations from D61).
Tests: D40-D62 101/101; QA 226 pass/1 fail/3 skipped/5 available
(sole fail html.preview-student-sync-visible: public/ tree preserved
per instruction, NO Preview sync); check-site 0 hard/72 links/0
broken; audit-buttons 146 pages/2010 buttons/0 dup ids/0 alt;
eslint changed files 0 errors/3 pre-existing warnings in qa.mjs.
Browser/Playwright/axe/Lighthouse/screenshots NOT RUN.
NOT OWNER VERIFIED/ACCEPTED.
Deployment: recorded in CHANGE-LEDGER after production deploy.
