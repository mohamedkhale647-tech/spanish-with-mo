# D46 evidence — 2026-12-30
Scope: owner Preview access contract, session enter/leave/start/end distinct,
D1 canonical attendance + my-attendance, niveles/unidades canonical drawer,
logout cookie expiry. Coordinated with concurrent D47 educational addendum
(shared student.js/calendario/workers; D47 wording preserved, not overwritten).
Production protected: src/worker.js local candidate only, D41 not bundled.

## Owner Preview access trace (secure, no bypass)
- Unauthenticated curl 2026-12-30T05:23:51Z: HTTP 302 to
  spanish-with-mo-preview.cloudflareaccess.com Access login,
  Www-Authenticate: Cloudflare-Access, private/no-store. Denial proven;
  authenticated owner entry NOT proven (needs Mohamed exact allowlisted
  email + PIN). No PIN sharing, no policy widening, no bypass attempted.
- Root cause inside app: Preview POST /api/access-cookie lacked
  role/access/destination, client rejected it and stayed on /login/.
  Fixed to full owner contract + synthetic cookie (test 6/6).
- If PIN still fails: Cloudflare Zero Trust → Access → Spanish with Mo
  Preview → confirm allowed email equals the email Mohamed types exactly.

## Attendance reconciliation plan
D1 canonical writer (batch, validate-all, DB.batch atomic). Student reads
/api/my-attendance, D1 wins per session; Firestore ent_Attendance/absences
legacy read-only fallback only where no D1 record. Herramientas writers
removed (notice + link to Alumnos). No destructive migration, no deletion;
legacy cutover remains Mohamed decision.

## Tests
- tests/d46-access-session-attendance.test.mjs 6/6: logout missing/expired/
  valid + cross-origin 403; my-attendance own/unauth; batch future/pending/
  done/cross-group/student rejected with zero attendance batch writes,
  assistant own-group accepted; duplicate start already_live, done 409,
  cross assistant 403; niveles drawer/legacy read-only/no Clase de hoy;
  preview login contract + cookie clear.
- D40–D47 regression suite: 28/28 PASS (includes concurrent D47 4/4).
- Browser/Playwright/axe/Lighthouse: NOT RUN (no browser binary in agent
  environment). Mohamed PIN/phone: NOT RUN. Production D1/Firebase: NOT RUN.
