# إعداد Firebase كامل — Spanish with Mo

يا محمد، اعمل الخطوات دي بنفسك في Firebase Console. ما تبعتش كلمة سر ولا أي مفتاح في الشات.

القاعدة الأساسية: **Firebase للدخول والتعرف عليك بس، وقاعدة D1 هي مصدر الحقيقة** للطلاب والمجموعات والمهام والإشعارات والفيدباك والمقاييس. الميزات الجديدة مش محتاجة تفعيل من Firebase؛ هي شغالة من الموقع وD1، وحفظ البروفايل والتفضيلات بقى في D1 من غير قواعد Firestore. اللي محتاج ضبط هنا هو الدخول وحماية البيانات القديمة في Firestore.

## 1) افتح المشروع الصح

1. ادخل Firebase Console بحسابك.
2. اختار مشروع **spanish-with-mo**.
3. من القائمة الشمال اختار **Build** ثم **Authentication**.

## 2) طرق الدخول

1. في Authentication دوس تبويب **Sign-in method**.
2. دوس **Email/Password**، فعّل **Enable**، وسيب **Email link (passwordless sign-in)** مقفول، وبعدين **Save**.
3. ارجع ودوس **Google**، فعّل **Enable**، اختار بريد الدعم بتاع المشروع من القائمة، وبعدين **Save**.
4. ما تفعّلش Anonymous ولا أي طريقة تانية دلوقتي.

## 3) الدومينات المصرحة

1. في Authentication دوس تبويب **Settings**.
2. اختار **Authorized domains**.
3. دوس **Add domain** وضيف كل واحد لوحده، وبعد كل واحد دوس **Add**:

```text
spanish-with-mo-site.mohamedkhale647.workers.dev
spanish-with-mo.firebaseapp.com
spanish-with-mo.web.app
localhost
spanishwithmo.com
www.spanishwithmo.com
```

4. الدومينان الأخيران للدومين المستقبلي: ضيفهم من دلوقتي، ولما تشتري الدومين فعلًا هيبقى الدخول شغال عليه من أول يوم. لو اشتريت اسمًا مختلفًا، ضيف الاسم اللي اشتريته ونسخة `www` بتاعته بدلهم قبل ربطه بالموقع.

## 4) قوالب البريد

1. في Authentication دوس تبويب **Templates**.
2. في **Password reset** خلي اسم المرسل:

```text
Spanish with Mo
```

3. سيب رابط إعادة كلمة السر على دومين المشروع الحالي، وما تغيّرش متغيرات الرابط اللي بين الأقواس.
4. دوس **Save** لو غيّرت حاجة.

## 5) قواعد Firestore الآمنة

1. من القائمة الشمال اختار **Build** ثم **Firestore Database**.
2. دوس تبويب **Rules**.
3. امسح اللي موجود كله، والصق النص اللي تحت كله زي ما هو.
4. دوس **Publish**.
5. لو ظهر تحذير، ما تنشرش وابعت صورة التحذير من غير أي كلمة سر.

الأدوار ثابتة: Spanish with Mo وحساب 93 = owner يشوفوا ويعدّلوا كل حاجة. حساب 647 = student بس، يشوف ويضيف بتاعه ومجموعته بس، وما يقدرش يفعّل نفسه ولا يغيّر مستواه أو مجموعته أو درجته. الملفات الجاهزة في الريبو: `firestore.rules` و`storage.rules` و`docs/RULES-DATABASE-ROLES.md`.

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function signedIn() {
      return request.auth != null;
    }
    function hasEmail() {
      return signedIn() && 'email' in request.auth.token;
    }
    function email() {
      return request.auth.token.email.lower();
    }
    function isTeacher() {
      return hasEmail() && email() in [
        'mohammed.kh01093@gmail.com',
        'spanishwithmo.egy@gmail.com'
      ];
    }
    function ownDoc(data) {
      return signedIn() && (
        data.get('student_email', '').lower() == email() ||
        data.get('email', '').lower() == email() ||
        data.get('student_id', '') == request.auth.uid ||
        data.get('created_by_id', '') == request.auth.uid ||
        data.get('uid', '') == request.auth.uid
      );
    }
    function myStudentExists() {
      return signedIn() &&
        exists(/databases/$(database)/documents/students/$(request.auth.uid));
    }
    function myStudent() {
      return get(/databases/$(database)/documents/students/$(request.auth.uid)).data;
    }
    function myGroup() {
      return myStudentExists() ? myStudent().get('group', myStudent().get('grupo', '')) : '';
    }
    function isActiveStudent() {
      return isTeacher() || (
        myStudentExists() &&
        myStudent().get('status', myStudent().get('estado', '')) in ['active', 'activo']
      ) || (
        hasEmail() &&
        exists(/databases/$(database)/documents/allowed_students/$(email())) &&
        get(/databases/$(database)/documents/allowed_students/$(email())).data.get('active', true) == true
      );
    }
    function changedOnly(keys) {
      return request.resource.data.diff(resource.data).affectedKeys().hasOnly(keys);
    }

    // Perfil del alumno: él solo cambia nombre, teléfono y preferencias.
    // Nivel, grupo y estado los cambia solo el profesor.
    match /students/{uid} {
      allow get: if isTeacher() ||
        (signedIn() && request.auth.uid == uid) ||
        (hasEmail() && resource.data.get('email', '').lower() == email());
      allow list: if isTeacher() ||
        (hasEmail() && resource.data.get('email', '').lower() == email()) ||
        (myGroup() != '' && resource.data.get('group', resource.data.get('grupo', '')) == myGroup());
      allow create: if isTeacher() || (
        signedIn() && request.auth.uid == uid &&
        request.resource.data.get('email', '').lower() == email() &&
        request.resource.data.get('uid', '') == request.auth.uid &&
        request.resource.data.get('status', 'pendiente') in ['pendiente', 'pending']
      );
      allow update: if isTeacher() || (
        signedIn() &&
        (request.auth.uid == uid || resource.data.get('email', '').lower() == email()) &&
        changedOnly(['name', 'nombre', 'phone', 'telefono', 'whatsapp', 'prefs', 'updated_at'])
      );
      allow delete: if isTeacher();
    }

    // Lista de acceso antigua: el alumno solo lee la suya y guarda su
    // resumen automático; activar o cambiar grupo es solo del profesor.
    match /allowed_students/{doc} {
      allow get: if isTeacher() || (hasEmail() && doc == email());
      allow list: if isTeacher() ||
        (hasEmail() && resource.data.get('email', '').lower() == email());
      allow create: if isTeacher() || (
        hasEmail() && doc == email() &&
        request.resource.data.keys().hasOnly(['email', 'auto_summary']) &&
        request.resource.data.get('email', '').lower() == email()
      );
      allow update: if isTeacher() || (
        hasEmail() && doc == email() &&
        changedOnly(['email', 'auto_summary'])
      );
      allow delete: if isTeacher();
    }

    match /team/{doc} {
      allow read, write: if isTeacher();
    }

    // Entregas y errores: el alumno crea y lee lo suyo; nota y
    // comentarios los pone solo el profesor.
    match /ent_Submission/{doc} {
      allow get, list: if isTeacher() || ownDoc(resource.data);
      allow create: if isTeacher() || (
        ownDoc(request.resource.data) &&
        request.resource.data.get('reviewed', false) == false
      );
      allow update: if isTeacher();
      allow delete: if isTeacher() || (
        ownDoc(resource.data) &&
        resource.data.get('expires_at', '9999') < string(request.time)
      );
    }
    match /ent_Mistake/{doc} {
      allow get, list: if isTeacher() || ownDoc(resource.data);
      allow create: if isTeacher() || ownDoc(request.resource.data);
      allow update, delete: if isTeacher();
    }
    match /voice_clips/{doc} {
      allow get, list: if isTeacher() || ownDoc(resource.data);
      allow create: if isTeacher() || (
        ownDoc(request.resource.data) &&
        request.resource.data.get('data', '').size() < 900000
      );
      allow update: if isTeacher();
      allow delete: if isTeacher() || (
        ownDoc(resource.data) &&
        resource.data.get('expires_at', '9999') < string(request.time)
      );
    }

    // Asistencia, ausencias y pagos: lectura propia, escritura del profesor.
    match /ent_Attendance/{doc} {
      allow get, list: if isTeacher() || ownDoc(resource.data);
      allow write: if isTeacher();
    }
    match /absences/{doc} {
      allow get, list: if isTeacher() || ownDoc(resource.data);
      allow write: if isTeacher();
    }
    match /pagos/{doc} {
      allow get, list: if isTeacher() || ownDoc(resource.data);
      allow write: if isTeacher();
    }

    // Horario, contenido por grupo y tareas publicadas: lectura con
    // sesión iniciada; escritura solo del profesor.
    match /ent_ClassSlot/{doc} {
      allow get, list: if signedIn();
      allow write: if isTeacher();
    }
    match /group_content/{doc} {
      allow get, list: if signedIn();
      allow write: if isTeacher();
    }
    match /tareas_publicadas/{doc} {
      allow get, list: if signedIn();
      allow write: if isTeacher();
    }

    // Ajustes con enlaces de Zoom: solo profesor o alumno activo.
    match /class_settings/{doc} {
      allow get, list: if isActiveStudent();
      allow write: if isTeacher();
    }

    // Avisos: el alumno lee los de su grupo o los suyos.
    match /ent_Signal/{doc} {
      allow get, list: if isTeacher() || ownDoc(resource.data) || (
        signedIn() &&
        !('student_email' in resource.data) &&
        (resource.data.get('group', resource.data.get('grupo', '')) == myGroup() ||
         resource.data.get('group', resource.data.get('grupo', '')) == '')
      );
      allow create, update, delete: if isTeacher();
    }

    // Mensajes de contacto: el alumno crea el suyo; lee solo el profesor.
    match /contacto_mensajes/{doc} {
      allow create: if signedIn() &&
        request.resource.data.get('email', '').lower() == email();
      allow get, list, update, delete: if isTeacher();
    }

    // Todo lo demás queda cerrado.
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

## 6) قواعد Storage

الموقع الحالي ما بيستخدمش Firebase Storage للملفات؛ تسجيلات الطلاب الجديدة في D1. لو صفحة Storage عندك مفعّلة، حط القواعد دي عشان ما تبقاش مفتوحة:

1. من القائمة الشمال اختار **Build** ثم **Storage**.
2. دوس تبويب **Rules**.
3. امسح اللي موجود والصق النص ده كله.
4. دوس **Publish**.

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    function isTeacher() {
      return request.auth != null &&
        'email' in request.auth.token &&
        request.auth.token.email.lower() in [
            'mohammed.kh01093@gmail.com',
          'spanishwithmo.egy@gmail.com'
        ];
    }
    match /students/{uid}/{allPaths=**} {
      allow read: if isTeacher() ||
        (request.auth != null && request.auth.uid == uid);
      allow write: if isTeacher() || (
        request.auth != null && request.auth.uid == uid &&
        request.resource.size < 5 * 1024 * 1024 &&
        (request.resource.contentType.matches('audio/.*') ||
         request.resource.contentType.matches('image/.*'))
      );
    }
    match /{allPaths=**} {
      allow read, write: if isTeacher();
    }
  }
}
```

## 7) اختبار بعد النشر

1. ادخل الموقع واعمل تسجيل خروج.
2. ادخل ببريد المدرس: المفروض تروح لبانل المدرس على طول، وفي أي صفحة طالب يظهر زرار **Panel del profesor**.
3. ادخل بحساب طالب نشط: المفروض تروح لبروفايل الطالب، وتشوف مهامك وجرس الإشعارات، وما تشوفش بانل المدرس.
4. من حساب الطالب افتح Recursos وجرّب أداة AI واحدة، ومن حساب المدرس افتح Gestión de Alumnos وجرّب **Sesión anterior** وبانل المدرس وجرّب كارت المقاييس.
5. لو أي صفحة قالت permission أو 403، ابعت صورة الرسالة واسم الصفحة؛ ما تفتحش القواعد كلها.

## ما تعملش دول

- ما تحطش كلمة سر ولا مفتاح في الشات.
- ما تخليش قواعد Firestore أو Storage مفتوحة بـ `allow read, write: if true`.
- ما تمسحش بيانات Firebase القديمة دلوقتي؛ نقلها لD1 قرار لوحده.
- ما تفعّلش خدمة مدفوعة ولا تحط كارت دفع عشان الميزات دي.


## 8) شراء الدومين وربطه (انت اللي تشتري بنفسك)

اتشيّك يوم 2026-12-27 ولقينا **spanishwithmo.com متاح** بحوالي **11.17 دولار/سنة** عند Cloudflare (أول سنة والتجديد نفس السعر تقريبًا، والسعر النهائي يظهر عند الشراء). ما حدش هيشتري نيابة عنك ولا هيحط كارتك.

1. Cloudflare ثم **Domain Registration** ثم **Register domains**، اكتب `spanishwithmo.com` ودوس شراء، اختار سنة واحدة وفعّل **Auto-renew**، وادفع بنفسك.
2. بعد الشراء: **Workers & Pages** ثم مشروع الموقع ثم **Settings** ثم **Domains & Routes** ثم **Add Custom Domain**، ضيف `spanishwithmo.com` وبعدين `www.spanishwithmo.com`. الشهادة والربط بيتظبطوا لوحدهم.
3. ارجع Firebase وتأكد إن الدومينين موجودين في **Authorized domains** (خطوة 3 فوق)، وبعدين جرّب الدخول من الدومين الجديد كمدرس وكطالب.
4. **البريد**: Cloudflare ثم **Email Routing** لاستقبال رسائل على عنوان الدومين وتحويلها لبريدك، وبعدها **Email Sending** ثم **Onboard Domain** للإرسال من الدومين. الإرسال لكل الطلاب محتاج خطة Workers المدفوعة أو خدمة بريد خارجية؛ المجاني لعناوين متحققة بس.
5. **Turnstile**: بعد ربط الدومين، اعمل widget على الدومين الجديد من **Turnstile** ثم **Add widget manually** بالاسم `spanish-with-mo`، والمفتاح العام يتحط في الموقع والمفتاح السري يتحط في إعدادات الـWorker السرية عندك، وما يتبعتش في الشات أبدًا.
6. **Transformations**: شغالة أصلًا على عنوان workers.dev؛ بعد الدومين نفعّلها على الـzone لو حبيت من **Images & Stream** ثم **Transformations** ثم اختيار الدومين، والروابط الحالية هتفضل شغالة.
