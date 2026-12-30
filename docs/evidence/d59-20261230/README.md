# D59 evidence — 2026-12-30

Baseline verified read-only: main 970e7c7b43c55ec3129af737c571def141dffc3b,
production deployment 87d0df70-6fce-45db-8538-40b14ce8e892, version
c9850725-d7eb-43c1-8629-f7ef0a1a4e30 100%. Preview HEAD 63aa9076,
deployment f590b802, version 26a8e7f1, ASSETS only, Access 302.
Owner screenshots 18:07-18:08 EET predate D58 deploy 18:16 EET.

Root causes found:
1. Binary media never reached GitHub main (connector UTF-8 only):
   /assets/logo-mo.png, home-sesion-1..8.jpg, s07-foto-compartida.webp
   returned 404 in production while Preview masked it with base64.
   Fix: src/media-data.js serves the exact original files from both
   workers; no redrawn logo, no generated images.
2. Asset version URLs kept old values after D58 code changes, so owner
   browser could keep old JS/CSS. Bumped to ?v=20261230-d59.
3. D58 closed-menu rules lived in swm-design-system.css, which no
   teacher page loads. Moved to app/teacher-shell.css (all 7 load it).
4. Badge CSS remained in swm-contract.css after creator removal.
   Deleted; dead #nightBtn rule deleted.
5. teacher-summary swallowed D1 errors as real zero counts. Now
   qOrNull + counts:null + errors[]; Profesor paints — / no-se-pudo.
6. Duplicate groups: chips derived from name strings with Grupo prefix
   (Grupo B1.1 vs Grupo B1.1 GRUPO 1). Chip label now exact stored
   name; POST /api/groups rejects normalized duplicate 409 naming the
   existing group. No record deleted/merged; owner reassignment still
   needed if two real groups exist.
7. Duplicate controls: Calendario second language button removed,
   dead collapse buttons removed, assistant no longer sees Herramientas
   (gate bounced to student panel).
8. Static fallback nav + original logo on all 7 teacher pages; h1
   clamp(26px,4vw,34px) single owner; Rendimiento Sin notas todavía.

Also found, NOT fixed (owner decision): duplicate live worker
spanish-with-mo sharing real D1; public/ vs root divergence 19 files;
local tree != main tree both directions; no service worker.

Tests: d59 5/5, d58 4/4, D40-D59 regression 83/83, QA html 212/0,
check-site 0 hard / 72 links / 6 warnings. ESLint changed files
0 errors 33 warnings (pre-existing). Browser/Playwright/axe/
Lighthouse/screenshots NOT RUN (WebGL policy). NOT OWNER VERIFIED,
NOT ACCEPTED. Full rebuild NOT claimed: student/lesson purpose
layouts, group_id chips, retry buttons, focus restore remain.
