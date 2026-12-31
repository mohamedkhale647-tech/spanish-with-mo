# SWM Pass 4 — Visual QA (2026-12-31, local only)

Evidence: `~/workspace/your_files/swm-pass4-two-modes/` — 33 PNG +
contact-live.png + contact-book.png + contact-pdf.png + pdf-renders/
+ manifest.json + book-audit.json. Screenshots were opened and
inspected in rounds; defects found were fixed and re-shot (photo size,
Ziteboard residue, glued heading numbers, PASO eyebrow duplication,
uncredited «Foto: Pexels» figures, live focus strip leaking into the
book, table keyboard focus, meta contrast). Existence alone ≠ pass.

## Captured & inspected
- Overview mode entry S06: 360/390/430/1440.
- Live: S06 escucha 360/390/430/1440, S06 gramática + conversación
  390/1440, S01 escucha 390/1440, S04 vídeo 390/1440.
- Book: S06 portada 360/390/430/1440, S06 gramática/lectura/repaso
  390/1440, S01 gramática 390/1440, S04 conversación 390/1440,
  S08 portada 390/1440.
- PDF renders: S01/S04/S06/S08 covers+índice, S01 vídeo page, S06
  mid-book pages (pdftoppm), pagination/headers/footers/page numbers.
Different layouts per mode: live = navy interactive focus + controls;
book = cream typeset sheet, serif chapters, no controls.

## Metrics (manifest.json)
Horizontal overflow 0 on all 33 captures; page errors 0; live small
touch targets (<44px) 0; book small targets are in-text links only
(TOC/video references), chrome targets ≥44px. Body ≥16px both modes.
Axe wcag2a/aa 390px: overview/live-S06/book-S06/book-S01 = 0 violations.
Click journey (390px): overview 2 modes → En clase (mode bar current,
7 focus strips) → conversación método 5 ítems → timer 30 s counting
0:29 → answers closed 0 open → Libro (7 chapters, 1 answer-label
mention = how-to-use note) → PDF 200 application/pdf 648,469 bytes.

## NOT RUN / NOT TESTED
Signed-in student/teacher interiors (no local auth), Worker-generated
section/overview routes visually, real Android device, Lighthouse,
Playwright journey suite, html-validate, 320px, keyboard-only full
walkthrough (focus styles + table region implemented, not walked).
Pre-delivery fix batch (same day, re-shot + contact sheets rebuilt):
book fused labels («CIENCIAVida real» ×24 in S06, «0/16Tu habla» in
S01–S03) fixed in extractor + book CSS, all 8 books/PDFs regenerated,
leakage+fused-label audit none in 8/8; live mode bar was buried below
the hero in S01–S05/S07/S08 (top 962–2394px at 390px, only S06 above
the fold) and now anchors under the step strip in all 8 (top 163px,
S06 266px), Presentar/Panel/بالعربي unchanged. Overflow 0, page
errors 0, axe 0 and click journey re-run PASS after the fix.
Status: VISUALLY VERIFIED locally for the surfaces above.
NOT OWNER VERIFIED / NOT ACCEPTED — Mohamed's phone is the verdict.
