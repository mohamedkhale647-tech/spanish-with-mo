# Organización de referencia de sesiones (Mohamed, 2026-12-27)

Captura de referencia: Sesión 6 en modo día. Es la organización obligatoria
para toda sesión nueva A1, A2 y B1, igual o mejor, nunca peor ni pegada.
Implementación viva: capa única `swm-organizacion-referencia-20261227` en
`assets/swm-theme.css` (sustituye las capas calma/logo/escala-errores).

## Orden fijo de la pantalla de sesión

1. **Cabecera blanca**: logo original encajado (52px, `object-fit:contain`,
   sin recorte ni deformación) + «Spanish with Mo» y debajo, en pequeño,
   nivel · sesión · título (p. ej. `B1.1 · SESIÓN 6 · QUIERO QUE…`).
2. **Acciones a la derecha**: Presentar (marino, principal) · Panel ·
   بالعربي · Libro · Repaso. Cápsulas redondeadas, ≥44px, envuelven en móvil.
3. **Fecha y actualización**: cápsulas «Fecha de sesión: DD/MM/AAAA» y
   «Actualizado: HH:MM:SS», fecha real al empezar la clase, nunca pendiente.
4. **Modo noche e idioma** (Español ▾) a la derecha, debajo de las acciones.
5. **Pasos 01–07 en cápsulas** con su tiempo (15/30/15/20/25/10/5 min):
   inactivos blancos con borde suave, **activo marino** con texto blanco y
   línea dorada inferior. En móvil, fila deslizable sin recorte.
6. **Línea PASO**: `PASO 01 DE 07 · B1.1 · SESIÓN 6 · 15 MINUTOS` en dorado.
7. **Título de la sección** grande en marino (Escucha, Gramática…).
8. **Cápsula Meta de hoy**: fondo crema suave, borde dorado izquierdo,
   una frase corta con el ejemplo final entre comillas.
9. **Barra marino «Qué hacemos aquí, en orden»** con subtítulo
   «Toca un bloque y vas a esa parte.»
10. **Tarjetas numeradas limpias** en rejilla: círculo marino con el número,
    título en negrita y una línea corta; una columna en móvil 390px.
11. **Abajo, centrados y sin tapar contenido**: botón marino
    «⬇ Repaso PDF: descargar actividades» (PDF real) y botón blanco
    «Compartir con Mo por WhatsApp» con su texto visible. Nunca barra
    sticky/fija que cubra tarjetas, nunca botón vacío.

## Reglas que acompañan

- Colores solo blanco/marino de Mohamed (dorado solo acento puntual);
  noche negra real legible, cero blanco sobre blanco en pasos, temporizador
  y tarjetas. Árabe solo tras «بالعربي». Notas del profesor fuera de la
  pantalla del alumno. Sin scroll horizontal ni recorte en 390px/768px/
  escritorio. Footer intacto. Nada de capas duplicadas old+new: al renovar,
  se quita la capa anterior y se deja una sola limpia con los mismos colores.
- Antes de construir A1/A2/B1 se lee esta organización y la escala de
  errores `docs/ESCALA-ERRORES-2026-12-27.md`; después se comprueba punto
  por punto contra la captura y se dice qué coincide y qué no.

## Libro · Repaso — Paso 4 (Mohamed, 2026-12-27, regla permanente)

Estándar permanente para todas las clases y sesiones actuales y futuras
de A1 a B1+ al generar o actualizar la vista «Libro · Repaso»:

1. Contenedor principal centrado y espacioso:
   `max-width: 1200px; margin: 0 auto; padding: 0 24px;`, aprovechando
   todo el ancho, sin espacios vacíos laterales ni elementos apretados
   en vertical.
2. Dos columnas Grid/Flexbox responsivas (izquierda ~65%, derecha ~35%,
   `gap: 24px`), colapsando a 1 columna en móvil:
   - Izquierda: tarjeta 2 «Cinco expresiones para la escena» con sus
     bloques de vocabulario en fila
     (`display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px;`);
     tarjeta 3 Comprensión Auditiva enmarcada 16:9 estable con controles
     integrados debajo sin desbordar; tarjeta 4 Entrenamiento
     «Quiero que…» (en cada sesión, su entrenamiento equivalente).
   - Derecha: tarjeta 5 «Ahora habla tú» (actividad oral, pregunta
     interactiva, botón «Ver respuesta esperada» y pequeña foto de
     contexto) y caja de acceso rápido «Ver el reto de hoy en 07 Cierre».
3. Espaciado consistente `gap: 24px` / `margin-bottom: 24px`. En modo
   libro se elimina/oculta el panel de profesor (Tu sesión, cronómetro
   y barras de clase).
4. `padding-bottom: 80px` para que los botones «Repaso PDF» y
   «WhatsApp» nunca tapen texto ni tarjetas al hacer scroll.
5. Colores de marca idénticos: `#0F2744`, `#FAF8F3`, `#C99A2E`.
   Firebase Auth, Cloudflare Workers y redirecciones intactos.
6. Implementación viva en Sesión 6: capa única
   `swm-libro-repaso-paso4-20261227` en `assets/swm-theme.css`.

## Libro Digital en todas las sesiones (Mohamed, 2026-12-27)

Regla permanente y obligatoria para A1/A2/B1+ y sesiones actuales:
vista de alumno Libro · Repaso por defecto, sin panel de clase,
temporizador, barras de progreso de minutos ni «Iniciar la clase»;
cabecera compacta Ver Índice · Modo noche · selector de idioma ·
Libro · Repaso, panel de profesor separado; Meta de hoy arriba;
`padding-bottom` amplio para que PDF/WhatsApp no tapen tarjetas ni
texto. Escritorio: contenedor centrado `max-width:1200px`, dos columnas
65% principal (vocabulario en fila/rejilla, audio/vídeo 16:9 con
controles integrados sin desbordar, entrenamiento) y 35% lateral
«Ahora habla tú» con respuesta esperada y acceso rápido al
cierre/reto. Móvil primero: una columna, `width:100%`,
`max-width:100%`, `overflow-x:hidden`, tarjetas e imágenes 16:9,
botones táctiles con buena separación, sin recorte y barra inferior
sin tapar el último bloque. Colores `#0F2744` · `#FAF8F3` · `#C99A2E`.
Capa viva `swm-libro-digital-todas-20261227` en `assets/swm-theme.css`
y cabecera en `assets/swm-theme.js`; Firebase Auth, Cloudflare Workers
y redirecciones intactos.
## Libro · Repaso layout equilibrado (Mohamed, 2026-12-27, permanente)

Regla obligatoria A1/A2/B1+ al generar o actualizar sesiones. Capa viva
`swm-libro-layout-20261227` en `assets/swm-theme.css` y clase
`.container-libro` aplicada en `assets/swm-theme.js`.

- Colores y tarjetas: navy `#0F2744`, gold `#C99A2E`, cream `#FAF8F3`,
  tarjeta blanca `#FFFFFF`, borde `#E2E8F0`, radio `12px`; fuente
  Inter/system sans legible.
- Contenedor: `.container-libro{max-width:1200px;margin:0 auto;
  padding:0 24px}`, centrado con márgenes laterales cómodos en
  escritorio, sin estirar de borde a borde ni huecos muertos.
- Cabecera compacta: Ver índice · Modo noche · Español / بالعربية ·
  Libro · Repaso, con metadatos del alumno. En modo alumno se ocultan
  panel de profesor, cronómetro, Iniciar la clase, «01 · Escucha ·
  15:00» e indicadores de presentación.
- Escritorio dos columnas 65/35, `gap:24px`: izquierda «Qué hacemos
  aquí, en orden» en 6 tarjetas `repeat(6,1fr)` `gap:12px`, Primera
  escucha 16:9 con controles y notas debajo, Vocabulario clave en 3
  tarjetas `repeat(3,1fr)` `gap:16px` con foto y frase; derecha
  tarjetas 4 Pedir con condición 30s, 5 Comprender el mensaje 40s y
  6 Reaccionar 30s con «Ver respuesta esperada».
- Móvil `@media (max-width:1024px)`: una columna, `width:100%`,
  tarjetas/imágenes/audio proporcionales 390-768px, `overflow-x:hidden`
  y `padding-bottom:96px` para que Repaso PDF + WhatsApp nunca tapen
  contenido.


## Auditoría sesión en vivo (Mohamed, 2026-12-27, permanente)

Capa viva `swm-sesion-viva-audit-20261227` en `assets/swm-theme.css`
y `assets/swm-theme.js`, heredada por Sesión 6 y todas las sesiones
A1/A2/B1+; paleta `#0F2744` · `#FAF8F3` · `#C99A2E`; Firebase Auth,
Cloudflare Workers y rutas intactos.

- Topbar sin duplicados: un solo CTA «Libro · Repaso» con estado
  activo (`aria-pressed="true"`); si la sesión trae el suyo
  (`#botonPdf`), el inyectado se elimina. Idioma
  «Español / بالعربية» y «Modo noche» en un grupo
  `.swm-controles-topbar` con `aria-pressed`, sin saltos de línea.
- Selector 01 Escucha–07 Cierre: `role="tablist"`, enlaces
  `role="tab"` con `data-step="s1..s7"`, sincronizados con
  `IntersectionObserver` y `hashchange`; `aria-current="step"` y
  fondo `#0F2744` solo en el paso visible. Cada sección es su propia
  página y el menú siempre visible.
- Cuerpo en `.libro-shell{max-width:1200px;margin:0 auto;
  padding:24px 24px 116px}`. «Qué hacemos aquí, en orden» en 6
  tarjetas `repeat(auto-fit,minmax(170px,1fr))`; badge
  «EMPIEZA AQUÍ» con `overflow:hidden`, nunca invade el título.
  Escritorio >=1024px dos columnas 65/35; móvil una columna con
  `overflow-x:hidden`.
- Guardas: «Repaso PDF» valida blob/URL antes de habilitarse; si
  falla, `aria-disabled="true"` y mensaje visible, nunca fallo
  silencioso. `padding-bottom` suficiente y barra flotante compacta
  si tapa el destino al hacer scroll a `#s3`.


CSS exacto de Mohamed (2026-12-27): `.libro-shell` 1200px,
`padding:24px 24px 116px`, `overflow-x:hidden`; `.steps-strip`
`repeat(7,minmax(0,1fr))` gap 10px y `[aria-current="step"]`
`#0F2744`/`#FAF8F3`; `.order-grid` `repeat(6,minmax(0,1fr))`
gap 12px; `.order-card` relative, min-width 0, blanco, borde
`#E2E8F0`, radio 12px, padding 16px; `.order-badge` inline-flex
gap 6px, fondo `#C99A2E`, texto `#0F2744`, 11px/700, padding
2px 8px, radio 999px, margin-bottom 8px; móvil <=1024px steps y
order en 2 columnas; `.floating-dock.is-hidden` opacity 0,
pointer-events none, translateY(16px).

## Interacciones premium en sesiones (D79, 2027-01-01)
Toda sesión nueva A1/A2/B1 hereda el motor central
`assets/swm-interactions.js` y sigue
`.agents/skills/swm-premium-ui-interactions/SKILL.md`: squash en
toggles/chips, tab pill en navegación de pasos, button-to-progress solo con
resultado real del servidor, skeleton solo en listas asíncronas reales,
menú/búsqueda mejorados donde ya existen. Prohibido tilt/magnetic en
lectura/escucha/conversación/evaluación y validar respuestas abiertas
automáticamente. Cada elemento interactivo declara propósito, estados,
teclado, táctil, error y criterio de aceptación.
