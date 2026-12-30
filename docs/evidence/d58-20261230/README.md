# D58 evidence — shell/home/lesson coherence (2026-12-30)
Owner screenshot 18:01 production /app/profesor/: sidebar empty-looking,
raw language boxes, theme menu open with all checks, Solicitudes —,
Contrato badge overlapping Salir.
Root causes: profesor/alumnos loaded swm-theme.js without swm-theme.css
(menus raw/open); counts.pending absent when zero; internal badge fixed.
Fixes: theme.css on both pages; closed-by-default menu rules + badge
hidden in design system; badge creation removed; counts default 0;
homepage header actions Entrar/Empezar, nav Niveles/Expresión/Vídeo/
Cómo funciona, internal card labels removed, reserva default B1;
lesson ls-wrap single width/rhythm/bottom nav in design system;
S07 teacher guide expanded from documented structure only.
Header conflict: logo stays far left (canonical LTR), nav centre,
actions far right — logo+actions both far right would collide.
Tests: d58 4/4, D40-D58 78/78, QA html 212/0, check-site 0 hard/72/0.
Browser/Playwright/axe/Lighthouse/screenshots NOT RUN (WebGL policy).
S07 source blockers unchanged: reading ~26 words Q1/Q4/Q6, clip
minutes/literal phrases, bank source, real audio.
