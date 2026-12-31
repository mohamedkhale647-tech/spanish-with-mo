# Pass 3 — Core Learning Experience Implementation Report (2026-12-30, local only)

Working directory `~/workspace/swm-mobile-redesign`, branch
`feature/mobile-redesign-local`, HEAD `0eb5cda`. Pass 1+2 uncommitted work
preserved. Authorized and done: local implementation, local tests, browser
rendering, screenshots, local documentation. NOT done (not authorized):
commit, push, merge, deploy, publish, Preview sync, Cloudflare/Firebase/
D1/DNS/auth/payment/secrets/student-data changes, curriculum/grades/
progress/business-rule changes, synthetic accounts, fake data. `public/`
untouched. No lesson content/Arabic/clips/levels invented. No new CSS
system, no new dependency, no generated images. SWM_KEY/off() untouched.
Teacher guidance not added to any student screen.

## Root causes found rendered (not from summaries)
1. `assets/swm-theme.css` libro rule forced lesson sections s2–s7
   `display:block`: S06 was one 78,874px stacked page; Anterior/Siguiente
   and the section router fought the IntersectionObserver.
2. Direct section links landed mid-page (native fragment jump +
   scrollIntoView), header scrolled away.
3. Student shells rendered blank forever if the auth module import failed.
4. Session overview had no journey/breadcrumb/sequence; reading was
   nested cards + navy slabs; Arabic pill sat in a big empty box; repaso
   dock covered the reading line; lesson next was a gold competing CTA.

## What changed (Pass 3 files)
- `assets/swm-theme.css` — stacking rule replaced at source with
  one-section-at-a-time (print still whole book).
- `assets/swm-design-system.css` — Pass 3 learning composition block
  (session journey, ebook reading 44rem/18px/1.85, de-carded blocks,
  Arabic pill scoped RTL, speaking panel, Anterior/Siguiente pair,
  compact dock, student/teacher home hierarchy, Worker ls-flow rows,
  dark true-black, print). Pass 2 block preserved.
- `assets/swm-pages.js` — overview breadcrumb + objective + 7-step
  journey (canonical minutes, existing goalStrip purpose lines) +
  prev/next sequence.
- `assets/swm-session-shell.js` — section hash/Anterior/Siguiente land
  at top + focus heading; «Ruta de la sesión» return link.
- `assets/swm-session-shell.css` — gold next CTA → navy at source
  (light + dark); flat lesson nav.
- `es/clase/b11-s06-quiero-que/index.html` — hash landing at top
  (navigation only; content/fixed texts untouched).
- 20 student shell HTML — static boot + honest error/retry state.
- Cache-bust `20261230-pass3` in 153 files (HTML + workers string only).
- Tests: `tests/d64-learning-experience.test.mjs` new 7 guards;
  d60/d63 cache assertions updated pass2→pass3 (same-batch, not weakened).
- Registers: DEFECT-REGISTER D64, LESSONS-LEARNED (PROVISIONAL),
  REGRESSION-TEST-MATRIX, CHANGE-LEDGER.
- Deliverables: the 8 Pass 3 docs in repo root.
Working tree: 181 status entries (165 tracked modified incl. Pass 1+2,
rest untracked docs/test/logo). Exact list = `git status --short`.

## Tests
- Full suite `node --test tests/*.test.mjs`: 116 tests, 107 PASS,
  9 FAIL, 0 skipped. All 9 are the same pre-existing Preview `public/`
  sync assertions (D49B, D50×2, D52, D53×3, teacher-gate owner, D56
  public content). Preview sync NOT AUTHORIZED; `public/` untouched.
- `node tools/audit-buttons.mjs`: PASS exit 0 — 147 HTML, 2030 buttons,
  1056 links, 487 images, 0 missing alt/viewport, 0 duplicate-ID files.
- `node tools/check-site.mjs`: same pre-existing 13 hard errors /
  6 warnings (broken internal links incl. s07 foto, pending clip
  phrases ×36). Not invented or hidden.
- Axe wcag2a/aa 390px: 0 violations, 8 learning routes.
- Click journey: all PASS (see LEARNING-EXPERIENCE-VISUAL-QA.md).
- Stylelint design system: clean.
- NOT RUN: Lighthouse, Playwright journey suite, html-validate, 320px,
  keyboard-only walkthrough, signed-in interiors, Worker section routes
  visually, real device.

## Status
IMPLEMENTED + TESTED + VISUALLY VERIFIED locally (unauthenticated/
rendered surfaces). Signed-in: NOT TESTED. Preview-sync tests: BLOCKED
by authorization boundary. NOT OWNER VERIFIED / NOT ACCEPTED —
REQUIRES OWNER REVIEW on his phone.
