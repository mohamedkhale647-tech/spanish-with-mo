# SWM Pass 4 — Study Book Design Spec (Libro de estudio)

A typeset educational book, not restyled website sections. Owner layer:
`assets/swm-book.css` reusing canonical tokens (session navy #0E3A6E,
cream #F8F6EF, gold #C9A227 / dark #8A6A1F, text #33404F; chrome
#0F2744). No new CSS system, no new dependency, original logo only,
no generated images/faces; real credited photos only
(«Foto: Autor · Pexels», max 2 per chapter, resized for print;
uncredited figures are dropped, never shown without author).

## Book anatomy (every B1.1 session)
1. Cover: logo, «Spanish with Mo · El Cervantino», Nivel B1.1 ·
   Sesión N de 8, serif title, one-line outcome, «Libro de estudio»
   badge, how the book relates to the live class (no answers here).
2. Índice: 7 chapters with purpose line + class minutes, anchor links.
3. Cómo usar este libro: same-day / next-day / before-next-session
   retrieval routine tied to the teaching methodology.
4. Chapters 01–07 in class order: kicker (Capítulo 0N · En clase:
   M minutos), serif chapter title, italic «Tu meta», then the
   extracted study material.
5. Repaso y recuperación: no-look checklist, exit (3 frases corregidas
   + grabación 1 min + reto), links Repaso / Mis tareas / En clase /
   next session (or Mi progreso after S08).
6. Colophon: «© 2026 Spanish with Mo» + session identity.

## Typography & reading (mobile-first 360/390/430)
- Sheet: one continuous column, max 46rem, paper #FFFDF7 on warm
  ground; desktop gets a book sheet with shadow, phone full-bleed.
- Body Archivo 17.5px/1.78; headings Newsreader; reading passage
  Newsreader 20.5px/1.88 with vocab (blue wash) + grammar (gold
  underline) highlights preserved from source.
- Examples/models: serif italic, gold side rule — visually distinct
  from explanations. Questions: navy semibold. Options: plain A/B/C
  lines (feedback stripped). Grammar tables: navy header, hairline
  rows, scroll-safe wrapper with keyboard focus.
- Vocabulary: glossary entries with hairlines (word serif 23px,
  pronunciation, meaning, example), 1 column phone / 2 columns ≥680px
  and print. Not cards.
- Arabic: «بالعربي · افهمها بسرعة» boxes, IBM Plex Sans Arabic
  17.5px/1.95, scoped RTL, never flips the Spanish page.
- Screen chrome: one sticky top bar (brand, LIBRO DE ESTUDIO, En
  clase / Libro current / Descargar PDF / Imprimir / Repaso). No
  floating controls over text. Dark screen: true black sheet.
- §04 rule preserved: full book text block → questions → word bank.

## What is stripped (audited, see implementation report)
Hidden answers/keys (details.resp, respuesta-esperada, pv-respuesta,
retro, data-ok/data-opcion), teacher material, buttons, timers,
players, board links, metrics, live focus/mode chrome. Arabic support
is kept (it is review material, D60 lesson). Video chapters keep real
title/channel/brief/questions + printed clip reference link; replay
controls stay in En clase only.
