# D44 evidence — mobile nav/drawer single owner (2026-12-30)
Defect D44, guard html.d44-mobile-nav-drawer, ledger D44.
Migrated: assets/swm-student-nav.js (MOBILE_NAV/mobileNavHtml/initDrawer),
consumers app/student.js + assets/swm-pages.js. Parity: routes/icons/
aria-current/inert/scrim/scroll-lock/focus-trap/Escape/900px unchanged.
Tests: d44 functional 2/2; d40+d41+d42+d43+d44 = 15/15.
NOT RUN: Playwright/axe/Lighthouse (no browser binary), Mohamed PIN/phone,
production D1. Preview synthetic is not production evidence.
Commit/deployment: filled after Preview push.
