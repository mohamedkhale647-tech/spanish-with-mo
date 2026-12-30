# D40 evidence — permanent protocol + D39 closure (2026-12-30)
Defect: D40 (DEFECT-REGISTER) · Guard: html.d40-protocol + tests/d40-preview-sessions.test.mjs · Ledger: CHANGE-LEDGER D40 row.
Status: IMPLEMENTED + TESTED local; Preview push/deployment below after publish; NOT OWNER VERIFIED / NOT ACCEPTED.
Before: Preview HEAD 46b97a5a, deployment be90d582 version 4849fb44 100%.
Tests: QA 207 PASS/0 FAIL/3 SKIPPED/5 AVAILABLE; node --test d40 1 pass (functional preview fetch, 5 statuses, write 403 saved:false); check-site 0 hard 72 links 0 broken 6 clip warnings; audit-buttons 284/4024/1779 alt0 dup0; sync drift=0; skills drift=0; eslint owned 0 errors.
NOT RUN: Playwright/axe/Lighthouse (no browser binary), owner PIN/phone, production D1/Firebase (untouched).
Production candidate local only: src/worker.js transition guard + zoom_url PATCH (not pushed to Preview branch, not deployed production).
Published: commit 3b98d582a35024209036cbfbcfa6705c31d65c3d, deployment a1865d82-5071-4a12-b85d-535624d3572e 2026-12-30T04:56:13Z, version 91d243db-247f-4e56-9c72-a922688ac4df 100%. Preview unauth 302 Access; production session06 unauth 401.
