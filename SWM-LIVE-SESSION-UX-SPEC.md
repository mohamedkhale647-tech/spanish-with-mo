# SWM Pass 4 — Live Session UX Spec (En clase)

Purpose: the interactive, teacher-led 120-minute session. Not a textbook.

## Structure (preserved + Pass 4 additions)
- 7 independent steps, canonical minutes 15/30/15/20/25/10/5 = 120:
  01 Escucha · 02 Gramática · 03 Vídeo · 04 Vocabulario y lectura ·
  05 Conversación · 06 Práctica · 07 Cierre. One section at a time,
  own URL/state, step strip with current marked, Anterior/Siguiente,
  «Ruta de la sesión», back/forward/refresh/direct hash (Pass 3, kept).
- **Mode bar (new):** Sesión N · B1.1 | En clase (aria-current) |
  Libro de estudio | Descargar PDF | Repaso. ≥48px targets, wraps on
  360px, true-black in dark, hidden in print.
- **Current-activity focus (new)** at the top of every step:
  «En clase · Paso 0N de 07 · M min», stage title, «Tu meta:» (same
  purpose lines as overview/Worker goalStrip, reused verbatim),
  «Tu profesor espera:» (the speaking/participation expectation for
  that stage), «Siguiente: …» next action. Navy session palette
  #0E3A6E, gold accent only.
- **Conversación method (new, exact):** preguntar · escuchar y resumir ·
  responder — 1 modelo 30 s, 2 escribe tus 3 frases antes de hablar,
  3 dos turnos de 2 min (quien escucha: 2 preguntas + resumen),
  4 corrección después del turno, nunca dentro (3 errores, sin
  nombres), 5 salida: 3 frases corregidas + grabación de 1 minuto.
  Working turn timers 30 s / 2 min / 1 min ride the existing timer
  layer (`data-cuenta`), verified counting in the click journey.
- Preserved fundamentals: Zoom entry (existing gated flow), Presentar,
  Panel, «بالعربي» (Arabic only behind the button), «Ver respuesta
  esperada» closed on load (verified 0 open), Vídeo «↺ Repetir el
  fragmento» + minutes not seconds, §04 only texto/preguntas/banco,
  Repaso PDF + WhatsApp dock, teacher guidance never on student screen.
- Overview entry: two-mode chooser before the journey; active students
  are no longer auto-redirected — they choose En clase or Libro.

## Verified locally
Screenshots 360/390/430/desktop (S06 escucha/gramática/conversación,
S01, S04 vídeo), overflow 0, small targets 0 in live mode, page errors
0, axe wcag2a/aa 0 violations on S06 escucha after fixing the
pre-existing «Meta de hoy» contrast (4.02 → dark gold). Click journey:
overview → En clase → mode bar current → 7 focus strips → método 5
ítems → timer 30 s counting (0:29) → answers closed → Libro.
NOT TESTED: signed-in student/teacher interiors, real Zoom window,
Worker section routes visually, real device. NOT OWNER VERIFIED.
