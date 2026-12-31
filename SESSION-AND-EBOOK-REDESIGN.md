# Pass 3 — Session & Ebook Redesign (2026-12-30, local only)

## Session organization (Phase 2) — IMPLEMENTED + VISUALLY VERIFIED local
- Catalogue `/sesiones/`, `/sesiones/b1/b1-1/`: readable sequence cards
  (number, B1.1 · Sesión NN de 8, objective summary, one action), honest
  access state label, 1-col phone / 2-col ≥760px. No fake progress.
- Overview `/sesiones/b1/b1-1/0N/` (`assets/swm-pages.js`): breadcrumb
  Niveles › B1 › B1.1 › Sesión NN; objective («Al final de esta sesión:»
  + existing catalog summary, nothing invented); «Tu ruta de hoy · 7 pasos
  en 120 minutos» journey rows 01–07 with canonical minutes
  15/30/15/20/25/10/5 and the same purpose lines the Worker section pages
  already show (goalStrip, reused verbatim); access status; prev/next
  session sequence links; back to the 8 sessions.
- Worker overview (extracted sections) shares the composition via
  `.ls-flow` journey rows in the design system; no Worker template change.
- Lesson: one section at a time (de-stacked, D64); sticky step strip
  (number, name, minutes, ✓ for previous steps, current navy + gold mark,
  horizontal snap scroll); section opens at top with header visible;
  Anterior/Siguiente + «Ruta de la sesión» + Inicio/Mis sesiones/Repaso in
  the lesson nav; back/forward/refresh/direct hash verified by click test.
- Architecture supports A1/A2/B1/future: same journey/reading system,
  level cards próximamente honest, B2 unadvertised; lesson-specific
  layouts preserved (no forced identical content layout).

## Ebook / reading (Phase 3) — IMPLEMENTED + VISUALLY VERIFIED local
Owner file only: `assets/swm-design-system.css` Pass 3 block (no new CSS
system). Reading measure 44rem, learn column 56rem.
- Typography: Newsreader headings (section 29–40px), Archivo body
  16.5px/1.72, reading text 18px/1.85, paragraph spacing 1.05em.
- De-carded: flat white surfaces, hairlines, nested card-in-card removed;
  navy reading slab removed (gold rule + serif title instead).
- Highlights: vocab = gold wash, session grammar = gold underline
  (matches the book legend «Azul/Dorado» presentation contract in §04;
  §04 remains only full text block → questions → word bank at end).
- Examples/models: serif italic with gold-side rule. Speaking block:
  navy panel, white text (dark: inverted). Options full-width ≥52px.
  «Ver respuesta esperada» calm outline; answer = gold-side callout.
- Arabic: compact «بالعربي» pill ≥44px, scoped RTL content, IBM Plex
  Arabic sizing, never flips the Spanish page; reveals closed on load.
- Vocabulary: word serif 25px, definition/example hierarchy.
- Tables: block scroll-safe, 15.5px, no horizontal page overflow.
- Video: 16:9 frame; fragment replay preserved (verified present ×4 in
  S06 §03); minutes shown, not seconds.
- Repaso dock: compact one-line bar, body padding so it never covers the
  reading line; PDF/WhatsApp fundamentals preserved.
- Dark: true black, same composition; print: dock/step nav hidden, all
  sections shown page-per-section (whole book).
- Verified 360/390/430/768/1440, overflow 0/51 shots, touch ≥44px
  (0 small targets), axe 0 violations on 8 learning routes at 390.
