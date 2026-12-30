# D39 — Product architecture, owner dashboard, session operations

## IA (role → destination → data → permission)
- Owner/teacher: Panel (overview, D1 summary) · Alumnos y grupos
  (students/groups/solicitudes/roles/pagos ficha, D1) · Sesiones y
  calendario (class_sessions D1 canonical) · Contenido B1.1 (8
  sesiones) · Tareas · Rendimiento · Asistencia/Herramientas ·
  Acceso y Zoom (settings D1) · Recursos/Comunidad (preview alumno).
- Assistant: same minus Acceso; server canGroup everywhere.
- Student: 14 grouped (Aprende/Tu curso/Cuenta), my-sessions D1.
- Public: header, honest B1.1 availability.
15 owner areas map: Overview=Panel, Students/Solicitudes/Teachers/
Groups/Payments=Alumnos tabs+ficha, Courses=Contenido+Niveles,
Sessions/Calendar=Sesiones y calendario, Attendance=Herramientas,
Assignments=Tareas, Progress=Rendimiento, Communication=Avisos+
Comunidad (envío desactivado D15), Zoom=Acceso, Reports=Panel+
Rendimiento, Settings=Herramientas/Acceso. No duplicate destinations.

## Sessions workspace (implemented)
Permanent nav «Sesiones y calendario» every teacher page; status
filters Todas/Programadas/En vivo/Hechas/Aplazadas/Canceladas with
counts; create→group+sesión B1.1→fecha/hora Cairo→duración→estado→
conflict check server→save+notify→calendar+student my-sessions→
start (live+Zoom)→Pasar lista→Terminar sesión (done). Teacher is
Mohamed (no teacher_id column; multi-teacher assignment = owner
decision + schema). Provider = Zoom only (link settings/session).

## Video classroom comparison (decision: keep Zoom, owner approves any change)
See specialist evidence in report. Cloudflare Workers host the site;
they are not a video classroom. Jitsi/LiveKit/BBB need servers,
bandwidth, ops; no install/purchase in this batch.
