# SWM Pass 4 — Implementation Report (2026-12-31, local only)

Branch `feature/mobile-redesign-local`, HEAD `0eb5cda`, baseline 182
git-status entries (Pass 1+2+3) preserved; Pass 4 delta below.
Authorized and done: local inspection/implementation/refactoring,
reading+print design, local PDF generation/verification, tests,
screenshots, documentation. NOT done (not authorized): commit, push,
merge, deploy, publish, Preview sync, production, Cloudflare/Firebase/
D1/DNS, auth, payments, secrets, real student data, curriculum or
business-rule changes. No new dependency (Playwright/Chromium and
pdftoppm already present, dev-only). No content/Arabic/clips invented.
SWM_KEY/off() untouched; teacher guidance added nowhere student-facing.

## Root cause addressed
One surface was asked to be both classroom and book, and the only
download was the D49B text dump (no Arabic, tables, photos or typeset
hierarchy). Pass 4 separates the products while keeping one source:
interactive En clase for the live session; generated typeset Libro de
estudio + A4 PDF for after class.

## Changed / added (Pass 4 delta)
New: `assets/swm-book.css`; `tools/build-study-book.mjs`;
`tools/pass4-qa.mjs`; `tests/d65-two-modes.test.mjs`;
`sesiones/b1/b1-1/0{1..8}/libro/{index.html,libro.pdf}` (generated);
8 Pass 4 docs in repo root.
Edited inside already-dirty Pass 1–3 files: `assets/swm-session-shell.js`
(mode bar + focus strips + conversation method/timers),
`assets/swm-session-shell.css`, `assets/swm-pages.js` (two-mode entry,
no auto-redirect), `assets/swm-design-system.css` (mode entry styles +
meta contrast fix), `src/worker.js` + `preview/worker.js` (libro links,
book PDF replaces material dump; src gate for libro/libro.pdf),
8 lesson HTML + 8 overview HTML (cache-bust pass4 only),
tests d49-closure/d49-design-system/d49b/d60/d63/d64 (same-batch
contract updates: new labels/cache/book-page counts, not weakened),
registers (DEFECT D65, LESSONS, MATRIX, LEDGER).

## Book audit (extractor, all 8 sessions)
Words/Arabic blocks/photos credited/leaks: S01 8676/93/12/none ·
S02 8397/85/12/none · S03 8351/89/12/none · S04 6301/94/12/none ·
S05 5949/93/12/none · S06 7030/35/8/none · S07 4786/89/8/none ·
S08 6038/107/0/none. Leak patterns: answer labels, teacher material,
data-ok/data-opcion, replay control, board link, buttons, players,
retro, resp blocks. Evidence: your_files/swm-pass4-two-modes/book-audit.json.
PDFs (pdfinfo, after pre-delivery fix regeneration): S01 53pp/1,550,164B,
S02 53/1,752,098, S03 62/2,121,523, S04 53/1,720,595, S05 52/854,906,
S06 44/648,469, S07 41/918,804, S08 50/1,045,289, all A4 %PDF,
headers/footers/page numbers verified in renders.
Pre-delivery fix batch: extractor now inserts a real space between
adjacent inline labels the live page separates only by flex gap
(«CIENCIA»+«Vida real» ×24 S06, «0/16»+«Tu habla» S01–S03, banco de
frases spans S06) and the audit fails on fused labels; book CSS styles
pv-chips/stat pairs; live mode bar anchors under the step strip in all
8 sessions (was below the hero, top 962–2394px at 390px except S06;
now top 163px, S06 266px); cache pass4b on shell/book assets; d65
guards both defects. All 8 books+PDFs regenerated, leakage none.

## Tests
- `node --test tests/d65-two-modes.test.mjs`: 6/6 PASS.
- Full `node --test tests/*.test.mjs`: 122 tests, 113 PASS, 9 FAIL,
  0 skipped. All 9 are the pre-existing Preview `public/` sync
  assertions (same 9 as Pass 3); Preview sync NOT AUTHORIZED.
- `node tools/audit-buttons.mjs`: PASS exit 0 — 155 HTML, 2038 buttons,
  1292 links, 579 images, 0 missing alt/viewport, 0 duplicate-ID files.
- `node tools/check-site.mjs`: same pre-existing 13 hard errors /
  6 warnings (broken internal links, pending clip phrases ×36).
- Axe wcag2a/aa 390px: overview 0, live S06 0 (after contrast fix),
  book S06 0, book S01 0. Click journey all PASS (see Visual QA).
- NOT RUN: Lighthouse, Playwright journey suite, html-validate,
  signed-in interiors, Worker routes visually, real device, 320px.

## Gaps / unimplemented (honest)
- A1/A2: «Próximamente» stubs only; no book until lessons exist.
- Book length 41–62pp/session (complete material preserved); a short
  capsule edition needs Mohamed's decision.
- Live lesson still shows legacy «Libro · Repaso» pill + Repaso-PDF/
  WhatsApp dock beside the new mode bar (fundamentals preserved;
  dedup is an owner-visible decision, not silently removed).
- Video chapters in the book keep some live phrasing («abre las
  opciones») from source; rewriting is content work for Mohamed.
- S08 book has 0 photos (source text-card default-deny); S06 Arabic
  boxes 35 vs ~90 elsewhere (source difference, preserved).
- Progress meaning, speaking-task evidence, resume key
  `swm_b11_s06_dashboard_v1`: still owner-policy decisions (Pass 3).
- Book routes reach students only after a named Preview/production
  release ships the gate + generated files; nothing is live.
Status: IMPLEMENTED + TESTED + VISUALLY VERIFIED locally.
NOT OWNER VERIFIED / NOT ACCEPTED.
