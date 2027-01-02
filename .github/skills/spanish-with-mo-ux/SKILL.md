---
name: spanish-with-mo-ux
description: Contrato obligatorio de ingenieria y UX de Spanish with Mo. Leer antes de tocar panel, login, sesiones o roles.
---

# Spanish with Mo — UX e ingenieria

Antes de cualquier edicion leer este archivo, `AGENTS.md` y
`docs/panel-contract.md`. Si chocan, manda la decision mas reciente
y explicita de Mohamed y el conflicto se nombra en el informe.

1. No prometer ni simular: nada de «ya esta en vivo» ni «permiso
   permanente» sin commit real y verificacion del build/enlace.
2. Firebase (Auth/reglas/Firestore), Cloudflare Workers/D1
   (migraciones/secretos) o permisos GitHub: detenerse y avisar
   el impacto exacto; nunca asumir pasos manuales hechos.
3. Un solo layout: paleta `#0F2744` / `#FAF8F3` / `#C99A2E`,
   menu lateral unico con iconos SVG distintos (Lucide/Heroicons,
   nunca fotos ni emoji), misma cabecera y busqueda en todas las
   vistas y sesiones. Seccion/nivel A1-B2 navega o actualiza el
   estado real con un solo render, sin HTML viejo encima.
4. Rendimiento: un dueño por responsabilidad (`assets/swm-design-system.css`
   botones/tokens, importado por swm-type+swm-theme; `assets/swm-contract.css`
   contrato/búsqueda), sin
   scripts/estilos duplicados ni cargas pesadas en el panel.
   Busqueda superior viva: «tareas» muestra resultado y entra
   directo, con teclado y consulta escapada.
5. Datos reales D1, cero metrics fake. Sin conexion: estado
   explicito y escritura bloqueada con `disabled` +
   `aria-disabled="true"` + motivo. Resumen por nivel y filtros
   reflejan el estado real.
6. Limpieza en el mismo cambio: borrar/desreferenciar lo muerto
   y duplicado, verificar que cambiar de nivel no hace doble
   render, y entregar hash, archivos borrados/modificados,
   pruebas movil/escritorio y pasos manuales si aplican.

7. Core product: `docs/CORE-PRODUCT-SKILL.md`/`CAPABILITY-MATRIX.md`/`PROFESSIONAL-SPEC*` NO existen en el repo; no citarlos como gobernantes. Precedencia Fase 0: Mohamed > AGENTS.md > DEVELOPMENT-PROTOCOL > SKILL.md > dominio > trackers. Editar solo `.agents/skills/**`; `.github/skills/**` es espejo generado (`node tools/sync-skills.mjs`). Logo solo el original, nunca globo/burbuja. Captura de Mohamed = criterio de regresión con guard ejecutable.

## Brief UX rule (2026-12-29, PROVISIONAL)
Read `docs/BRIEF-EXECUTION-TRACKER.md` + `docs/DEFECT-REGISTER.md` before UI work. Journey before catalog: start → method → received → conversation → levels/course → access → enrollment → FAQ. One primary action, editorial hierarchy, no equal-card dashboard, RTL/mobile/screenshot evidence required.

## IA discovery rule (2026-12-30, PROVISIONAL)
Status PROVISIONAL until Mohamed accepts; owner only APPROVED. Hierarchy Home→Levels→Units→Sessions→Lesson, each destination own URL, no duplicate catalog scroll. Student nav grouped Aprende/Tu curso/Cuenta; mobile primary Inicio/Niveles/Sesiones/Tareas/Más + drawer secondary. Marketing hasta B1, B1.1 active only, others Próximamente, no fake availability/progress/counts. D15 Comunidad naming remains owner decision. Regression: tools/qa.mjs html.ia-redesign-visible; evidence docs/evidence/ia-20261230/ (NOT FOUND in repo at D80.1 audit).

## UX repair + catalog rule (2026-12-30, PROVISIONAL)
Public route nav vs in-page journey anchors must look different («En esta página» label); mobile public header = menu drawer + brand + Entrar + icon lang/theme; student mobile nav icon+label Inicio/Niveles/Sesiones/Tareas/Más, secondary in drawer; floating Repaso bar above bottom nav, never covering it. Regression html.ia-redesign-visible (ux2 markers); evidence docs/evidence/ux-repair-20261230/ (NOT FOUND at D80.1 audit). Activity/game UX rules: docs/RECURSOS-GITHUB.md §Catálogo permanente (objective first, 390px, keyboard/screen-reader, feedback states, no decorative answers).

## E2E UX rule (2026-12-30, PROVISIONAL)
Sidebar escritorio colapsable a iconos (persistente, aria-expanded,
title por destino), 272px expandido; móvil drawer + bottom nav sin
cambio. Ruta visible 1 Niveles → 2 Unidades → 3 Sesiones con
aria-current="step". Titulares Latin Newsreader, árabe Tajawal +
IBM Plex Sans Arabic texto; especificidad real, nunca `:where` contra
regla global `*`. Botones un sistema D80/D80.1 (owner `assets/swm-design-system.css`:
primary/gold/secondary/ghost/success/danger, 48px, sm 44px, lg 54px,
disabled honesto, dark attr `data-swm-theme` only), iconos Lucide SVG
16/20/24 stroke 2. Evidence
docs/evidence/e2e-20261230/ (NOT FOUND at D80.1 audit); regression html.e2e-ux-20261230.

## Mandatory execution rule (2026-12-30, PROVISIONAL)
Preview public/ se genera entero con tools/sync-preview-public.mjs,
incluidas las 8 sesiones B1.1 es/clase/ (S06 sola = 404 en las demás).
Drawer cerrado = inert+aria-hidden+visibility+scrim+scroll-lock+foco;
cerrado visual sin inert sigue alcanzable por teclado. Catálogo
RECURSOS-GITHUB §M cierra filas ausentes; filas 1-16 SUPERSEDED donde
choquen. Regression html.mandatory-20261230. D26.

## Critical lesson sections (2026-12-30, PROVISIONAL)
Overview /sesiones/b1/b1-1/0N/ with 7 real links; each section own
URL rendering only its content (Worker extraction from es/clase/).
Hash display:none switching is not a page. D27.

## Critical continuation (2026-12-30, PROVISIONAL)
Teacher app/* must sync into public/ (else Preview 404, D28);
synthetic teacher API labelled de prueba, writes never persist.
aria-current+.on move together (exact > longest prefix).

## Owner contract re-sent 2026-12-31 (verbatim source: custom skill spanish-with-mo-ux, sha256 a288bac8)
1. One App Shell/shared navigation: `#0F2744`/`#FAF8F3`/`#C99A2E`; fixed sidebar, unique Lucide-style icon per function (patterns only, no heavy package), `overflow-y:auto` so «Salir · Cerrar sesión» never clips; NO duplicated buttons (`Libro · Repaso`, language, theme Día/Oscuro/Sistema); changing `levelCode` (12 niveles · A1.1 a B2.3, no C1/C2) or `groupId` updates global state once, idempotent rendering, no stale HTML stacked.
2. One page = one function, zero stacking: `/app/profesor/` only 4 KPIs + 6 access cards to dedicated routes; `/app/alumnos/` only students/groups/solicitudes/manual-save cards; `/app/calendario/` only monthly calendar + Zoom + per-group session control (starts at 0 with no data); `/app/tareas/` only tasks/submissions/correction; `/app/rendimiento/` only grades/attendance/level summary; class page clean header, 7 synchronised steps, grid without overflow, bottom bar never covering content.
3. Real data + explicit guards: never invent metrics, no infinite loaders; missing D1/Firebase connection or permission => `disabled` + `aria-disabled="true"` + clear tooltip/reason, still visibly answering the user (no silent dead buttons).
4. Infrastructure: before touching Firebase Auth/rules, Cloudflare Workers/D1, secrets, or GitHub permissions, stop and ask Mohamed explicitly. Delete replaced files/code in the same commit; report hash + touched paths. Deletion = proven duplicates/replaced code only (preserve-fundamentals rule); inventory what was deleted and where its function lives now.
Named conflicts: contract class route `/es/clase/<slug>/` vs canonical session routes `sesiones/b1/b1-1/0N/...` — never break/rename existing routes or Firebase Auth; apply class-page criteria to canonical routes. `levelCode` includes B2.x internally; public homepage must not advertise B2 (hasta B1) unless Mohamed decides.
