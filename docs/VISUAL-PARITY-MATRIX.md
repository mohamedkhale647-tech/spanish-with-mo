# Visual Parity Matrix — Spanish with Mo (D49, 2026-12-30)

Canonical identity wins conflicts: navy `#0F2744`, cream `#FAF8F3`,
gold `#C99A2E`, dark gold text/focus on light `#8A6A1F`, true-black night.
Session palette preserved: `#0E3A6E/#F8F6EF/#C9A227/#33404F`.
Proposed alternate palette and “Build Your Future” are REJECTED/SUPERSEDED.

Single implementation: `assets/swm-design-system.css`, imported first by
`assets/swm-type.css` and `assets/swm-theme.css`, synced to Preview public.
Route coverage measured: 146 HTML = 74 real pages loading type/theme
(therefore D49) + 72 redirect stubs. No route/content/permission changed.

| Route family | Examples | Shared owner | D49 treatment | Visual status |
|---|---|---|---|---|
| Public | `/`, metodo, contacto, preguntas, recursos | type+theme+contract | compact hero/type, 1240 content, cards/buttons/forms/footer tokens | IMPLEMENTED; browser NOT RUN |
| Auth | login/register/forgot/reset/mfa | type+theme+auth | 48px controls, focus/error, logo 40/36, RTL | IMPLEMENTED; browser NOT RUN |
| Student | panel, sesiones, calendario, mis-tareas, progreso, perfil | type+student+theme | nav/active/mobile, cards/KPI/grid, empty states | IMPLEMENTED; browser NOT RUN |
| IA levels/units | niveles, unidades | type+theme+ia | brand/logo, drawer/nav, grid/cards, compact headings | IMPLEMENTED; browser NOT RUN |
| Catalog/sessions | sesiones/** B1.1, es/clase index | type+pages+theme | session cards, status/action hierarchy, mobile grid | IMPLEMENTED; browser NOT RUN |
| Lessons | es/clase/b11-s01…s08 + Worker sections | type+theme+session-shell | reading measure, steps, figure/credit, distinct lesson surface, content unchanged | IMPLEMENTED; browser NOT RUN |
| Teacher/owner | app/profesor, alumnos, rendimiento, tareas, calendario, acceso, herramientas | type+teacher-shell+contract | compact headings, tables/forms/buttons/nav/logo, dark | IMPLEMENTED; browser NOT RUN |
| Placement | es/test-nivel.html | theme | tokens/type/buttons/forms via theme import | IMPLEMENTED; browser NOT RUN |
| Redirect stubs | 72 legacy/upcoming routes | redirect | intentionally not redesigned as destinations | PRESERVED |

Tokens: semantic primary/secondary/accent/background/surface/raised/muted/
text/secondary/border/success/warning/error/disabled/focus; type body 16,
h1 27–38, hero 32–46, h2 21–28, h3 18–21; spacing 4–48; gutter 16–32;
content 1240, reading 74ch, sidebar 272, header 64/60; radius 8/12/16;
icon 20 stroke 1.9; touch 44, control 48; motion 160ms + reduced motion.

Contrast calculated: navy/cream 14.19, ink/cream 11.94,
secondary/white 6.00, dark-gold/cream 4.75, gold/navy 5.84,
white/black 21.00, muted-dark/#0D0D0D 12.96, light-gold/black 12.44.

OSS actual integration: vanilla patterns only — shadcn token/variant model
(MIT), Radix dialog/menu behaviour (MIT), USWDS hierarchy/focus (CC0 code),
Open Props scale idea (MIT), existing inline Lucide-style SVG (ISC pattern;
per-icon provenance still UNVERIFIED). No React/Tailwind/Radix code, CDN,
package, generated image/face, or production dependency added.

Browser evidence: NOT RUN. Playwright launch with
`/opt/meta-chromium/chrome` failed before page creation:
`Hatch WebGL domain policy is required for browser startup`, exit 13.
No before/after screenshots are claimed. Owner PIN/phone measurement pending.
- D49B: homepage method minutes + lesson overview learning-flow infographic + textbook measure/callout/highlight/print layer in same design-system owner; browser NOT RUN.
- D50: one header global search, contextual local filter, connected footer/journey in design-system owner; browser NOT RUN.
