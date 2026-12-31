# SWM Pass 4 — Two-Mode Learning Architecture (2026-12-31, local only)

Branch `feature/mobile-redesign-local`, HEAD `0eb5cda`. Pass 1+2+3 preserved.
Nothing committed/pushed/merged/deployed/published/Preview-synced.
Status: IMPLEMENTED + TESTED + VISUALLY VERIFIED locally.
NOT OWNER VERIFIED / NOT ACCEPTED. Pass 3 VISUALLY VERIFIED is superseded
by the owner's verdict: it was not a professional study experience.

## The two products
| | A · En clase (Live Session Mode) | B · Libro de estudio (Study Book Mode) |
|---|---|---|
| When | During the 120-min Zoom class, teacher-led | After class, independent study |
| Route | `/es/clase/b11-s0N-…/` + Worker section routes `/sesiones/b1/b1-1/0N/01-escucha/…07-cierre/` | `/sesiones/b1/b1-1/0N/libro/` + `libro.pdf` |
| Shape | Interactive: step strip, current-activity focus, speaking prompts, timers, hidden answers behind «Ver respuesta esperada», Arabic behind «بالعربي», Anterior/Siguiente | Typeset book: cover, índice, cómo usar, 7 chapters, repaso final. Continuous reading, no session controls, no floating dock |
| Answers | Hidden until the student tries | Absent (no answer keys); check afterwards in En clase |
| Arabic | Behind «بالعربي» button only | Visible «بالعربي · افهمها بسرعة» boxes, scoped RTL (AGENTS §17 e-book standard) |
| Print | Not the print surface | A4 PDF + browser print, headers/footers/page numbers |

Entry: session overview `/sesiones/b1/b1-1/0N/` now opens with the two
modes side by side (no auto-redirect into the lesson) + PDF download +
Repaso link, then the 7-step journey. Inside En clase a mode bar keeps
En clase (current) / Libro de estudio / Descargar PDF / Repaso one tap
away; inside the book the top bar mirrors it with Libro current.

## Single source of truth (no duplicated content)
Canonical student lesson `es/clase/<slug>/index.html` → extractor
`tools/build-study-book.mjs` (headless Chromium, dev-only) renders it,
extracts sections s1–s7, strips answers/teacher material/controls/
players/timers/board links, typesets the rest with `assets/swm-book.css`
and writes `sesiones/b1/b1-1/0N/libro/index.html` + `libro.pdf`
(Chromium print-to-PDF). Regenerate, never hand-edit generated books:
`node tools/build-study-book.mjs --pdf [1..8]`, `--check` audits only.
Live mode is presentation/navigation only (`assets/swm-session-shell.js`
Pass 4 block): no lesson content, answers or Arabic added or changed;
`SWM_KEY`/`off()` untouched.

## Curriculum coverage (inspected, honest)
- B1.1 S01, S04, S06, S08 inspected in depth; extractor generalises:
  **all 8 B1.1 sessions have working En clase + Libro + PDF locally.**
- A1/A2 lessons are «Próximamente» stubs (verified
  `sesiones/a1/a1-1/01/`, `sesiones/a2/a2-1/01/`): no book is generated
  for content that does not exist. The architecture is level-agnostic:
  when A1/A2 lessons are authored to the same 7-section contract, the
  same extractor + book CSS produce their books.
- Shared components: cover/TOC/chapter head/goal, Arabic box, example,
  question, options, reading passage, glossary entry, grammar table,
  credited figure, reto, review checklist. Lesson-specific layouts are
  preserved from source (usos, diálogo, tarjetas, evaluación) — no
  forced identical template.
- Known pendings stay pending, not papered over: S06 clips 5–8 and
  word bank 24 documented (48 needs book source), exact clip
  minutes/literal phrases, S07 reading/audio, S08 bank copied from S07
  and 0 photos (text-card default-deny), S03/S04 content defects.

## Security parity
Book + PDF carry the same B1.1 gate as the lesson: `protectedKind` in
`src/worker.js` classifies `/sesiones/b1/b1-1/0N/libro/` and
`…/libro/libro.pdf` as `b11` (candidate code only, not deployed).
Preview worker links the same routes; Preview sync was NOT done.
Until a named production/Preview release ships this, the book routes
exist locally only — a visual lock is not security.

## Conflict named
AGENTS §17 (2026-12-26 e-book standard) says answers at the end,
separated. The Pass 4 owner brief (newer) says NO answer keys for
students in the book. Pass 4 follows the newer brief; Mohamed decides
if a separated key section should return.
