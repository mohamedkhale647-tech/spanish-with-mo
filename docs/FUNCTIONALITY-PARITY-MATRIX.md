# Functionality Parity Matrix — Spanish with Mo (D43, 2026-12-30)

Canonical parity index. Every existing function keeps a destination; nothing
is deleted before mapped + replaced + tested + migrated + rollback possible.
Counts at D43 inventory: 146 HTML, 35 JS, 17 CSS (excl. public/node_modules),
2012 buttons, 953 links, 4 forms in static HTML (audit-buttons is authority).

| Function | Existing location | Data source | Roles | New destination | Migration | Regression |
|---|---|---|---|---|---|---|
| Public home/levels/method/FAQ/contact | index.html, niveles/, metodo/, preguntas/, contacto/ | static + D35 honest availability | visitor | same routes, footer/theme D42 | in progress D42 | d42 test, check-site |
| Mobile nav + drawer | student.js + swm-pages.js copies | static | student | **swm-student-nav.js MOBILE_NAV/initDrawer (D44)** | migrated D44 | tests/d44-mobile-nav-drawer |
| Student nav 14 destinations | app/student.js + assets/swm-pages.js | static NAV | student/staff preview | **assets/swm-student-nav.js single owner (D43)** | migrated D43 | tests/d43-architecture-parity |
| Student panel/courses/calendar/tasks/progress/review/notifications/profile | app/student.js shells | D1 APIs + Firestore legacy read | active B1.1/pending | same shells, canonical nav | parity kept | qa d36-d38, audit-buttons |
| Lessons B1.1 overview + 7 sections | es/clase/* + Worker extraction | static source, D1 gate | active B1.1/staff | /sesiones/b1/b1-1/0N/[section] | done D27/D29 | qa, check-site |
| Teacher panel/alumnos/rendimiento/tareas/calendario/acceso/herramientas | app/*/index.html + teacher-shell.js | D1 canonical, Firestore legacy labelled | owner/teacher/assistant scoped | same, Sesiones y calendario workspace D39 | parity kept | qa d38/d39 |
| Sessions scheduling | calendario/herramientas/alumnos writers | D1 class_sessions canonical | staff, assistant own groups | one workflow; herramientas legacy decision pending | partial | d40 preview, d43 |
| Attendance | alumnos D1 exact session_id; herramientas Firestore legacy | D1 canonical / legacy | staff scoped | alumnos Pasar lista; legacy cutover = Mohamed | partial, decision | d43 assistant session guard |
| Assignments/submissions/feedback | tareas + alumnos + rendimiento | D1 + legacy read merge | staff scoped/student own | same | parity kept | d41 security |
| Payments status | alumnos ficha, /api/my-payments | D1 allowlist | owner/student own, never assistant | same, no policy invented | parity kept | qa d38 |
| Zoom settings/entry | acceso + my-sessions + start | D1 settings zoom.us | owner edits, student entry | same, Zoom kept (D39 decision) | parity kept | d43 zoom validation |
| Placement test | es/test-nivel.html + swm-placement.js | static/local + teacher view | visitor/staff | same | parity kept | qa |
| Notifications | student bell + calendario avisos | D1 notifications | role scoped | same | parity kept | qa d38 |
| Theme/lang/RTL | assets/swm-theme.js (D42 dropdown) | localStorage preference only | all | single theme system D42 | in progress D42 | d42 test |
| Auth/roles/RBAC | Firebase login + Worker/D1 gate | Firebase identity, D1 authority | owner/teacher/assistant/student/pending | same, server-side canGroup | parity kept | d41 7/7 |
| Attendance | alumnos batch + student asistencia | D1 canonical, Firestore legacy read-only | teacher/assistant own group, student own | same, atomic, no invented today | parity kept D46 | d46 6/6 |
| B1.1 session catalog | student/pages/calendario/herramientas/store/activity copies | static published catalog | student/staff/activity | **assets/swm-session-catalog.js single frozen owner (D51)** | migrated D51 | tests/d51-session-catalog |
| Authenticated API + role gate | student + 7 teacher pages copied transport/me | Firebase identity, D1 authority | student/owner/teacher/assistant scoped | **assets/swm-api-client.js SWM_API single owner (D55)** | migrated D55 | tests/d55-api-vinculacion |
| Preview synthetic | preview/worker.js ASSETS-only | synthetic de prueba, writes 403 | Mohamed PIN | same, never production evidence | parity kept | d40 5 sessions |

## Architecture (target, fitting existing stack — no fashion framework)
- Frontend: vanilla HTML/CSS/JS modules, role shells (student/teacher/lesson/
  public), shared nav data module, shared contract CSS, native dialog/dropdown.
- Backend: Cloudflare Worker API, centralized auth/RBAC helpers (canGroup),
  consistent JSON errors, D1 canonical, Firebase login only.
- Data: D1 source of truth; Firestore legacy read-only labelled; localStorage
  preferences/drafts only; Preview synthetic isolated.
- Ops: Preview branch + Access PIN, deployment/version verification,
  rollback = previous Worker version, production exact-release approval.
- Remaining unification (next batches, parity-gated): swm-theme ownership split (mobile-nav/drawer migrated D44), lesson step-nav owners,
  teacher-shell static nav rewrite, herramientas legacy writers, CSS tokens.
  Deletion of dead layers only with Mohamed batch approval.

- D49 visual layer: routes/features/permissions/content preserved; design owner assets/swm-design-system.css via type/theme imports; browser NOT RUN.
- D49B learning flow/material: overview destinations preserved as 7-step flow; Descargar material de la sesión added, same-origin canonical source, no external service/student-data egress.
- D50 action queue: student earliest-due deep link; teacher FIFO review_queue assistant-scoped; legacy counting unchanged pending owner decision.
