# Pass 3 — Visual QA (2026-12-30, local only)

Screenshots: `~/workspace/your_files/swm-pass3-learning-20261230/`
51 PNG + `manifest-after.json`. Routes: sesiones, sesiones B1.1, sesión
06 overview, S06 sections 01–07, S01 lesson, panel, aprendizaje,
mis-tareas, progreso, repaso, calendario, notificaciones, perfil,
teacher + alumnos/calendario/tareas. Widths: 390 all; 360/430/768/1440
for overview, escucha, lectura, panel, teacher. Dark 390: escucha,
lectura, panel, overview, teacher. AR attempt 390: lesson/sesiones/panel
(language control not triggered by harness click — dir stayed ltr;
Arabic pill inside lesson verified separately by click, scoped RTL).
Screenshots were read visually in 3 rounds; defects found and fixed
between rounds (stacked sections, mid-page landing, navy reading slab,
invisible reading title, timer contrast, dark order cards, S01 stepbar).
Existence alone was never treated as pass.

Manifest metrics: horizontal overflow 0/51; duplicate IDs 0; small touch
targets (<44px) 0 on captured routes; page errors 0 in harness.
Axe (wcag2a+wcag2aa, 390px): 0 violations on /sesiones/, /sesiones/b1/b1-1/,
/sesiones/b1/b1-1/06/, S06 #s1/#s4/#s5, /panel/, /app/profesor/
(3 initial contrast nodes fixed: session-num, reading etiqueta, timer).
Click journey (Playwright, 390px): direct #s4 = one section visible +
scrollY 0; reveals closed 29 details/0 open; بالعربي opens scoped rtl;
step click → s5 + hash; back → s4; forward → s5; video replay control
present ×4, minutes labels present; overview journey 7 rows, prev/next
05/07, next click → Sesión 07; panel boot → honest error + retry;
teacher gate honest + retry. All PASS.

NOT RUN / NOT TESTED: signed-in student/teacher interiors (no local
auth); Worker-generated section routes visually (static harness cannot
serve them; composition CSS applied, template unchanged); Lighthouse;
Playwright journey suite; html-validate; 320px width; keyboard-only
walkthrough; real Android device. Console: API 503 by harness design,
external font/YouTube tunnel failures — distinguished, not claimed clean.
Status: IMPLEMENTED + TESTED + VISUALLY VERIFIED locally for the
unauthenticated/rendered surfaces above. NOT OWNER VERIFIED / ACCEPTED.
