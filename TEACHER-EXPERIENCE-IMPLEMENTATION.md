# Pass 3 — Teacher Experience Implementation (2026-12-30, local only)

## What exists (code-inspected)
`/app/profesor/` home (Resumen de la escuela, KPIs with «—» on null,
Por corregir queue, últimas entregas, attention list) + alumnos/
calendario/tareas/rendimiento/acceso/herramientas/bi, single shell owner
`app/teacher-shell.js` + `app/teacher-shell.css`, identity from /api/me
(D61), one header search (D50), FIFO review queue with deep links (D50).
Student management/progress, calendar, session management, private
materials and resources routes exist in code.

## Pass 3 changes (presentation only)
- Shared shell hierarchy from the design system Pass 3 block: content
  measure, serif page titles, KPI grid 2/4-col, flat cards, honest
  empty/error states, gate card composition (verified rendered
  unauthenticated: «Este panel es solo para el profesor» + retry, never
  false zero, never blank).
- No business rules, permissions, student data or backend changed.
  Assistant group isolation, owner password/Google rules untouched.

## Gaps / NOT TESTED
Signed-in teacher interior NOT TESTED locally (no auth): pending-item
context, feedback persistence + learner visibility, queue update after
review, student record evidence summary — all PARTIAL in code, pending
owner walkthrough on phone/Preview. AI-draft vs sent feedback labelling
must be verified signed-in. Upcoming-session block on teacher home vs
calendario-only: REQUIRES OWNER REVIEW. Private teacher materials stay
out of student screens (verified absent from S06 student source).
