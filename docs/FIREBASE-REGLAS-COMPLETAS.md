# Firebase: qué queda, qué ya es D1 y reglas completas

Actualizado: 2026-12-27. Firebase es **solo el login**. La fuente de
verdad de datos es Cloudflare D1 (`spanish-dp`).

## Ya NO necesita reglas de Firestore (todo en D1 vía Worker)

- Perfil del alumno: nombre, WhatsApp y preferencias
  (`PATCH /api/me/profile` con token Firebase, tabla `user_profiles`;
  se sincroniza la fila de `students` si existe).
- Alumnos, grupos, sesiones, tareas, entregas y grabaciones (40 días).
- Notificaciones/campana, errores, feedback, actividad de sesiones.
- Comunidad y salas de chat, pagos en 2 cuotas, solicitudes/reservas.
- Ajustes (Zoom, WhatsApp Business), plantillas WhatsApp, métricas/KV.

Si una pantalla dice «reglas de Firestore», es una parte vieja aún no
migrada (lista abajo), no el perfil.

## Lo que todavía usa Firestore (por eso hacen falta reglas)

Colecciones que el código aún lee/escribe en Firestore:
`students`, `allowed_students`, `team`, `ent_Submission`,
`ent_Attendance`, `ent_ClassSlot`, `ent_Signal`, `group_content`,
`class_settings`, `absences`, `tareas_publicadas`,
`contacto_mensajes`, `voice_clips`, `live_rooms`, `attendance`,
`login_logs`.

## Pasos en la consola (botón por botón)

1. Entra a https://console.firebase.google.com y abre el proyecto
   **spanish-with-mo**.
2. Menú izquierdo → **Compilación → Authentication → Configuración →
   Dominios autorizados → Añadir dominio** y añade:
   `spanish-with-mo-site.mohamedkhale647.workers.dev`
   (si compras dominio propio, añádelo también ese día).
3. **Authentication → Método de acceso**: activa **Correo/contraseña**
   y **Google**. Nada más.
4. **Compilación → Firestore Database → Reglas**: borra lo que haya,
   pega el bloque completo de abajo, cambia `CORREO_DEL_PROFESOR` por
   tu correo de profesor (el mismo de la lista de profesores del
   sitio; si usas dos correos, añade el segundo con `|| email() == '...'`)
   y pulsa **Publicar**.
5. Prueba: entra como alumno y guarda tu perfil (debe decir
   «Guardado en D1 ✓» sin tocar Firestore) y abre una sesión;
   entra como profesor y abre Gestión de Alumnos.
6. Nunca pegues contraseñas ni claves en el chat. La `apiKey` web de
   Firebase no es un secreto; la protección real son estas reglas.

## Reglas completas listas para copiar

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function signedIn() { return request.auth != null; }
    function email() { return request.auth.token.email.lower(); }
    function isTeacher() {
      return signedIn() && (
        email() == 'CORREO_DEL_PROFESOR' ||
        (exists(/databases/$(database)/documents/team/$(email())) &&
         get(/databases/$(database)/documents/team/$(email())).data.role == 'teacher' &&
         get(/databases/$(database)/documents/team/$(email())).data.active == true)
      );
    }
    function isAllowedStudent() {
      return signedIn() &&
        exists(/databases/$(database)/documents/allowed_students/$(email())) &&
        get(/databases/$(database)/documents/allowed_students/$(email())).data.active == true;
    }
    function ownDoc() {
      return signedIn() && (
        resource.data.email == email() ||
        resource.data.student_email == email() ||
        resource.data.uid == request.auth.uid ||
        resource.data.student_id == request.auth.uid
      );
    }
    function ownNew() {
      return signedIn() && (
        request.resource.data.email == email() ||
        request.resource.data.student_email == email() ||
        request.resource.data.uid == request.auth.uid ||
        request.resource.data.student_id == request.auth.uid
      );
    }

    // Acceso y equipo: solo el profesor escribe; cada uno lee lo suyo.
    match /allowed_students/{doc} {
      allow read: if isTeacher() || (signedIn() && doc == email());
      allow write: if isTeacher();
    }
    match /team/{doc} {
      allow read: if isTeacher() || (signedIn() && doc == email());
      allow write: if isTeacher();
    }

    // Perfil viejo en Firestore (el nuevo vive en D1): propio o profesor.
    match /students/{uid} {
      allow read, write: if isTeacher() ||
        (signedIn() && request.auth.uid == uid);
    }

    // Contenido por grupo y ajustes de clase: lee quien entró,
    // escribe solo el profesor.
    match /group_content/{group} {
      allow read: if signedIn();
      allow write: if isTeacher();
    }
    match /class_settings/{doc} {
      allow read: if signedIn();
      allow write: if isTeacher();
    }
    match /tareas_publicadas/{doc} {
      allow read: if signedIn();
      allow write: if isTeacher();
    }
    match /voice_clips/{doc} {
      allow read: if isTeacher() || isAllowedStudent();
      allow write: if isTeacher();
    }

    // Datos del curso ent_*: profesor todo; alumno permitido lee lo
    // suyo y crea solo registros suyos.
    match /{col}/{doc} {
      allow read: if isTeacher() ||
        (isAllowedStudent() && col.matches('ent_.*') && ownDoc());
      allow create: if isTeacher() ||
        (isAllowedStudent() && col.matches('ent_.*') && ownNew());
      allow update, delete: if isTeacher();
    }

    // Salas en vivo del aula: profesor o alumno permitido.
    match /live_rooms/{doc} {
      allow read, write: if isTeacher() || isAllowedStudent();
    }
    match /live_rooms/{room}/{sub=**} {
      allow read, write: if isTeacher() || isAllowedStudent();
    }

    // Asistencia y ausencias.
    match /attendance/{doc} {
      allow read: if isTeacher() || ownDoc();
      allow create: if isTeacher() || ownNew();
      allow update, delete: if isTeacher();
    }
    match /absences/{doc} {
      allow read: if isTeacher() || ownDoc();
      allow create: if isTeacher() || ownNew();
      allow update, delete: if isTeacher();
    }

    // Mensajes de contacto: crea quien entró con su correo;
    // lee y borra solo el profesor.
    match /contacto_mensajes/{doc} {
      allow create: if ownNew();
      allow read, update, delete: if isTeacher();
    }

    // Registro de entradas: crea quien entró; lee solo el profesor.
    match /login_logs/{doc} {
      allow create: if signedIn();
      allow read, update, delete: if isTeacher();
    }

    // Todo lo demás: cerrado.
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

Nota: si una colección `ent_*` vieja guarda el correo en otro campo,
esa creación concreta fallará; se mira ese campo y se añade a
`ownDoc()/ownNew()`, nunca se abre la colección entera.

## Storage

No hace falta tocar Firebase Storage: las grabaciones viven en D1
(40 días) y no se usa R2 ni tarjeta. Si algún día se activa Storage,
regla mínima: cada alumno solo su carpeta `users/{uid}/**` y el
profesor todo; hasta entonces puede quedar sin crear.
