# Rules database y roles — Spanish with Mo

## Roles fijos (orden de Mohamed, 2026-12-27)
- **OWNER:** Spanish with Mo + cuenta 93. Abre y administra todo: alumnos,
  grupos, niveles, sesiones, tareas, notas, pagos, Zoom, avisos y ajustes.
- **STUDENT:** cuenta 647 y cada alumno asignado. Solo sus datos, su perfil,
  sesiones/tareas/comunidad de su grupo activo; nunca panel owner ni datos
  de otros. La cuenta 647 no puede volverse owner ni por variable de entorno.
- **VISITOR:** solo páginas públicas; sin datos personales ni contenido privado.
- Firebase identifica (Google o correo verificado). D1 `spanish-dp` decide
  estado, grupo y nivel; el Worker aplica la puerta antes de servir privado.
- Datos mal escritos: la interfaz valida correo, contraseña, nombre y
  teléfono, marca el campo, lo enfoca y explica el error en lenguaje claro.

## Publicar en Firebase
1. Firebase → Firestore Database → Rules: pega `firestore.rules` → Publish.
2. Firebase → Storage → Rules (si existe): pega `storage.rules` → Publish.
3. Prueba owner 93/Spanish with Mo → panel profesor; 647 → panel alumno.

## Firestore rules completas
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // OWNER = Spanish with Mo + cuenta 93. La cuenta 647 es STUDENT.
    function signedIn() { return request.auth != null; }
    function hasVerifiedEmail() {
      return signedIn() && 'email' in request.auth.token &&
        (request.auth.token.email_verified == true ||
         request.auth.token.firebase.sign_in_provider == 'google.com');
    }
    function email() { return request.auth.token.email.lower(); }
    function isOwner() {
      return hasVerifiedEmail() && email() in [
        'mohammed.kh01093@gmail.com',
        'spanishwithmo.egy@gmail.com'
      ];
    }
    function ownDoc(data) {
      return hasVerifiedEmail() && (
        data.get('student_email', '').lower() == email() ||
        data.get('email', '').lower() == email() ||
        data.get('student_id', '') == request.auth.uid ||
        data.get('created_by_id', '') == request.auth.uid ||
        data.get('uid', '') == request.auth.uid);
    }
    function myStudentExists() {
      return signedIn() && exists(/databases/$(database)/documents/students/$(request.auth.uid));
    }
    function myStudent() {
      return get(/databases/$(database)/documents/students/$(request.auth.uid)).data;
    }
    function myGroup() {
      return myStudentExists() ? myStudent().get('group', myStudent().get('grupo', '')) : '';
    }
    function isActiveStudent() {
      return hasVerifiedEmail() && myStudentExists() &&
        myStudent().get('email', '').lower() == email() &&
        myStudent().get('status', myStudent().get('estado', '')) in ['active', 'activo'] &&
        myGroup() != '';
    }
    function sameGroup(data) {
      return isActiveStudent() &&
        data.get('group', data.get('grupo', '')) == myGroup();
    }
    function changedOnly(keys) {
      return request.resource.data.diff(resource.data).affectedKeys().hasOnly(keys);
    }

    match /students/{uid} {
      allow get: if isOwner() || (hasVerifiedEmail() &&
        (request.auth.uid == uid || resource.data.get('email', '').lower() == email()));
      allow list: if isOwner() || (hasVerifiedEmail() &&
        resource.data.get('email', '').lower() == email());
      allow create: if isOwner() || (hasVerifiedEmail() && request.auth.uid == uid &&
        request.resource.data.get('email', '').lower() == email() &&
        request.resource.data.get('uid', '') == request.auth.uid &&
        request.resource.data.get('status', 'pending') in ['pending', 'pendiente']);
      allow update: if isOwner() || (hasVerifiedEmail() &&
        (request.auth.uid == uid || resource.data.get('email', '').lower() == email()) &&
        changedOnly(['name','nombre','phone','telefono','whatsapp','prefs','updated_at']));
      allow delete: if isOwner();
    }
    match /allowed_students/{doc} {
      allow get: if isOwner() || (hasVerifiedEmail() && doc == email());
      allow list: if isOwner() || (hasVerifiedEmail() &&
        resource.data.get('email', '').lower() == email());
      allow create: if isOwner() || (hasVerifiedEmail() && doc == email() &&
        request.resource.data.keys().hasOnly(['email','auto_summary']) &&
        request.resource.data.get('email', '').lower() == email());
      allow update: if isOwner() || (hasVerifiedEmail() && doc == email() &&
        changedOnly(['email','auto_summary']));
      allow delete: if isOwner();
    }
    match /team/{doc} { allow read, write: if isOwner(); }

    match /ent_Submission/{doc} {
      allow get, list: if isOwner() || ownDoc(resource.data);
      allow create: if isOwner() || (isActiveStudent() &&
        ownDoc(request.resource.data) &&
        request.resource.data.get('reviewed', false) == false);
      allow update, delete: if isOwner();
    }
    match /ent_Mistake/{doc} {
      allow get, list: if isOwner() || ownDoc(resource.data);
      allow create: if isOwner() || (isActiveStudent() && ownDoc(request.resource.data));
      allow update, delete: if isOwner();
    }
    match /voice_clips/{doc} {
      allow get, list: if isOwner() || ownDoc(resource.data);
      allow create: if isOwner() || (isActiveStudent() &&
        ownDoc(request.resource.data) &&
        request.resource.data.get('data', '').size() < 900000);
      allow update, delete: if isOwner();
    }
    match /ent_Attendance/{doc} {
      allow get, list: if isOwner() || ownDoc(resource.data);
      allow write: if isOwner();
    }
    match /absences/{doc} {
      allow get, list: if isOwner() || ownDoc(resource.data);
      allow write: if isOwner();
    }
    match /pagos/{doc} {
      allow get, list: if isOwner() || ownDoc(resource.data);
      allow write: if isOwner();
    }
    match /ent_ClassSlot/{doc} {
      allow get, list: if isOwner() || sameGroup(resource.data);
      allow write: if isOwner();
    }
    match /group_content/{doc} {
      allow get, list: if isOwner() || sameGroup(resource.data);
      allow write: if isOwner();
    }
    match /tareas_publicadas/{doc} {
      allow get, list: if isOwner() || sameGroup(resource.data);
      allow write: if isOwner();
    }
    match /class_settings/{doc} {
      allow get, list: if isOwner() || isActiveStudent();
      allow write: if isOwner();
    }
    match /ent_Signal/{doc} {
      allow get, list: if isOwner() || ownDoc(resource.data) || sameGroup(resource.data);
      allow create, update, delete: if isOwner();
    }
    match /contacto_mensajes/{doc} {
      allow create: if hasVerifiedEmail() &&
        request.resource.data.get('email', '').lower() == email();
      allow get, list, update, delete: if isOwner();
    }
    match /{document=**} { allow read, write: if false; }
  }
}
```

## Storage rules completas
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    function hasVerifiedEmail() {
      return request.auth != null && 'email' in request.auth.token &&
        (request.auth.token.email_verified == true ||
         request.auth.token.firebase.sign_in_provider == 'google.com');
    }
    function isOwner() {
      return hasVerifiedEmail() &&
        request.auth.token.email.lower() in [
          'mohammed.kh01093@gmail.com',
          'spanishwithmo.egy@gmail.com'
        ];
    }
    match /students/{uid}/{allPaths=**} {
      allow read: if isOwner() ||
        (hasVerifiedEmail() && request.auth.uid == uid);
      allow create, update: if isOwner() || (
        hasVerifiedEmail() && request.auth.uid == uid &&
        request.resource.size < 5 * 1024 * 1024 &&
        (request.resource.contentType.matches('audio/.*') ||
         request.resource.contentType.matches('image/.*')));
      allow delete: if isOwner() ||
        (hasVerifiedEmail() && request.auth.uid == uid);
    }
    match /{allPaths=**} { allow read, write: if isOwner(); }
  }
}
```
