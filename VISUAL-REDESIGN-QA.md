# Visual Redesign Pass 2 — QA (2026-12-30, local only)

## Screenshots
After: `~/workspace/your_files/swm-visual-pass2-after-20261230/`
101 PNG + `manifest.json` (overflow / broken images / duplicate IDs /
console errors per shot). Reference pages (home, login, niveles,
sesiones, es-clase-b11-s06-quiero-que) × 360/390/430/768/1024/1440 light
ES, dark 390/1440, AR-RTL 390; 27 platform routes × 390/1440; dark
home/profesor/panel. Before: `swm-batch0-baseline-20261230/` (48 PNG).
Pass 1: `swm-mobile-after-20261230/` (55 PNG). Screenshots were read
visually, iterated 4+ rounds; existence alone was never treated as pass.
Key shots: `{home,login,niveles,sesiones,es-clase-b11-s06-quiero-que}_{390x844,1440x900}_light_es.png`
in the after directory.
Manifest metrics: horizontal overflow 0/101; duplicate IDs only
`contenido` on app-alumnos/gestion (fixed in swm-theme.js after capture;
guard added); broken images only external YouTube thumbnails on
es-videos (sandbox tunnel, not local assets).

## Tests — PASS
- `node tools/audit-buttons.mjs` — PASS exit 0: 147 HTML, 2010 buttons,
  1016 links, 115 inline onclick, 487 images, 0 missing alt, 0 missing
  viewport, 0 duplicate-ID files.
- `node --test tests/d63-visual-pass2.test.mjs` — 7/7 PASS (new guards:
  Pass 1 layer replaced, no navy slabs, no gold CTAs, injection order,
  no scroll-to-bottom, pass2 cache last on reference routes).
- `node --test tests/d42… d44… d49… d58… d60-student d60-teacher` — 24/24
  PASS after updating stale `mobile1` cache assertions to `pass2`.
- Axe (wcag2a + wcag2aa, @axe-core via axe-core, 390px): 0 violations on
  /, /login/, /niveles/, /sesiones/, /es/clase/b11-s06-quiero-que/
  (3 initial color-contrast nodes fixed: subcard span, crumb,
  libro-cabecera h2). Touch targets: no visible interactive element
  under 44px height on the 5 reference pages at 390.
- Click verification (Playwright, rendered pages): homepage journey
  anchor lands at #metodo; theme menu opens on-screen and switches to
  dark without scroll jump; lesson step 02 sets #s2 without page jump;
  Libro·Repaso does NOT scroll to bottom (scrollY 0, page height 64686);
  login Continuar stays on /login/ with honest error, no accidental
  submit. No `href="#"` in reference pages; all form buttons typed.
- Scroll audit follow-up (child read-only audit + fixes, re-clicked):
  S06 router now accepts both `#sN` and teacher-follow `#/0N-nombre`,
  lands on that section, and unknown hashes no longer reset the student
  to Paso 1; Anterior/Siguiente sync hash + active section; niveles
  skip link resolves its replaced `<main>` fresh and focuses it;
  login/sesiones skip targets got `tabindex="-1"`. Verified by click:
  Siguiente → #s2/s2, Anterior → #s1/s1, #/03-video → s3, unknown hash
  keeps s3, niveles skip focus = contenido.
- `npx stylelint assets/swm-design-system.css` — clean.

## Tests — FAIL (honest, pre-existing / not authorized to fix here)
- Full suite `node --test tests/*.test.mjs`: 109 tests, 100 PASS,
  9 FAIL, 0 skipped. All 9 assert Preview `public/` sync state
  (D49B, D50 ×2, D52, D53 ×3, teacher-gate owner, S6/S8 content in
  public). Preview sync is NOT AUTHORIZED in this task; `public/`
  untouched, so these fail until an authorized sync. Not caused by
  Pass 2 visual changes.
- `node tools/check-site.mjs` — exit 0 with 13 hard errors / 6 warnings
  reported by the tool itself (13 broken internal links incl. missing
  `/assets/s07-foto-compartida.webp`, pending clip phrases ×36).
  Pre-existing content/media pendings; not invented or hidden.

## NOT RUN / NOT TESTED / BLOCKED
- Signed-in student/teacher interiors: NOT TESTED (no local auth;
  honest error/empty states screenshot-verified instead). Unblocker:
  owner login on phone / authorized Preview.
- Worker-generated lesson section routes (56): NOT TESTED visually
  (static harness 404s them by design).
- `tools/qa.mjs`, Playwright journey suite, html-validate, Lighthouse:
  NOT RUN in this pass.
- Console errors in local harness: API 503 by design, external tunnel
  failures (fonts/YouTube), 1 pre-existing insertBefore pageerror on
  some routes — distinguished from real defects, not claimed clean.

## Visual defects found and fixed during QA rounds
Entrar white-on-cream; theme/lang white boxes in dark; hero-card and S06
Meta navy slabs (specificity + injection order); sesiones gold retry/tag
pill; S06 desktop steps overlapped in boxed container; footer route
labels invisible, white social squares, FAQ gold boxes; dark hero
primary navy-on-black and invisible secondary; S06 dark active step
full-width stretch; login dark Google text; niveles dark muted text and
white Más box; expresiones header wrapping 3 rows; theme menu offscreen
mobile; brand `.on` dark box. Each re-screenshot and re-inspected.

## Status labels
IMPLEMENTED / TESTED / VISUALLY VERIFIED (local). Signed-in: NOT TESTED.
Preview-sync tests: BLOCKED by authorization boundary.
NOT OWNER VERIFIED / NOT ACCEPTED — only Mohamed marks those.
