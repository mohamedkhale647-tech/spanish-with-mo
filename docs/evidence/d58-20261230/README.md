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
Preview commit 48c577070ea6f2a4edc0a472affb9b9358866beb, deployment
12728178-f546-4151-828d-5e8b3171f6fc, version
15bdf023-a9c2-4a10-b7fb-3fdfdcf60794 100% 2026-12-30T16:08:04Z, Access 302.
Main commit b11897b26b1be8a41d43dce5503c0e6735ce6a8a, production
deployment 3f4f6cb4-72a6-4a30-822b-de885ca26e52, version
cddfe617-bf1f-4f4b-825c-ba14040ebbe3 100% 2026-12-30T16:10:17Z.
Live: / 200 home-actions marker, /app/profesor/ 401 unauthenticated,
/api/health ok, design-system badge rule served. Rollback: D57 version
2ce3fb7e-66fb-41d4-8a57-181415a8d738. Owner re-measurement pending.
