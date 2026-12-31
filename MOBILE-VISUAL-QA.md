# Mobile Visual QA (2026-12-30)
Before: ~/workspace/your_files/swm-batch0-baseline-20261230/ (48 PNG + manifest.json)
After:  ~/workspace/your_files/swm-mobile-after-20261230/ (55 PNG + manifest.json)
Coverage after: 19 routes × 390×844 + 1440×900 light ES; 360×800 + 430×932 + dark 390 on home/login/sesiones/S06/profesor; AR RTL home+sesiones 390 via site control. Overflow matrix 360/390/430/768/1024/1440 × 6 routes: all 0px.
Inspected by eye: home 390 (header was clipped brand right → logo left, actions right, clean), login 390 (logo renders, full-width actions), sesiones 390, S06 lesson 390 (steps strip, goal chip contrast), home AR RTL (mirrored, overflow 0).
axe (390, wcag2a/aa/21aa): home 0, login 0, sesiones 0, mis-tareas 0, profesor 0, S06 0 violations. Incomplete (not pass): aria-prohibited-attr + color-contrast on home/sesiones/S06.
Touch: 0 buttons <44px across 19 routes at 390 (449 buttons measured incl. 303 lesson).
Limits: unauthenticated local static serving; external fonts/Firebase blocked in sandbox (fallback fonts); teacher/student signed-in screens NOT TESTED; Worker-generated lesson pages NOT TESTED at runtime.
