# SWM — Full Mobile Site Review & Teacher Interface Refinement (D66, 2026-12-31, local only)

Branch `feature/mobile-redesign-local`, HEAD `0eb5cda`. Pass 1–4 preserved
(203 git-status entries before, 209 after; all uncommitted).
Status: IMPLEMENTED + TESTED + VISUALLY VERIFIED locally for the screens
named below. NOT OWNER VERIFIED / NOT ACCEPTED. Authenticated student and
teacher interiors: BLOCKED / NOT TESTED (exact blocker in §4).
Nothing committed, pushed, merged, deployed, published or Preview-synced.
No Cloudflare/Firebase/D1/DNS/auth/payment/secret/student-data/curriculum
change. No new dependency.

Evidence: `~/workspace/your_files/swm-mobile-teacher-review/`
(before/ 52 PNG, after/ 52 PNG, before-teacher-static/ 7,
after-teacher-static/ 7, contact-student-before/after,
contact-teacher-guard-after, contact-teacher-static-after,
contact-before-after, manifest.json). Harness:
`tools/mobile-teacher-qa.mjs before|after` (22 routes at 390px;
10 key routes also at 360/430/320px; axe wcag2a/aa on 9 routes;
click journey). Local server returns 401 for `/api/*`, exactly the
unauthenticated state a phone without a session sees.

## 1. Exact problems found (rendered, 390px unless stated)

### Public / student journey
1. `/` homepage threw a page error on every load:
   `NotFoundError: insertBefore … not a child` in `swm-ia.js`
   publicNav (`.swm-entrar` is nested in `.home-actions`, not a direct
   header child) — the mobile menu button never rendered. Once fixed,
   the header crowded brand/lang/Entrar/theme/menu into one nowrap row
   and overlapped/truncated «Spanish with Mo» at 390/360/320.
2. Axe color-contrast: home 8 nodes («Próximamente» #E9D9AE on white,
   1.39:1); live S01 17 nodes (brand session label 1.31:1, «Meta de
   hoy» label pale gold, photo credits/footer #7A8694 3.7:1, reto text
   cream-on-white, gold timer button white-on-gold 2.57:1).
3. EN CLASE: legacy «Libro · Repaso» header pill duplicated the Pass 4
   mode bar (Libro de estudio / Descargar PDF / Repaso) and crowded
   Presentar/Panel/بالعربي; the Repaso-PDF/WhatsApp dock was
   `position:fixed` and overlapped lesson content at the bottom
   (measured 766–834px of an 844px viewport, all widths).
4. EN CLASE header: «Hoy: 31/12/2026 · 00:11» pill truncated at the
   right edge at 390/360/320.
5. LIBRO DE ESTUDIO: sticky book header 152px tall at 360/390/430
   (181px at 320) with 5 wrapped nav buttons over the reading column;
   brand link 34px and «Abrir en YouTube» links 20px tall (<44px).
6. Session overview: «Ir a Repaso» link 23px tall; bottom nav covered
   the last card CTA (no bottom padding) on overview/B1.1 index.
7. Student shells (`/panel/`, `/aprendizaje/`, `/repaso/`, `/progreso/`,
   `/mis-tareas/` + 7 more): boot card stuck at the top of an empty
   page, error/retry state only after 9s when the account check fails.

### Teacher interface
8. Guard (what every unauthenticated teacher route renders): generic
   centred card, no logo, no destination context, nested-box message,
   no way home. Same card on all 7 teacher routes.
9. Teacher home static layout: mobile top bar had a full-width
   stretched burger + search row (130px), no brand/section identity
   (sidebar brand is off-canvas), and the dashboard opened with 8
   full-width quick-nav buttons duplicating the sidebar — the actual
   summary («Abriendo tu resumen…») started below the fold. A menu,
   not «what do I do now».
10. Calendario/tareas/rendimiento/herramientas/acceso: top bars
    130–187px; the «En esta página» local search rendered as a huge
    empty nested card (~180px) duplicating global search; herramientas
    head actions (Perfiles/Panel BI/Revisar envíos) stacked as three
    full-width bars duplicating nav; breadcrumb + kicker duplicated.

## 2. What was implemented (by batch)

A. Live/book/student (`assets/swm-theme.js`, `swm-session-shell.js/.css`,
   `swm-design-system.css`, `swm-book.css`, `swm-ia.js/.css`):
   - Repaso bar is now an in-flow end-of-lesson block (Repaso PDF +
     WhatsApp remain findable there and via mode-bar Repaso); no
     floating dock, no hide-on-scroll. Legacy «Libro · Repaso» pill
     hidden/never created in B1.1 lessons — the mode bar is the single
     Libro/PDF/Repaso entry. Fundamentals preserved, locations stated.
   - «Hoy» date shortens to dd/mm under 640px; header actions wrap.
   - Contrast: Meta/brand/subcard-off labels dark gold #6E5410,
     credits/footer #4E5A68, reto text navy, gold timer button navy
     text; active B1.1 subcard keeps pale gold on navy.
   - Book header: brand row + one horizontally scrollable nav row
     (152→112px sticky at 360/390/430/320), brand/YouTube targets ≥44px.
   - Bottom-nav pages get 92px+safe-area bottom padding; overview
     Repaso/PDF links ≥44px.
   - Student boot centred; error/retry after 4.5s (12 shells).
   - Homepage menu button renders (insertBefore guard); public header
     brand wraps to two lines, never overlaps/truncates at 320–430.
B. Teacher (`assets/swm-teacher-guard.js`, `app/teacher-shell.js/.css`,
   design-system context-search):
   - Guard: original logo, destination label from the page title
     (e.g. «Panel del profesor» / «Gestión de alumnos»), left-aligned
     editorial card, «Ir al inicio» link. Still fail-closed
     (`body{visibility:hidden}` until `/api/me` confirms staff).
   - Mobile top bar: burger no longer stretched; original logo in the
     top bar (section name stays in breadcrumb/H1; full brand+section
     text returns ≥901px via sidebar).
   - Profesor home on phones: summary/content first, quick nav after
     as a compact 2-column grid (visual order; DOM/nav unchanged).
   - «En esta página» search de-carded to a 52px filter row;
     herramientas head actions compact row; breadcrumb tightened.
     Teacher page heights (static layout, 390px): calendario
     1677→1489, tareas 1564→1348, rendimiento 1328→1112,
     herramientas 4664→4500, acceso 3345→3181.
C. Cache-bust `20261231-d66` on changed assets across 155 HTML files
   (mechanical; `public/` Preview copy untouched — sync not authorized)
   + book template in `tools/build-study-book.mjs`. Test contracts
   updated to the new version strings (same assertions).

## 3. Verification (exact results)

- Screenshots: 52 before + 52 after (22 routes @390; home, student
  panel, overview S06, live S01/S06, book S06, teacher
  home/alumnos/calendario/herramientas also @360/430/320), inspected
  by opening images; overflow-x 0 on every capture; small (<44px)
  targets: before — overview 1, book 5; after — 0 everywhere.
- Axe wcag2a/aa @390: before home 8 + live-S01 17 contrast nodes;
  after 0 violations on home, live S01, live S06, book S06, overview
  S06, teacher home/alumnos/calendario/herramientas (guard state).
- Page errors: home 1→0; all other captured routes 0 before and after.
- Click journey @390 PASS: overview 2 mode links → En clase (mode bar
  current, no fixed dock, WhatsApp control present) → back → forward
  → reload (mode bar persists) → Libro (7 chapters) → PDF
  200 application/pdf 648,469 bytes. Two modes remain distinct.
- `node --test tests/d66-mobile-teacher.test.mjs`: 7/7 PASS (new).
- Full suite `node --test tests/*.test.mjs`: 129 tests, 119 PASS,
  10 FAIL, 0 skipped. All 10 failures are `public/` Preview-sync
  (missing/stale Preview copies: D49, D49B, D50×2, D52, D53×3, D55
  public/app/student.js ENOENT, D56 public lesson ENOENT); sync is
  not authorized in this task. Baseline before D66 was 113/122 with
  the same Preview-sync failure class.
- `node tools/audit-buttons.mjs`: PASS — 155 HTML, 2038 buttons,
  1292 links, 579 images, 0 missing alt/viewport, 0 duplicate IDs.
- `node tools/check-site.mjs`: same 13 hard errors / 6 warnings
  pre-existing (broken internal links are the Preview-sync set).
- NOT RUN: Lighthouse, Playwright journey suite, html-validate,
  signed-in student/teacher interiors, Worker routes visually,
  real device, full keyboard-only journey, dark-mode screenshot set.

## 4. Teacher screens that could not be accessed (exact blocker)

All 7 canonical teacher routes — `/app/profesor/`, `/app/alumnos/`,
`/app/calendario/`, `/app/tareas/`, `/app/rendimiento/`,
`/app/herramientas/`, `/app/acceso/` — render the fail-closed guard
locally. Blocker, exactly: `assets/swm-teacher-guard.js` hides the
body until Firebase Auth (gstatic modules + a real signed-in teacher
account) returns a user and `GET /api/me` with that user's ID token
confirms role owner/teacher/assistant. Locally there is no teacher
session and `/api/me` is not served (401 in the harness), so the
guard correctly shows «No se pudo comprobar tu cuenta de profesor»
with retry/login. Legacy routes redirect: `/profesor/`→`/app/profesor/`,
`/gestion/`→`/app/alumnos/`, `/solicitudes/`→`/app/alumnos/?tab=solicitudes`,
`/app/bi/`→`/app/profesor/`; `/panel/` and `/directorio/` are student
surfaces. No fake student data was created and no authenticated
screen is claimed tested. Static shell layout was inspected with the
guard script blocked locally (before/after-teacher-static/, labelled
layout-only, empty/honest states) solely to fix mobile composition;
that is NOT authenticated evidence. Unblocker: Mohamed signs in as
teacher on his phone / an authorized Preview of a named commit.

## 5. Remaining problems / blockers

- Authenticated student dashboard and teacher interiors remain
  NOT TESTED locally (blocker above); KPI/queue/calendar data states,
  feedback persistence, assistant group isolation in the rendered UI
  need his signed-in walkthrough.
- Homepage is still a very long page (~19,000px at 390px, 11 sections);
  hierarchy at the top is now clean, but section-level trimming is a
  content/marketing decision for Mohamed, not done silently.
- Live lesson pages remain long documents (one section visible;
  scroll height includes hidden sections) and the step strip is a
  98–109px sticky bar; mode bar + step strip + hero still push lesson
  content down on first paint. Reducing that further changes the
  approved session organisation — owner decision.
- Overview/B1.1 header still shows «Menú» without brand (student shell
  pattern) vs niveles brand header — inconsistent shells remain;
  unifying them is a bigger shell-owner batch.
- Book header nav now scrolls horizontally on phones (Imprimir/Repaso
  off-canvas right); discoverability vs 152px sticky trade-off —
  owner review.
- Pass 4 open decisions unchanged: book length vs capsule, answer-key
  conflict (AGENTS §17 vs Pass 4 brief), A1/A2 stubs, S06 clips/bank
  pendings. Comments-file content points (words/questions/recording)
  still NOT DONE (content/audio, source decision); «¿Te has mudado
  antes?» untouched; credit kept to deterministic scripts.

## 6. Coherence verdict (concise, honest)

The mobile journey is now coherent where it can be rendered locally:
public home (working menu, no overlap, axe-clean) → niveles →
B1.1 index/overview (two-mode choice, bottom nav no longer covering
CTAs) → En clase (one mode entry, no floating dock over content,
readable Meta/contrast) → Libro (compact header, ≥44px targets,
real PDF) → Repaso. The teacher surface is coherent as a shell
(guard with identity/destination, compact top bar, summary-first
home, de-carded search) but its authenticated workflow is BLOCKED
locally and therefore not verified. This is not owner acceptance:
Mohamed's phone measurement, signed in as teacher and as student,
is the verdict.
