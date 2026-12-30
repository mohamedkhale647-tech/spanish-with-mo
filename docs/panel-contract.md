# Panel contract — Spanish with Mo (skill persistente del repo)

> Regla obligatoria: antes de editar el panel, el login o los roles en
> cualquier cambio futuro sobre `main`, lee y respeta este archivo.
> El chat no guarda skills; este contrato sí.
> Flujo permanente: `docs/DEVELOPMENT-PROTOCOL.md` (D40).

## Superficies

- Login: `/login/` — flujo normal de sitio web. Alumno: correo o
  teléfono + botón, sin contraseña ni registro propio. Staff
  (owner/teacher/assistant): correo + contraseña con ojo mostrar/ocultar.
  Google abre el selector de cuentas del dispositivo.
- Panel: `/panel` → gestión de alumnos del profesor.

## Diseño y navegación

- Encabezado único y limpio: logo/nombre, nivel, modo noche/día y
  cerrar sesión, sin huecos raros ni elementos pegados.
- Acciones principales (`Registrar alumno`, `Crear grupo`,
  `Solicitudes`, sesión de hoy) en UN menú desplegable `Acciones`.
- Navegación por vistas/botones: Solicitudes, Alumnos, Roles, Niveles
  (A1–B2, B1 activo), Sesiones, Tareas; test de nivel y grupos
  accesibles desde el panel sin saturar la pantalla.
- Alumnos en tarjetas/íconos compactos, 24 por carga con «Ver más»
  (lazy). Al abrir uno: solo su ficha/acciones en modal dedicado.
- Identidad: blanco/off-white, azul marino, dorado solo como acento;
  noche negro verdadero. Móvil primero (390px, sin scroll horizontal
  ni texto cortado), objetivos táctiles ≥44px, contraste ≥4.5:1.
- Carga ligera: núcleo inicial mínimo (grupos, alumnos, avisos);
  sesiones/tareas/entregas/roles solo al abrir su pestaña. Sin
  re-renders en bucle; cada botón responde con procesando/éxito/error.

## Roles y acceso

- `owner`: Spanish with Mo y cuenta 93, fijos. `student`: cuenta 647
  siempre, salvo cambio explícito en el panel.
- `teacher` / `assistant` se asignan y revocan desde el panel
  (pestaña Roles) con sus grupos, sin tocar código.
- `assistant`: solo sus grupos; bloqueado en pagos, datos sensibles,
  configuración global y gestión de roles (también en servidor).
- D1 es la fuente de verdad; Firebase es solo login. El alumno ve
  solo su nivel/grupo; datos del profesor nunca en pantalla de alumno.

## Firebase

- Inicialización única y protegida en todo el sitio:
  `getApps().length ? getApp() : initializeApp(cfg)`. Nunca un
  `initializeApp` sin guardia: produce
  `Firebase App named '[DEFAULT]' already exists`.
- Ninguna puerta de comprobación cuelga: timeout corto, un solo
  movimiento automático y resultado claro con botón.
- `firestore.rules` del repo es el bloque final para publicar en
  Firebase Console → Firestore Database → Rules.

## Sistema de diseño (tokens propios, sin bundle)

- Librerías/patrones elegidos (2026-12-28): **tokens CSS propios**
  en `assets/swm-design-system.css` (patrón Tailwind sin CDN ni build; `swm-design.css` no existe),
  **iconos SVG inline tipo Lucide/Heroicons** (24×24, stroke 1.8,
  `currentColor`, clase `.swm-icon`; nunca emoji como icono ni
  fuente de iconos), y **modal nativo `<dialog>`** (patrón
  Headless UI/Radix sin JS de librería: foco atrapado, Escape,
  `::backdrop`). Prohibido cargar Tailwind/Headless/Radix por CDN:
  inflan el bundle y duplican estilos que ya existen.
- Espaciado en escala 8: `--swm-s1..s8` = 4/8/12/16/24/32px.
  Radios 12/16px, táctil ≥44px, foco dorado 3px visible,
  contraste ≥4.5:1, texto móvil ≥16px, línea 1.5–1.75,
  `prefers-reduced-motion` respetado.
- Encabezado único: logo/nombre, nivel, modo noche/día y cerrar
  sesión en una fila, sin huecos ni pegados; en móvil el nombre
  del usuario se oculta antes de recortar la búsqueda.
- Navegación por vistas con botones (tablist con `aria-selected`):
  Solicitudes, Alumnos, Roles, Niveles (B1 activo, resto
  Próximamente), Sesiones, Tareas; test de nivel y grupos
  accesibles sin saturar. Una sola vista activa.
- Alumnos: tarjetas compactas, 24 por carga + «Ver más» (lazy);
  ficha solo en `<dialog>` dedicado con sus acciones.

## Consistencia de sesiones/lecciones (Sesión 6 y B1.1)

- Ningún cambio de diseño global puede hacer perder a una sesión
  su layout ni sus iconos: cabecera con logo/nivel/sesión,
  pasos 01–07 con el actual marcado, «Meta de hoy», tarjetas
  numeradas «Qué hacemos aquí, en orden», y los iconos de
  **audio/escucha y lectura** siempre visibles y táctiles ≥44px.
- Libro · Repaso: contenedor ≤1200px, dos columnas 65/35 en
  escritorio y una en móvil, media 16:9 sin desbordar, barra
  Repaso PDF/WhatsApp sin tapar contenido.
- Antes de publicar un cambio en `assets/swm-theme.css` o
  `assets/swm-design-system.css`/`assets/swm-contract.css`, comprobar Sesión 6 y una sesión B1.1
  más (390px y escritorio, día y noche): pasos, audio, lectura,
  vídeo y cierre intactos. Si algo se rompe, se revierte la capa,
  no se parchea encima.

## Matriz de roles

| Rol | Panel | Grupos | Pagos/datos sensibles | Roles | Sesiones |
|---|---|---|---|---|---|
| owner | todo | todos | sí | sí | todas |
| teacher | gestión | asignados/todos según panel | no* | no | asignadas |
| assistant | solo sus grupos | solo asignados | **nunca** | **nunca** | solo sus grupos |
| student | su panel | solo el suyo | solo lo suyo | no | su nivel/grupo |

*teacher sin acceso a configuración global ni gestión de roles;
owner es el único que asigna/revoca roles. La matriz se aplica
también en servidor (Worker/D1) y en `firestore.rules`, no solo
ocultando botones.

## PROHIBICIONES

- No duplicar «Saltar al contenido» visible ni botones (nada de
  `Registrar alumno` o `Salir` repetidos, ni botón flotante de tema).
- No dejar dos `X` en el buscador: una sola, visible solo al escribir.
- No amontonar alumnos ni mostrar «Cargando datos» cuando está vacío:
  estado vacío claro con acción real.
- No repetir parches sin base: causa raíz primero, capa única con
  marca, sin capas pegadas unas sobre otras.
- No tocar Firebase sin avisar qué cambio manual toca en Console
  (Auth, Firestore rules, índices) en el reporte de entrega.
- No inventar datos, métricas, sesiones ni niveles; cero fake.
- No afirmar «en vivo» desde el commit: verificar en el enlace real
  y decir qué no se comprobó (clic de Mohamed = juez final).

## Reconstruccion desde cero (Mohamed, voz 2026-12-28)

- Mohamed no es programador y no explica cada cosa: el agente actua
  como programador con experiencia, lee este contrato y la skill
  antes de editar, y actualiza este archivo con cada comentario.
  Un comentario nuevo manda y sustituye lo anterior si choca.
- Una sola identidad en todo el sitio: mismo menu izquierdo,
  cabecera, colores y busqueda en panel, alumnos, rendimiento,
  tareas, calendario y comunidad. Ninguna pagina con otro diseno.
- Librerias/patrones open source elegidos: tokens CSS tipo
  Tailwind sin CDN, iconos Lucide/Heroicons SVG inline (nunca
  fotos ni emoji como iconos), modal nativo `<dialog>` tipo
  Headless/Radix. Peso medido en cada entrega.
- Panel del profesor ligero: una sola llamada
  `/api/teacher-summary` con datos reales D1 (conteos, niveles,
  actividad 7 dias, atencion, solicitudes, entregas). Nada de
  cargar 11 colecciones Firestore ni formularios duplicados de
  alumnos; eso vive en Gestion de alumnos. Si un dato no es real,
  se quita, no se inventa.
- Busqueda global en la cabecera: escribir «tareas» muestra el
  icono y el resultado y entra directo; buscar un alumno lleva a
  Gestion de alumnos con la busqueda aplicada. Nunca estatica.
- Gestion de alumnos abre en Alumnos (no solo pendientes), sin
  barra «Reconectar / Verificar sesion» permanente: el estado
  solo aparece si hay un error real, con boton Reintentar.
- Modo noche a la derecha en la cabecera, nunca flotando a la
  izquierda ni tapando el menu.
- Si algo manual toca en Firebase o Cloudflare, se dice claro en
  la entrega; nunca afirmar hecho lo que Mohamed debe hacer.

## v3 visible + cache fuerte (Mohamed, 2026-12-28, "todo sale igual")

- Causa de "igual": HTML publico y assets viejos sin `no-cache`
  en todas las rutas (solo `swm-*` css/js), y el v2 se parecia
  demasiado al anterior. Regla: Worker primero en `/*`,
  HTML `no-store`, css/js `no-cache, must-revalidate`, header
  `x-swm-build` y badge visible de version en pantalla.
- Recursos GitHub open source reales aplicados (sin CDN):
  - Open Props — https://github.com/argyleink/open-props (MIT):
    escala de tokens `--size-*`, `--radius-*`, `--shadow-*`.
  - Lucide — https://github.com/lucide-icons/lucide (ISC):
    iconos SVG 24x24 stroke 2, inline, nunca fotos/emoji.
  - Radix Primitives — https://github.com/radix-ui/primitives
    (MIT): patron dialog/menu accesible con `<dialog>` nativo.
  - UI/UX Pro Max — https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
    (MIT): checklist 18b dentro de la identidad de Mohamed.
- Capa `assets/swm-v3.css/js` SUPERSEDED y borrada (no existe): dueño
  único `assets/swm-design-system.css` + `assets/swm-contract.css` +
  `app/teacher-shell.css`. Al renovar se quita la capa anterior, nunca
  old+new pegado ni una hoja que ninguna página carga (D59).

## Contrato de Ingeniería y UX (Mohamed, 2026-12-28, obligatorio)

1. **No prometer ni simular:** nunca decir «ya está en vivo» ni
   «permiso permanente concedido» sin commit real y verificación
   del build/enlace. Built ≠ pushed ≠ live ≠ visto por Mohamed.
2. **Infraestructura:** si un cambio requiere tocar Firebase
   (Auth, reglas, Firestore), Cloudflare Workers/D1 (migraciones,
   secretos) o permisos de escritura en GitHub, detenerse y avisar
   con el impacto exacto antes de afirmar nada. Nunca asumir que
   Mohamed ya hizo un paso manual en Console.
3. **Un solo sistema visual y de navegación:** paleta única
   `#0F2744` marino, `#FAF8F3` crema, `#C99A2E` dorado. Menú
   lateral único con iconos SVG distintos por sección (sin
   iconos-foto ni bloques sueltos). Pulsar una sección o un nivel
   A1–B2 navega o actualiza el estado real con un solo render:
   cero duplicados, cero HTML viejo encima del nuevo.
4. **Rendimiento y búsqueda viva:** eliminar scripts/estilos
   duplicados y cargas pesadas del Panel del profesor. Una sola
   hoja de contrato `assets/swm-contract.css` (sustituye
   design + shell-v2 + v3). El buscador filtra y muestra
   resultados/accesos directos (escribir «tareas» lleva a
   Tareas), con teclado (flechas/Enter/Escape) y sin quedar
   estático; la consulta se escapa, nunca se inyecta como HTML.
5. **Datos reales y guardas:** no inventar métricas. Sin conexión
   D1/Firebase: estado explícito en pantalla y acciones de
   escritura bloqueadas con `disabled` + `aria-disabled="true"`
   + motivo visible. Los niveles A1/A2/B1/B2 del panel agregan
   conteos reales D1 por prefijo (A1.1→A1, B1.1→B1).
6. **Limpieza y entrega:** borrar/desreferenciar código y capas
   reemplazadas en el mismo cambio; reportar hash de commit,
   archivos tocados, pruebas de carga/navegación (móvil 390 y
   escritorio), qué no se comprobó y pasos manuales de Mohamed.

## Fase 0: shell profesor / flujo alumno (2026-12-30)
- Precedencia: Mohamed > AGENTS.md > DEVELOPMENT-PROTOCOL > SKILL.md >
  este contrato/dominio > trackers. Producción según D59 tras puertas;
  datos/DNS/pagos/debilitar auth/schema/Firebase/secretos, aprobación
  separada. Regla 34 «publicar directo» SUPERSEDED.
- Un solo shell profesor (sidebar/iconos/botones, actual marcado, menús
  cerrados por defecto, tema Día/Noche/Sistema único, Salir a portada
  pública) y un flujo alumno separado (solo su nivel/grupo/tareas);
  datos del profesor jamás en pantalla de alumno. Toda página del shell
  carga CSS+JS de tema juntos (D58: JS sin CSS = menús crudos abiertos).
- Datos reales por API: fallo = error honesto + reintento, nunca cero
  falso (D59); cada control responde procesando/éxito/error exacto.
- Móvil 390px primero, drawer inerte cerrado, sin recorte. Captura de
  Mohamed = criterio de regresión: fila de defecto + guard ejecutable
  de esa ruta/viewport/estado antes de cerrar. Logo solo el original
  (`assets/logo-mo.png`), nunca globo/burbuja/icono genérico.
