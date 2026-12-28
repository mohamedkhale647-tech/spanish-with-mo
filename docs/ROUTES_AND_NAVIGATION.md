# Routes and Navigation
- Login /login/; panel /panel -> teacher management; /app/profesor/, /app/alumnos/, /app/rendimiento/, /app/tareas/, /app/calendario/, /app/acceso/, /app/herramientas/, /sesiones/, /comunidad/.
- Clicking a section or level A1-B2 navigates or updates real state with a single render; no duplicate HTML, no old layer on top.
- Global search filters pages and students with direct links: typing "tareas" shows Tareas and Enter opens it; keyboard arrows/Escape; query escaped, never injected.
- Legacy routes redirect to replacements; one router, one copy of each screen.
