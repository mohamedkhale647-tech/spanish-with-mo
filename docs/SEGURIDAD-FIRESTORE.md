# Seguridad del panel del profesor

La web ya oculta «Panel del profesor» a los estudiantes y redirige
`#/teacher…` a `#/dashboard` si la cuenta no es admin. Eso protege la
pantalla, pero **no** protege los datos: la protección real son las
reglas de Firestore, que se publican en Firebase Console (no desde este
repo). Sin reglas estrictas, un estudiante con sesión iniciada podría
leer colecciones directamente por la API aunque no vea el panel.

## Regla necesaria (revisar en el simulador antes de publicar)

Sustituir `CORREO_DEL_PROFESOR` por el correo admin real. Probar con una
cuenta de estudiante y con la del profesor antes de publicar; si algo
del panel deja de cargar, ajustar la colección concreta, no abrir todo.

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

    // Lista de acceso y equipo: solo el profesor escribe.
    match /allowed_students/{doc} {
      allow read: if isTeacher() || (signedIn() && doc == email());
      allow write: if isTeacher();
    }
    match /team/{doc} {
      allow read: if isTeacher() || (signedIn() && doc == email());
      allow write: if isTeacher();
    }

    // Perfil propio del estudiante.
    match /students/{uid} {
      allow read, write: if isTeacher() || (signedIn() && request.auth.uid == uid);
    }

    // Datos del curso (ent_*): el profesor todo; el estudiante
    // permitido solo lee, y crea únicamente registros suyos.
    match /{col}/{doc} {
      allow read: if isTeacher() ||
        (isAllowedStudent() && col.matches('ent_.*'));
      allow create: if isTeacher() ||
        (isAllowedStudent() && col.matches('ent_.*') &&
         request.resource.data.email == email());
      allow update, delete: if isTeacher();
    }

    // Salas en vivo, asistencia y registros: profesor o estudiante permitido.
    match /live_rooms/{doc} {
      allow read, write: if isTeacher() || isAllowedStudent();
    }
    match /attendance/{doc} {
      allow read: if isTeacher();
      allow create: if isTeacher() ||
        (isAllowedStudent() && request.resource.data.email == email());
      allow update, delete: if isTeacher();
    }
    match /login_logs/{doc} {
      allow create: if signedIn();
      allow read, update, delete: if isTeacher();
    }
    match /voice_clips/{doc} {
      allow read: if isTeacher() || isAllowedStudent();
      allow write: if isTeacher();
    }
  }
}
```

Nota: algunas colecciones `ent_*` guardan el correo en otro campo o no
lo guardan; si una creación del estudiante falla con esta regla, hay que
mirar ese campo concreto en vez de abrir la colección entera.


## Control de contenido por grupo (`group_content`)
El profesor asigna/oculta/bloquea sesiones por grupo desde Calendario. Regla necesaria:
```
match /group_content/{group} {
  allow read: if request.auth != null;
  allow write: if request.auth != null && request.auth.token.email == 'CORREO_DEL_PROFESOR';
}
```
Sin esta regla, el control avisa que no pudo guardar y el alumno sigue viendo todo (por defecto abierto).
