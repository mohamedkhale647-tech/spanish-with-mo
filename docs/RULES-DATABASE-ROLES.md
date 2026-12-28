# Rules database y roles — Spanish with Mo

## Roles fijos (orden de Mohamed, 2026-12-27/28)
- **OWNER:** Spanish with Mo + cuenta 93, solo con correo y contraseña.
  Abre y administra todo: alumnos, grupos, niveles, sesiones, tareas,
  notas, pagos, Zoom, avisos y ajustes. Si alguien escribe el correo del
  profesor en Entrar, aparece la contraseña: sin ella no entra como profesor.
- **STUDENT:** cuenta 647 y cada alumno asignado. Entra sin contraseña con
  su correo (enlace seguro) o su teléfono (código SMS de Firebase); el
  enlace/código prueba que es suyo, nadie entra escribiendo datos de otro.
  Solo sus datos, su perfil, sesiones/tareas/comunidad de su grupo activo;
  nunca panel owner ni datos de otros. La cuenta 647 no puede volverse
  owner ni por variable de entorno, y un teléfono nunca da owner.
- **VISITOR:** solo páginas públicas; sin datos personales ni contenido privado.
- Firebase identifica (correo verificado, Google o teléfono con SMS).
  D1 `spanish-dp` decide estado, grupo y nivel (busca al alumno por correo
  o por teléfono verificado); el Worker aplica la puerta antes de servir
  privado.
- Datos mal escritos: la interfaz valida correo/teléfono, contraseña,
  nombre y código SMS, marca el campo, lo enfoca y explica el error claro.

## Activar en Firebase (una vez, Mohamed)
1. Firebase Console → proyecto **spanish-with-mo** → **Build** →
   **Authentication** → **Sign-in method**.
2. **Email/Password**: activa también **Email link (passwordless)** → Save.
   (Sin esto, el enlace del alumno da error.)
3. **Phone**: Enable → Save. (Sin esto, el código SMS no se envía.
   Firebase puede pedir plan de pago para SMS según uso; si pide tarjeta,
   no la pongas y avisa: el alumno entra mientras tanto con su correo.)
4. **Google**: Enable. Si sale `redirect_uri_mismatch`, añade en Google
   Cloud → APIs & Services → Credentials → OAuth client de Firebase →
   Authorized redirect URIs:
   `https://spanish-with-mo-site.mohamedkhale647.workers.dev/__/auth/handler`
5. Authentication → Settings → Authorized domains: debe estar
   `spanish-with-mo-site.mohamedkhale647.workers.dev`.

## Publicar rules en Firebase
1. Firebase → **Build** → **Firestore Database** → pestaña **Rules**:
   borra todo el texto viejo, pega las Firestore rules completas de abajo
   y pulsa **Publish**.
2. Firebase → **Build** → **Storage** → **Rules** (solo si existe; si pide
   subir de plan/tarjeta, sáltalo: el sitio no lo necesita): borra lo
   viejo, pega las Storage rules completas y pulsa **Publish**.
3. Si sale error rojo, no publiques: manda foto del error y la línea,
   nunca una contraseña.
4. Prueba: owner 93/Spanish with Mo con contraseña → panel profesor;
   647 y un alumno con correo/teléfono sin contraseña → panel alumno.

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
    // Alumno por teléfono: Firebase ya probó el número con el código SMS.
    // El teléfono nunca da owner: isOwner() exige el correo de Mohamed.
    function hasVerifiedPhone() {
      return signedIn() && 'phone_number' in request.auth.token &&
        request.auth.token.firebase.sign_in_provider == 'phone';
    }
    function verified() { return hasVerifiedEmail() || hasVerifiedPhone(); }
    function email() {
      return 'email' in request.auth.token ? request.auth.token.email.lower() : '';
    }
    function phone() {
      return 'phone_number' in request.auth.token ? request.auth.token.phone_number : '';
    }
    function ownPhone(data) {
      return hasVerifiedPhone() && phone() != '' && (
        data.get('phone', '') == phone() ||
        data.get('telefono', '') == phone() ||
        data.get('whatsapp', '') == phone());
    }
    function isOwner() {
      return hasVerifiedEmail() && email() in [
        'mohammed.kh01093@gmail.com',
        'spanishwithmo.egy@gmail.com'
      ];
    }
    function ownDoc(data) {
      return verified() && (ownPhone(data) ||
        (email() != '' && data.get('student_email', '').lower() == email()) ||
        (email() != '' && data.get('email', '').lower() == email()) ||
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
      return verified() && myStudentExists() &&
        ((email() != '' && myStudent().get('email', '').lower() == email()) || ownPhone(myStudent())) &&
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
      allow get: if isOwner() || (verified() &&
        (request.auth.uid == uid || (email() != '' && resource.data.get('email', '').lower() == email()) ||
         ownPhone(resource.data)));
      allow list: if isOwner() || (verified() &&
        ((email() != '' && resource.data.get('email', '').lower() == email()) || ownPhone(resource.data)));
      allow create: if isOwner() || (verified() && request.auth.uid == uid &&
        ((email() != '' && request.resource.data.get('email', '').lower() == email()) ||
         ownPhone(request.resource.data)) &&
        request.resource.data.get('uid', '') == request.auth.uid &&
        request.resource.data.get('status', 'pending') in ['pending', 'pendiente']);
      allow update: if isOwner() || (verified() &&
        (request.auth.uid == uid || (email() != '' && resource.data.get('email', '').lower() == email()) ||
         ownPhone(resource.data)) &&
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
    function verified() {
      return hasVerifiedEmail() || (request.auth != null &&
        'phone_number' in request.auth.token &&
        request.auth.token.firebase.sign_in_provider == 'phone');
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
        (verified() && request.auth.uid == uid);
      allow create, update: if isOwner() || (
        hasVerifiedEmail() && request.auth.uid == uid &&
        request.resource.size < 5 * 1024 * 1024 &&
        (request.resource.contentType.matches('audio/.*') ||
         request.resource.contentType.matches('image/.*')));
      allow delete: if isOwner() ||
        (verified() && request.auth.uid == uid);
    }
    match /{allPaths=**} { allow read, write: if isOwner(); }
  }
}
```
