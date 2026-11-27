# Spanish with Mo (مسودة، مستودع خاص)

الكود الفعلي لموقع Spanish with Mo: موقع الطلاب الثابت (HTML) + منصة خلفية تجريبية. كل المحتوى التعليمي مسودة (DRAFT_NOT_APPROVED) ولم يُراجَع أكاديميًا. لا توجد كلمات مرور أو مفاتيح أو بيانات طلاب حقيقية في هذا المستودع.

## التشغيل على جهازك (تحتاج Python 3.10+ فقط، بدون تثبيت أي مكتبة)
```
git clone <رابط مستودعك الخاص> spanish-with-mo
cd spanish-with-mo/academy
python3 build.py                 # يبني الموقع داخل academy/dist
python3 -m http.server 8000 --directory dist
```
افتح في المتصفح: http://localhost:8000/es/lessons.html (الدرس التجريبي) و http://localhost:8000/ar/index.html (الرئيسية).

## الاختبارات
```
cd academy && python3 -m unittest discover -s tests -p "test_*.py"
python3 platform/tests/test_platform.py
python3 platform/tests/test_attendance.py
```
(اختبار المتصفح داخل test_pilot يحتاج مكتبة playwright وChrome؛ لو غير موجودين سيفشل هذا الاختبار فقط.)

## المنصة الخلفية (تجريبية، غير منشورة)
اقرأ platform/README-PLATFORM.md و platform/DEPLOY.md. تعمل محليًا بقاعدة SQLite مؤقتة. لا تضع بيانات طلاب حقيقية فيها الآن.

## ملفات تانية
PROJECT_STATUS.md: ما يعمل وما هو تجريبي. STRUCTURE.md: شرح المجلدات.
