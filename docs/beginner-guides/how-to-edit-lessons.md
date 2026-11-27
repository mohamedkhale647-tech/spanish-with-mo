# تعديل الدرس (how-to-edit-lessons)
- درس B1.1 الجلسة 1 كله في `academy/b11.py` (القصة، الأسئلة، الفيديوهات، التيكت).
- رابط Zoom والتاريخ والساعة في `academy/src/b11/config.json`: اكتب الرابط بين علامتي التنصيص في `zoom_url` (لازم يبدأ بـ https://) وبعدين `python3 build.py`. لو فاضي، الصفحة بتكتب "El enlace de Zoom estará disponible próximamente". ما تكتبش رابط مش حقيقي.
- فيديوهات الدرس في قائمة `VIDEOS` أول الملف.
- دليل المدرس: القاموس `GUIDE` والجدول `TIMELINE` في نفس الملف. بعد التعديل `python3 build.py` بيعمل الملف في `academy/teacher-private/`.
- لا تحط إجابات نموذجية في صفحة الطالب: أي حاجة في الصفحة المنشورة الطالب يقدر يقراها.
