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

## Deployment
Preview commit 66c3ae064164b26bef4ac5e901cb375f472efead (25 files, src/worker.js
excluded). Deployment a7884391-d74c-478b-896b-f49eaa1cdd98
2026-12-30T05:32:20Z, Version 30fbcb0a-267b-4052-b4fa-1a0afd6bc006 100%.
Unauthenticated Preview 302 Access; production session 06 unauthenticated 401.
QA 214/0/3 skipped/5 available; check-site 0 hard/6 warnings/72 links 0 broken;
audit-buttons 284 pages/4026 buttons/1783 links/alt 0/duplicate IDs 0;
sync drift=0; ESLint owned 0 errors/36 warnings.

## Specialist follow-up fixes (same batch)
- Student client dropped D1 attendance (session_num/mine mismatch): fixed
  normalization session/date/email/uid + attendanceSession/Day readers.
- Done-session attendance now allowed (end -> pass/correct list);
  cancelled/postponed/future still 409.
- my-attendance: notes removed (allowlist), historical own records kept
  after group move, summary counts held sessions only.
- Preview branch executed src/worker.js was a stale preview copy;
  preview/worker.js content republished as src/worker.js on Preview
  branch only (synthetic, ASSETS-only). Production src/worker.js untouched.
