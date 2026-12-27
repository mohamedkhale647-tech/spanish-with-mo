# Acceso B1.1 · dos alumnos (checklist de Mohamed)

Regla: Firebase = login. D1 (`spanish-dp`) = verdad de rol/nivel/grupo/
estado/sesiones/tareas. Profesor siempre entra profesor; vista alumno solo
con `?preview=alumno`. B1 = B1.1. Activo sin grupo no se guarda.

## Datos que faltan (no inventar)
- Alumno 1: `{{NOMBRE_1}}` · `{{EMAIL_1}}` · `{{WHATSAPP_1}}`
- Alumno 2: `{{NOMBRE_2}}` · `{{EMAIL_2}}` · `{{WHATSAPP_2}}`
- Grupo: B1.1 Grupo 1 (o el grupo B1.1 que elija Mohamed).
- Contraseñas: nunca en chat/repo. Cada alumno usa «Crear cuenta» con su
  correo y su propia contraseña, o «¿Olvidaste tu contraseña?» si Mo ya
  creó el usuario en Firebase Authentication.

## Camino A · alumno se registra (recomendado)
1. Alumno abre `/register/`, escribe nombre, WhatsApp, nivel B1.1, correo
   y su contraseña (o Google con el mismo correo).
2. Queda `pending` en D1 y a Mo le llega aviso en Gestión de alumnos.
3. Mo entra `/login/` con correo de profesor → debe caer en
   `/app/profesor/` siempre.
4. Mo abre `/app/alumnos/` → Solicitudes nuevas → nivel B1.1 → grupo
   B1.1 preseleccionado → «Aprobar acceso».
5. Alumno entra `/login/` → `/panel/`; abre Sesiones B1.1, Mi perfil y
   Mis tareas. Entrega una tarea escrita/audio: a Mo le llega aviso.

## Camino B · Mo añade manual antes del registro
1. Mo: `/app/alumnos/` → «+ Registrar alumno» → nombre, correo exacto,
   WhatsApp, nivel B1.1, grupo B1.1 preseleccionado, estado Activo →
   «Guardar alumno en D1».
2. Alumno: `/register/` con el MISMO correo y su contraseña, o
   `/forgot-password/` si el usuario Firebase ya existe.
3. Alumno entra `/login/` y comprueba panel/sesiones/tareas.

## Verificación paso a paso
- [ ] Owner KH93/Spanish with Mo → `/app/profesor/`; cuenta 647 → student `/panel/`, nunca owner.
- [ ] Alumno pending → panel pendiente, sin sesiones completas ni tareas.
- [ ] Aprobar B1.1 con grupo → `status=active`, `level=B1.1`, grupo B1.1.
- [ ] Alumno activo → 8 sesiones B1.1, perfil propio, tareas de su grupo.
- [ ] Entrega escrita y audio → aviso «Tarea entregada/Grabación nueva».
- [ ] Otro alumno/visitante no ve datos ni tareas ajenas (API 403/404).
- [ ] Móvil 390, noche negra legible, ES/EN/AR sin recorte.

## Schema usado (sin inventar)
`students(full_name,email,phone,level,group_id,status)`,
`groups(name,level)`, `tasks(group_id,status)`,
`task_submissions(task_id,student_id,answer_text,status,type,task_title,
session,source_id)`, `notifications(type,title,body,student_id)`.
Columnas extra se crean solas en el Worker si faltan. No borrar datos
legacy sin verificar referencias; Firestore ya no decide acceso B1.1.
