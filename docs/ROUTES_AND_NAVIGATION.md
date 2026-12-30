# Routes and Navigation
- Login /login/; panel /panel -> teacher management; /app/profesor/, /app/alumnos/, /app/rendimiento/, /app/tareas/, /app/calendario/, /app/acceso/, /app/herramientas/, /sesiones/, /comunidad/.
- Clicking a section or level A1-B2 navigates or updates real state with a single render; no duplicate HTML, no old layer on top.
- Global search filters pages and students with direct links: typing "tareas" shows Tareas and Enter opens it; keyboard arrows/Escape; query escaped, never injected.
- Legacy routes redirect to replacements; one router, one copy of each screen.

## Phase 0 routes (2026-12-30)
- Lessons: overview `/sesiones/b1/b1-1/0N/` + seven independent section
  routes `01-escucha/`…`07-cierre/`, each own URL/state/heading/active
  nav/Anterior/Siguiente/return-to-overview, only its own content;
  hash-only switching or display:none hiding is not a page.
- Teacher shell (`app/teacher-shell.js`) and student shell are separate
  workflows with role-aware nav; leaving a page/closing Zoom does not end
  the canonical session. Legacy routes redirect once to the replacement;
  no duplicate screen copies. Verify by clicking real routes at 390px.
