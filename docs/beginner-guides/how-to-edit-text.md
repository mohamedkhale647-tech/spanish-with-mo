# تعديل نص في الموقع (how-to-edit-text)
1. افتح الملف: النص الإنجليزي للصفحة الرئيسية في `academy/home.py`. ابحث عن الجملة بـ Ctrl+F.
2. غيّر النص بين علامات التنصيص بس. ما تمسحش علامات `<` و `>`.
3. من الترمنال داخل `academy`: `python3 build.py` (بيبني الموقع من جديد).
4. `python3 tests/test_academy.py` (لازم تشوف OK).
5. افتح `dist/en/index.html` في المتصفح وشوف التعديل.
للتراجع: `git checkout -- academy/home.py` بيرجع الملف لآخر نسخة محفوظة.
