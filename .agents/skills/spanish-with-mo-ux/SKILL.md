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
4. Rendimiento: una sola hoja `assets/swm-contract.css`, sin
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

7. Core product: leer `docs/CORE-PRODUCT-SKILL.md`, `docs/CAPABILITY-MATRIX.md` y `docs/PROFESSIONAL-SPEC-ARCHITECTURE-ROADMAP.md` antes de producto/capacidades. Copias .agents/.github idénticas: editar ambas o ninguna.

## Brief UX rule (2026-12-29, PROVISIONAL)
Read `docs/BRIEF-EXECUTION-TRACKER.md` + `docs/DEFECT-REGISTER.md` before UI work. Journey before catalog: start → method → received → conversation → levels/course → access → enrollment → FAQ. One primary action, editorial hierarchy, no equal-card dashboard, RTL/mobile/screenshot evidence required.

## IA discovery rule (2026-12-30, PROVISIONAL)
Status PROVISIONAL until Mohamed accepts; owner only APPROVED. Hierarchy Home→Levels→Units→Sessions→Lesson, each destination own URL, no duplicate catalog scroll. Student nav grouped Aprende/Tu curso/Cuenta; mobile primary Inicio/Niveles/Sesiones/Tareas/Más + drawer secondary. Marketing hasta B1, B1.1 active only, others Próximamente, no fake availability/progress/counts. D15 Comunidad naming remains owner decision. Regression: tools/qa.mjs html.ia-redesign-visible; evidence docs/evidence/ia-20261230/.
