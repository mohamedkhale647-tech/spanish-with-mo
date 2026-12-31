# Visual Redesign Pass 2 — Implementation Report (2026-12-30, local only)

## Scope and boundaries
Working directory `~/workspace/swm-mobile-redesign`, branch
`feature/mobile-redesign-local`, HEAD `0eb5cda`. Pass 1 uncommitted work
preserved. Authorized and done: local implementation, local tests,
browser rendering, screenshots, local documentation.
NOT done (not authorized): commit, push, merge, deploy, publish, Preview
sync, Cloudflare/Firebase/D1/DNS/auth/payment/secrets/student-data
changes. Curriculum/lesson content, grades, progress, auth logic, DB
schemas and business rules untouched. No functionality, content, prices
or levels invented. `public/` untouched.

## Why Pass 1 looked wrong (root causes)
1. Composition was never redesigned: Pass 1 appended a generic mobile
   layer over the old layout, so crowded headers, navy slabs, pill
   clusters and competing CTAs remained.
2. Competing CSS layers: inline `<style>` in `index.html`,
   `swm-theme.css` late navy hero rules, `swm-session-shell.css` navy
   Meta/instructions, `swm-pages.css` navy/gold level cards.
3. `assets/swm-theme.js` injected `swm-ia.css` and `core/site-guards.css`
   AFTER the design-system link, defeating the authoritative layer.
4. Scroll defects: Libro·Repaso button scrolled to page bottom; lesson
   step strip `scrollIntoView` jumped the whole page; mobile theme menu
   rendered offscreen (fixed sheet trapped by header backdrop-filter).

## What changed
- `assets/swm-design-system.css` — Pass 1 mobile tail REPLACED (not
  stacked) by the Pass 2 editorial composition system: tokens, buttons
  (gold filled CTA → outline), flat cards, kicker+rule headings,
  marketing header, homepage, organized navy footer, login/auth, Levels
  IA, student/teacher shells, lesson shell, responsive composition at
  1100/900/640/430/380, dark true-black theme, RTL rules, reduced-motion,
  print. One authoritative owner, loaded last on all 147 static routes.
- Source fixes (proven duplicates removed at origin, not overridden):
  `assets/swm-auth.css` (navy band, gold top border, heavy shadow),
  `assets/swm-ia.css` (gold mobile-nav slab → white/black + gold mark),
  `assets/swm-theme.css` (navy hero-card rules, teacher kicker),
  `assets/swm-session-shell.css` (etiqueta pill, navy Meta slab, navy
  instructions bar, gold-topped order cards),
  `assets/swm-pages.css` (navy/gold session cards, pill tags, gold retry).
- `assets/swm-theme.js` — inject `swm-ia.css` and `core/site-guards.css`
  BEFORE the design-system link; Libro·Repaso no longer scrolls to page
  bottom (focuses repaso dock, `preventScroll`); duplicate `id="contenido"`
  guard.
- `assets/swm-session-shell.js` — `revealActive()` scrolls only the step
  strip horizontally; no page vertical jump.
- Cache-bust `20261230-pass2`: design-system in 147 HTML + `src/worker.js`
  + `preview/worker.js` (string only), `swm-auth.css` 6 files,
  `swm-ia.css` 2 files.
- Tests: `tests/d63-visual-pass2.test.mjs` new (7 guards);
  `tests/d49-design-system.test.mjs` and `tests/d60-student.test.mjs`
  updated from `mobile1` to `pass2` cache version (same-batch regression
  update, not weakening).
- Registers updated in place: `docs/DEFECT-REGISTER.md` (D63),
  `docs/CHANGE-LEDGER.md`, `docs/LESSONS-LEARNED.md` (PROVISIONAL),
  `docs/REGRESSION-TEST-MATRIX.md`.
- Deliverable docs: `VISUAL-REDESIGN-REFERENCE-PAGES.md`,
  `VISUAL-REDESIGN-IMPLEMENTATION-REPORT.md`, `VISUAL-REDESIGN-QA.md`,
  `OWNER-HANDOFF.md` (updated from Pass 1).

## Exact changed files
164 tracked files modified (155 pre-existing Pass 1 + Pass 2), 147 of
them HTML (cache-bust version string; full list = `git diff --name-only`).
Non-HTML tracked: `assets/swm-auth.css`, `assets/swm-design-system.css`,
`assets/swm-ia.css`, `assets/swm-pages.css`,
`assets/swm-session-shell.css`, `assets/swm-session-shell.js`,
`assets/swm-theme.css`, `assets/swm-theme.js`, `assets/swm-type.css`
(Pass 1), `docs/CHANGE-LEDGER.md`, `docs/DEFECT-REGISTER.md`,
`docs/LESSONS-LEARNED.md`, `docs/REGRESSION-TEST-MATRIX.md`,
`preview/worker.js`, `src/worker.js` (cache string only),
`tests/d49-design-system.test.mjs`, `tests/d60-student.test.mjs`.
Untracked: `VISUAL-REDESIGN-REFERENCE-PAGES.md`,
`VISUAL-REDESIGN-IMPLEMENTATION-REPORT.md`, `VISUAL-REDESIGN-QA.md`,
`tests/d63-visual-pass2.test.mjs`, plus pre-existing Pass 1
`MOBILE-DESIGN-STANDARD.md`, `MOBILE-UX-IMPLEMENTATION-REPORT.md`,
`MOBILE-VISUAL-QA.md`, `OWNER-HANDOFF.md`, `assets/logo-mo.png`.
`node_modules/` installed locally via `npm ci --ignore-scripts`
(gitignored) for Playwright/axe; no new production dependency.

## Platform application
Shared patterns applied in code across public, student and teacher
shells (headers, page intros, section headings, buttons, forms, level/
session layouts, footer, mobile nav, lesson sections). 27 platform
routes screenshot-verified at 390/1440 (unidades, metodo, contacto,
preguntas, expresiones, videos, privacidad, forgot-password, register,
sesiones B1.1 + sesión 06 overview, panel, mis-tareas, progreso, repaso,
aprendizaje, calendario, perfil, app/profesor, app/alumnos,
app/calendario, app/tareas, app/rendimiento, app/acceso,
app/herramientas, gestion, pagos). Signed-in-only screens render their
honest local error/empty state without auth (API 503 by design in the
local harness); the signed-in interior is NOT TESTED — unblocker: owner
login on his phone / authorized Preview. No fake data, no auth bypass.
Worker-generated lesson section routes (56) are not static-screenshotable
locally — NOT TESTED visually here.

## Mohamed comments file check
`workspace/user/files/muse-comentarios-mohamed-b97ca953.json` (B1.1 S06):
1. Four squares format/spacing — PARTIALLY addressed visually (order
   cards flat, spaced, numbered, badge unclipped); exact block not
   separately verified.
2. Words with «más/con/y» — NOT DONE (content, outside visual scope).
3. Message exercise question unclear — NOT DONE (content).
4. «¿Te has mudado antes?» stays — RESPECTED (no content touched).
5. Other questions reformulate — NOT DONE (content).
6. Level-true phrases/words — NOT DONE (content).
7. Lengthen 28s recording — NOT DONE (audio is Mohamed's).
8. Don't waste credit — FOLLOWED (batched, deterministic, no generation).
Work method (section by section, wait for review) conflicts with this
task's explicit full-redesign order; the newest explicit task governed.

## Remaining problems / blockers
- Signed-in interiors NOT TESTED locally (auth) — owner phone/Preview.
- 9 full-suite tests fail on Preview `public/` sync expectations;
  Preview sync is NOT AUTHORIZED in this task, so they stay failing
  until an authorized sync (see QA doc).
- AR-RTL homepage: hero buttons and some index rows still show Spanish
  (pre-existing i18n gap, content/translation — not silently invented).
- Homepage eyebrow/teacher strip vs hero rule conflict — owner decision.
- Local console errors are harness artifacts (API 503, external tunnel
  failures for fonts/YouTube thumbnails); one pre-existing
  `insertBefore` pageerror on some routes, not introduced by Pass 2.
- Logo: small gold bar at its left edge is present in Pass 1 and Pass 2
  renders; original file used as-is, never redrawn/clipped by Pass 2 —
  larger/original-clean version must come from Mohamed if he wants it.

## Status
IMPLEMENTED + TESTED + VISUALLY VERIFIED locally.
NOT OWNER VERIFIED / NOT ACCEPTED. REQUIRES OWNER REVIEW on his phone.
