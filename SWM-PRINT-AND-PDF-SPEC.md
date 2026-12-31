# SWM Pass 4 — Print & PDF Spec

## Deliverable
Real downloadable A4 PDF per B1.1 session at
`sesiones/b1/b1-1/0N/libro/libro.pdf`, linked as «Descargar PDF» from
overview, En clase mode bar, book top bar and Worker tools/overview.
Generated locally by `tools/build-study-book.mjs --pdf` (Chromium
print-to-PDF from the same book HTML — one source, never diverges).
Replaces the D49B crude text-dump material PDF in all student entry
points (`assets/swm-session-material.js` remains in tree, unlinked
from workers; deleting it needs owner approval).

## Print system (`assets/swm-book.css` @media print + @page)
- @page A4, margins 19mm/17mm/21mm; running header (Spanish with Mo ·
  B1.1 · Sesión N · title | Libro de estudio) and footer
  (© 2026 Spanish with Mo | Página X de Y) via Chromium header/footer
  templates in the generator.
- Cover = page 1, índice and cómo-usar own pages, each chapter starts
  on a new page, repaso final own page. Orphans/widows 3, headings
  keep-with-next, figures/tables/Arabic boxes avoid break-inside.
- No website navigation, buttons, session controls, floating elements
  or page backgrounds in print. Highlights/Arabic/table headers print
  with exact colours. Reading text justified with hyphens in print.
- Typography, tables, examples, Spanish accents and Arabic RTL are
  preserved (verified in rendered PDF pages, not assumed).

## Measured output (local, 2026-12-31)
S01 56pp/1.5MB · S02 54pp/1.7MB · S03 63pp/2.1MB · S04 53pp/1.7MB ·
S05 54pp/844KB · S06 46pp/616KB · S07 42pp/900KB · S08 52pp/1.1MB.
Long because the complete session material is preserved (no content
reduction): ~4.8–9.0k words + 35–107 Arabic boxes + exercises per
session. A shorter capsule edition is an owner decision, not silently
abridged here. Browser «Imprimir» uses the same print CSS (page
numbers then depend on the student's browser print settings).
