# Owner Handoff — Pass 4: Two Modes (2026-12-31, local only)

Mohamed: Pass 4 is implemented locally only. Nothing was committed,
pushed, merged, deployed, published or Preview-synced. Cloudflare,
Firebase, D1, DNS, auth, payments, secrets and student data were not
touched. Lesson content was not changed or invented. Pass 3 is NOT
treated as accepted — your verdict governed this pass.

## What you now have (two distinct products)
1. **En clase** — the live session: mode bar (En clase / Libro de
   estudio / Descargar PDF / Repaso), every step opens with its goal,
   what your teacher expects and the next action; Conversación shows
   the exact method (modelo 30 s → 3 frases → dos turnos de 2 min →
   corrección después → 3 frases + grabación 1 min) with working
   timers. Answers and Arabic stay behind their buttons.
2. **Libro de estudio** — a real book per session (all 8 B1.1):
   cover, índice, cómo usarlo, 7 chapters in class order, grammar,
   examples, reading with highlights, word bank as glossary, Arabic
   «بالعربي · افهمها بسرعة» boxes, conversation models, exercises
   without answers, repaso final. Readable on the phone, downloadable
   as a real A4 PDF (41–62 pages) and printable with page numbers.
The session overview now asks the student to choose: En clase or
Libro de estudio. Both come from the same lesson source, so they
never diverge; the book is regenerated, never hand-copied.

## Evidence
Screenshots + contact sheets + PDF renders:
~/workspace/your_files/swm-pass4-two-modes/ (33 PNG, contact-live,
contact-book, contact-pdf, manifest, book-audit).
Docs: SWM-TWO-MODE-LEARNING-ARCHITECTURE.md, SWM-LIVE-SESSION-UX-SPEC.md,
SWM-STUDY-BOOK-DESIGN-SPEC.md, SWM-PRINT-AND-PDF-SPEC.md,
SWM-FOLLOW-UP-LEARNING-FLOW.md, SWM-TWO-MODE-IMPLEMENTATION-REPORT.md,
SWM-TWO-MODE-VISUAL-QA.md.
Tests: full suite 113/122 (9 failures = old Preview-sync ones, sync
not authorized); new D65 guards 6/6; axe 0 violations on overview,
live and book; click journey pass; book leakage audit: none in 8/8.

## Needs your decision / review
1. Open the contact sheets and one full book PDF (S06) and say by
   name what you accept or dislike. Status stays IMPLEMENTED /
   TESTED / VISUALLY VERIFIED (local) until you mark OWNER VERIFIED /
   ACCEPTED.
2. Book length: complete material = 41–62 A4 pages per session.
   Want also a short capsule edition, or is the full book right?
3. Answers: Pass 4 book has NO answer keys (your newest brief).
   AGENTS §17 said answers separated at the end — confirm which wins.
4. Legacy «Libro · Repaso» pill + Repaso-PDF dock still sit beside
   the new mode bar in En clase. Remove them, or keep both?
5. A1/A2 are still «Próximamente»: no book until those lessons exist.
6. Comments-file content points (words, questions, recording) still
   not done — content/audio, your/source decision.

## Next step (only with your explicit approval)
Authorize a Preview sync/deploy of a named commit so you can open
En clase + Libro on your phone; production remains a separate
explicit approval per release (book routes are already B1.1-gated
in the worker candidate).


## D66 update — mobile + teacher refinement (2026-12-31, local only)
Full report: SWM-MOBILE-TEACHER-REVIEW-REPORT.md. Evidence:
~/workspace/your_files/swm-mobile-teacher-review/ (before/after +
contact sheets). Fixed locally: homepage menu/header overlap, axe
contrast (home 8 + S01 17 → 0), Repaso dock no longer floats over the
lesson (in-flow at lesson end; WhatsApp/Repaso PDF still there),
legacy «Libro · Repaso» pill removed beside the mode bar, book header
152→112px, bottom nav no longer covers CTAs, student boot error in
4.5s, teacher guard with logo + destination + home, teacher home
summary-first on phones, «En esta página» search de-carded.
Teacher interiors remain BLOCKED locally (needs your signed-in
teacher session + /api/me); nothing authenticated is claimed tested.
Status: IMPLEMENTED + TESTED + VISUALLY VERIFIED locally;
NOT OWNER VERIFIED / NOT ACCEPTED. Decisions still yours: book
length/capsule, answer keys, homepage length, book nav scroll,
Preview authorization for a named commit to measure on your phone.

## D67 update — fixes + isolated Preview for phone measurement (2026-12-31)
Full report: SWM-D67-FIXES-AND-PREVIEW-REPORT.md. Part 1 local
fixes done/verified locally (unified header, book 5 actions, live
bar 64px, dark axe 0, homepage density only, no sections removed).
Part 2: Preview sync drift 207→0, public/ regenerated (never
hand-edited), synthetic isolation kept (ASSETS-only, stubs, banner,
Access unchanged), teacher screens measurable with «de prueba»
data only — real login/students/persistence NOT measurable in
Preview. Libro HTML works behind Access; libro.pdf binaries
cannot upload via the UTF-8-only connector, so that route opens
the print-ready book in Preview (declared, not faked).
Entry: https://spanish-with-mo-preview.mohamedkhale647.workers.dev/
→ your email → PIN from email → student routes then teacher
routes (exact order in the D67 report). Entry UNCONFIRMED until
you get in; status NOT OWNER VERIFIED / NOT ACCEPTED. Production
untouched; no merge to main.
