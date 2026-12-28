# Panel del profesor en móvil — 2026-12-28

Queja de Mohamed (captura en el teléfono): menú azul tapando la pantalla,
toast «Procesando: Modo noche» tapando elementos del menú y contenido
recortado. Causas reales encontradas en el código:

1. `#panelStatus` era `position:sticky;z-index:60`, por encima del menú
   (z30/40), y el handler global de botones disparaba «Procesando» también
   al pulsar Modo noche, idioma y el propio burger.
2. El botón Modo noche caía dentro del `nav` del menú lateral en
   `/app/profesor/` (sin `.top`, el host de reserva era `nav`).
3. `.shell.closed .side{transform:none}` abría el menú al cerrarlo en
   `app/teacher-shell.css`, y el menú no dejaba franja visible para cerrar.
4. Toast de alumnos/calendario con `z-index:90`, sobre el menú.

## Medidas aplicadas (ui-ux-pro-max dentro de la identidad)
- Menú móvil: `width:min(320px, calc(100vw - 56px))`, z80, cerrado con
  `visibility:hidden`; a 390px = 320px de menú + 70px de velo visibles.
- Velo `.swm-scrim` z70 para cerrar tocando fuera; `aria-expanded` en el
  burger y Escape cierra (`app/teacher-shell.js`).
- Toast/status z20 en profesor, alumnos y calendario: bajo el menú siempre.
- Modo noche/idioma/burger/velo excluidos del «Procesando».
- Botón día/noche: barra superior o junto al burger, nunca en el menú;
  táctil >=44px también en móvil.
- Contenido: padding 16px, escala 8pt, una columna, `overflow-x:clip`,
  rejillas `minmax(0,1fr)`, inputs 16px/48px, safe-area en toast y menú.
- Caché: `teacher-shell.css/js?v=20261228-panel-movil` en las 7 páginas
  del profesor; `swm-theme.*` y `teacher-shell.js` ya van `no-cache`.

## Comprobado / no comprobado
- `node tools/check-site.mjs`: 0 errores duros, 0 enlaces rotos, 6 avisos
  conocidos de minutos de clips. `node tools/audit-buttons.mjs`: 137
  páginas, 0 IDs duplicados, 0 imágenes sin alt, 0 sin viewport.
- Sin navegador en este entorno: la captura visual y el clic con la cuenta
  de Mohamed en su teléfono quedan como comprobación final.
