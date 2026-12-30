# D41 evidence — security P0 assistant group authorization (2026-12-30)
Defect D41 · guard html.d41-security-groups · ledger D41 row.
Endpoints: GET /api/groups/:id/previous-session, GET /api/tasks/:id/submissions.
Fix (src/worker.js, production candidate local): canGroup fail-closed;
assistant submissions 403 identical for nonexistent vs cross-group task
(no existence oracle); assistant submissions SQL AND s.group_id=task group
(no nested cross-group student leak); previous-session assistant task
metadata filtered t.group_id; authorization before DDL. D38 canGroup checks preserved.
Functional test: node --test tests/d41-security-groups.test.mjs — signed
synthetic RS256 JWTs + stubbed JWKS + mock D1, 7/7 PASS: owner, teacher,
assistant assigned, assistant cross-group by id (both endpoints), unauth
401, student 403, assistant no-group/invalid/unexpected allowed_groups.
No real data touched. Preview synthetic does not prove production D1.
Production unchanged (D29) pending Mohamed exact-release approval.
NOT RUN: Playwright/axe/Lighthouse, Mohamed real account/PIN.

Preview commit 5a88e1281b42028846c615ae0cc5dea9de47759f; deployment
ebf0c3ad-f49d-4490-8e1e-085b59e7b7d8 2026-12-30T05:01:05Z, version
b4c8c235-1b13-473a-82cf-a4b903a6fb5c 100%. src/worker.js fix itself is
production candidate local only (not on Preview branch, synthetic worker
there); Preview deployment proves docs/test batch served, not D1 fix.
