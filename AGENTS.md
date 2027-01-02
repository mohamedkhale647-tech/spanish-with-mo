# AGENTS.md — Reglas vinculantes de Spanish with Mo

Este archivo obliga a **cualquier AI agent** (y a cualquier persona) que trabaje en
este repositorio. Si una instrucción de una tarea contradice estas reglas, gana la
decisión más reciente y explícita de Mohamed, y el conflicto se nombra en el
informe en vez de seguir ambas.

## Precedencia y Fase 0 (2026-12-30, manda sobre texto anterior que choque)
Orden único: **decisión explícita más reciente de Mohamed > `AGENTS.md` >
`docs/DEVELOPMENT-PROTOCOL.md` > `docs/SKILL.md` > documentos de dominio**
(`docs/panel-contract.md`, `docs/DESIGN_SYSTEM.md`, `docs/ARCHITECTURE.md`,
`docs/DATA_CONTRACTS.md`, `docs/ROUTES_AND_NAVIGATION.md`,
`docs/PROJECT_CONTRACT.md`) **> trackers/registros** (REQUIREMENTS,
BRIEF, DEFECT, LESSONS, REGRESSION, LEDGER, RECURSOS) **> evidencia**.
Un tracker nunca autoriza lo que un nivel superior prohíbe; una regla vieja
con fecha anterior no revive por estar escrita más abajo. Conflicto = se
nombra en el informe y se sigue el nivel superior, nunca ambas.
Skills: `.agents/skills/**` es la única copia canónica editable;
`.github/skills/**` es espejo generado por `node tools/sync-skills.mjs`
(nunca editar a mano; `--check` drift=0 obligatorio).

## Protocolo permanente (D40, 2026-12-30)
Antes de cualquier tarea leer enteros: este archivo +
`docs/DEVELOPMENT-PROTOCOL.md` + `docs/SKILL.md` + skill(s) aplicables de
`.agents/skills/` + `docs/LESSONS-LEARNED.md` + `docs/DEFECT-REGISTER.md` +
`docs/REGRESSION-TEST-MATRIX.md` + `docs/CHANGE-LEDGER.md` +
`docs/RECURSOS-GITHUB.md` + contrato de dominio de la superficie tocada.
Defecto nuevo = campos completos + regression test + actualizar los 4
registros en el mismo batch. NOT RUN/SKIPPED nunca es PASS;
IMPLEMENTED ≠ TESTED ≠ PUSHED ≠ DEPLOYED ≠ VERIFIED ≠ OWNER VERIFIED ≠
ACCEPTED; solo Mohamed marca los dos últimos.

## Límites de producción vigentes (D59, 2026-12-30)
La regla 34 «publicar directo» está **SUPERSEDED** (ver su texto corregido).
Vigente: trabajo en rama Preview; despliegue a producción **autorizado tras
pasar las puertas** (tests de regresión del alcance + QA + diff revisado +
rollback identificado + verificación de la versión servida), sin pedir de
nuevo permiso para ese despliegue ya autorizado. Esa autorización NO cubre:
datos de producción/estudiantes, DNS, pagos, debilitar auth/Access/roles,
schema/migraciones D1, reglas Firebase, secretos, servicios externos/de
pago, ni el sitio Surge vivo: cada uno exige aprobación explícita separada
de Mohamed con impacto exacto. Preview sintético (worker/datos/PIN) nunca
entra en producción; reconciliar archivo a archivo, nunca merge ciego.
Datos reales por API real (Worker/D1): cero métricas fake, cero «0» falso
si la API falla (error honesto + reintento), escritura bloqueada sin
conexión. Móvil primero: 390px sin scroll horizontal ni recorte, táctil
≥44px, drawer cerrado inerte. Auth/privacidad: alumno solo lo suyo, datos
del profesor nunca en pantalla de alumno, assistant solo sus grupos (sin
pagos/datos sensibles/roles), visitante solo público; la puerta es el
servidor, ocultar un botón no es seguridad.
**Defecto de captura de Mohamed = criterio de regresión**: cada captura
suya se convierte en fila de defecto (ruta/viewport/esperado/actual) +
guard ejecutable que reproduce ese estado exacto antes de cerrar; «se ve
bien en local» no cierra una captura. Logo: solo el original de Mohamed
(`assets/logo-mo.png`, object-contain, sin recorte circular); prohibido
sustituirlo por globo/burbuja/icono genérico o redibujarlo.

## Modelo y fuentes

1. **El modelo es la escala de sesiones y la Sesión 6 de B1.1** («Quiero que…»).
   Antes de construir o publicar cualquier sesión o sección, compárala sección
   por sección con ese modelo y di en una línea por sección qué falta. Ninguna
   sección se da por terminada por debajo del suelo medido del modelo; lo que no
   existe en el modelo cuenta como pendiente, no se salta ni se inventa.
2. **Contenido solo de fuentes documentadas**: Documento Maestro, modalidad de
   *Gramática de uso*, modalidad de *Viva el Vocabulario*, CEFR/PCIC, y el
   material de Mohamed. No inventes contenido, niveles, sesiones, números,
   transcripciones, clips, minutos, frases literales ni traducciones al árabe.
   No copies textos protegidos de los libros; sigue su modalidad simplificándola.
   Lo que falta se marca **pendiente**.
3. **Una sesión cada vez.** No construyas la siguiente sin orden de Mohamed y sin
   su medición de la anterior. Dentro de la sesión autorizada, termina sin
   preguntar entre secciones.
4. **Borra lo viejo antes de actualizar.** Nada de capas duplicadas, páginas
   dobles ni botones que salten a páginas viejas. Borrar la capa duplicada nunca
   significa borrar su función: cada fundamental sigue visible o se dice dónde
   se movió.

## Estructura de cada sesión

5. Cada una de las 7 secciones (01 Escucha · 02 Gramática · 03 Vídeo ·
   04 Vocabulario y lectura · 05 Conversación · 06 Práctica · 07 Cierre) es
   **su propia página/ruta**, con su entrada en el menú, la actual marcada y
   enlaces «← Anterior» / «Siguiente →». Nunca una página larga con scroll ni
   anclas `#s1…#s7`. En vista previa, un solo artefacto con rutas hash
   `#/01-escucha…#/07-cierre`.
6. **Paso 0**: cada sesión abre con un repaso de 2 minutos de la sesión anterior
   real y hace reutilizar su estructura dentro del habla nueva. Cada clase
   termina con un reto que la siguiente recupera.
7. **04 Vocabulario y lectura, siempre solo tres cosas**: texto íntegro de libro
   en un bloque como libro, con highlight y la gramática de la sesión aplicada
   dentro; después preguntas; al final el banco de palabras. Nada más ahí.
8. **Banco de palabras organizado**: palabra + significado + modelo, filtros, y
   fotos que coinciden con la palabra. Si una foto no coincide, tarjeta de
   texto o foto nueva verificada, nunca una foto decorativa que no ilustra.

## Respuestas, árabe y separación alumno/profesor

9. **Respuestas correctas equilibradas entre A/B/C** (aprox. tercios). Nunca
   siempre A ni siempre la primera opción. Al mezclar opciones, la clave y la
   letra en el texto de corrección se actualizan con la misma respuesta.
10. Toda respuesta oculta es concluyente: modelo exacto listo para clase, una
    línea «Por qué», «Empieza así», apoyo «¿No puedes responder?» y árabe solo
    dentro de «بالعربي». Estado inicial limpio: todo el apoyo cerrado.
11. **Árabe tras botón** dentro de la sesión; sin inglés visible salvo la marca.
    Excepción: el reto «¿Cómo lo dirías…?» empieza en árabe con botón
    «Convertirlo a español →» (4 por sección en 01/02/03/05/06/07, 0 en 04).
12. Separación estricta alumno/profesor: guía de Mohamed, notas y tiempos nunca
    en la pantalla ni en el enlace del alumno; documento aparte. La etiqueta
    visible es «Ver respuesta esperada», sin su nombre. No toques un texto que
    Mohamed haya fijado. Nunca escribas «certificable».

## Vídeo, fotos y audio

13. **Vídeos reales y variados, de nivel**: entrevistas/conversaciones reales
    donde una persona cuenta su historia y usa la gramática de la sesión.
    Nunca canales de enseñanza de español, títulos en inglés ni explicaciones
    de gramática. Cada URL se verifica (oEmbed) antes de entrar. Cabecera:
    «Clip N · tema» pequeño, título real grande, entrevistado/canal pequeño.
    Minuto exacto y frase literal verificados en subtítulos, o marcados
    pendientes («DESDE EL INICIO») sin inventar. Nunca quites
    «↺ Repetir el fragmento». Minutos, no segundos.
14. **Fotos reales licenciadas que coinciden con el texto**, únicas en el
    bloque, con crédito «Foto: Nombre · Pexels» y autor cierto, o tarjeta de
    texto. Nada de imágenes generadas ni rostros humanos generados.
15. **Audio real de Mohamed y su equipo.** No hagas el audio ni digas que está
    hecho. La voz del navegador es solo un respaldo temporal etiquetado. La
    línea escrita coincide con la voz que se oye, o se marca pendiente.

## Conversación y doble versión

16. Conversación con meta clara y método exacto **preguntar · escuchar y
    resumir · responder**: modelo de 30 segundos, 3 frases propias escritas
    antes de hablar, dos turnos de 2 minutos con dos preguntas y resumen del
    que escucha, corrección después del turno (3 errores, sin nombres), salida
    de 3 frases corregidas + grabación de 1 minuto. Sin teatro.
17. **Doble versión desde la misma fuente**: (a) web interactiva para la clase
    en vivo y el repaso; (b) **e-book PDF imprimible** por sesión (A4, foco,
    palabras con foto, gramática, lectura con highlight, ejercicios, frases de
    conversación y repaso final con fotos/highlight). Las dos versiones salen
    del mismo contenido; nunca divergen ni se duplica el contenido a mano.
    **Estándar e-book vivo (orden de Mohamed, 2026-12-26, modelo S1 v2):**
    portada visual con foto real acreditada, título grande, foco en una frase
    y «al final puedo…» (3 capacidades); bloques grandes numerados con aire,
    tarjetas e iconos lineales tipo Lucide, highlight amarillo solo en la
    forma clave, fotos reales de la sesión que coinciden con el texto y su
    crédito (si no coincide, tarjeta de texto); caja «بالعربي · افهمها بسرعة»
    en árabe egipcio tras cada bloque clave (foco, gramática, lectura,
    conversación) para repasar después de la sesión, breve y sin traducir
    todo; Paso 0, palabras con foto/ejemplo, gramática usos uno a uno con
    «Ahora tú», lectura destacada con preguntas, conversación con meta y
    frases para hablar, práctica, repaso final de 1 página y respuestas al
    final separadas. Nada de páginas aburridas de solo texto ni texto pegado.
    Este estándar se aplica al construir o rehacer cualquier sesión.
18. Diseño: blanco y azul marino, limpio y con aire, título + una línea cuando
    baste, nada de bloques de texto pegados ni colores alternos sin sentido.
    **Noche negra con escritura blanca legible**; día por defecto. Logo
    original sin redibujar ni recortar. Marca solo «Spanish with Mo».

18b. **UI/UX Pro Max en cada sesión (orden de Mohamed, 2026-12-27).** Antes de
    construir, rehacer o dar por terminada cualquier sesión, aplica como
    referencia obligatoria `nextlevelbuilder/ui-ux-pro-max-skill`
    (https://github.com/nextlevelbuilder/ui-ux-pro-max-skill, MIT) dentro de
    la identidad de Mohamed: blanco, azul marino y tipografía Base44
    (Newsreader/Archivo), sin copiar un diseño ajeno ni instalar el repo.
    Checklist mínimo por sesión y por sección, comparado con Sesión 6:
    contraste ≥4.5:1 en texto normal; foco visible; alt en imágenes;
    objetivos táctiles ≥44×44px con ≥8px entre ellos; cursor pointer y
    feedback al pulsar; texto base legible (≥16px en móvil) y línea 1.5–1.75;
    sin scroll horizontal ni recorte en 390px, 768px y escritorio; rejillas
    que envuelven a una columna en móvil; un CTA principal claro por bloque;
    iconos SVG, no emoji como icono; `prefers-reduced-motion`; noche negra
    legible. Si una regla choca con un texto fijado por Mohamed, con
    `SWM_KEY`/`off()` o con la identidad, gana Mohamed y el conflicto se
    nombra en el informe. La evidencia se muestra en pantalla o con
    `tools/check-site.mjs`, nunca solo con una lista.

18c. **Plugins internos en cada sesión y test (orden de Mohamed,
    2026-12-27).** Antes de construir o rehacer una sesión, un test o una
    tarea con temporizador, voz, preguntas adaptativas o resultado, usa el
    registro único `assets/swm-plugins.js` (`window.SWMPlugins`) en vez de
    reescribir la lógica en cada página: `timer` (cuenta atrás por tarea),
    `recorder` (micrófono, duración, coincidencia de repetición y estimación
    de fluidez; transcripción/juicio final de Mo o Workers AI en servidor),
    `adaptive` (sube con 2 aciertos seguidos, baja con 2 fallos seguidos o
    5 acumulados, resultado por banda/habilidad), `dashboard` (barras por
    habilidad con `textContent`, sin HTML inyectado) e `i18n` (etiquetas
    ES/EN/AR y dirección RTL/LTR; traducción completa en
    `assets/swm-i18n.js`, identidad en `assets/swm-theme.css`). Sin
    servicios de pago, sin claves en el navegador y sin datos de alumnos en
    el plugin: guardar solo vía endpoints propios del Worker/D1. Aplicado
    en el test de nivel (`es/test-nivel.html` +
    `assets/swm-placement.js`); cada sesión nueva que necesite estas piezas
    las reutiliza y lo dice en el informe.

22. **Escala de errores 2026-12-27 (orden de Mohamed).** Antes de construir
    cualquier sesión nueva se lee entera `docs/ESCALA-ERRORES-2026-12-27.md`
    (32 reglas E1–E32 de todos los errores que Mohamed señaló ese día) y
    después de construir se comprueba su checklist punto por punto diciendo
    qué coincide y qué no. Resumen vinculante: nada pegado ni capas
    duplicadas; noche sin blanco sobre blanco en pasos/temporizador/
    tarjetas; ninguna barra sticky tapa contenido y ningún botón vacío;
    Repaso = PDF real, nunca `.txt`; sin bloque de créditos al final
    (crédito bajo cada foto); lectura del test grabada y guardada en D1;
    logo encajado y sin recorte ni scroll horizontal; vídeos variados de
    canales distintos y contenido distinto por sesión; Gramática en
    contexto con Fragmento; Escucha por escenas; Zoom en su cuadrado sin
    fingir SDK; 04 solo texto/preguntas/banco con highlight legible;
    árabe tras botón que abre en ES/EN/AR; sin notas del profesor en
    pantalla del alumno; minutos/frases pendientes sin inventar;
    traducción completa, cero placeholders, login vivo, privacidad por
    cuenta, botones del test conectados y validación real de
    teléfono/Gmail en cliente y servidor.

23. **Organización de referencia de sesiones (orden de Mohamed,
    2026-12-27, captura Sesión 6).** Toda sesión nueva A1/A2/B1 se construye
    con la organización de `docs/ORGANIZACION-REFERENCIA-SESIONES.md`, igual
    o mejor: cabecera logo encajado + Spanish with Mo + nivel·sesión·título;
    acciones Presentar/Panel/بالعربي/Libro·Repaso; cápsulas Fecha y
    Actualizado reales; Modo noche e idioma a la derecha; pasos 01–07 en
    cápsulas con tiempos y activo marino; línea PASO; título de sección;
    cápsula Meta de hoy; barra marino «Qué hacemos aquí, en orden»;
    tarjetas numeradas limpias; y abajo centrados Repaso PDF (PDF real) +
    Compartir con Mo por WhatsApp sin tapar contenido. Implementación:
    capa única `swm-organizacion-referencia-20261227` en
    `assets/swm-theme.css`; al renovar se quita la capa anterior, nunca
    old+new pegado. Noche negra legible, móvil 390 sin recorte, árabe tras
    botón, footer intacto.

24. **Libro · Repaso Paso 4 (orden de Mohamed, 2026-12-27).** Estándar
    permanente A1/A2/B1+ en `docs/ORGANIZACION-REFERENCIA-SESIONES.md`:
    contenedor centrado `max-width:1200px;margin:0 auto;padding:0 24px`;
    dos columnas 65/35 con `gap:24px` que colapsan a una en móvil —
    izquierda expresiones (rejilla `repeat(3,1fr)`, `gap:16px`),
    comprensión auditiva 16:9 con controles sin desbordar y
    entrenamiento; derecha «Ahora habla tú» con «Ver respuesta
    esperada» y foto pequeña más caja «Ver el reto de hoy en 07
    Cierre»; sin panel de profesor/cronómetro/barras en modo libro;
    `padding-bottom:80px` para Repaso PDF + WhatsApp; colores
    `#0F2744`/`#FAF8F3`/`#C99A2E`; Firebase Auth, Workers y
    redirecciones intactos. Capa viva `swm-libro-repaso-paso4-20261227`.

25. **Libro Digital en todas las sesiones (Mohamed, 2026-12-27).**
    Regla permanente A1/A2/B1+ en
    `docs/ORGANIZACION-REFERENCIA-SESIONES.md`: alumno Libro · Repaso
    por defecto sin panel/temporizador/barras de minutos/Iniciar la
    clase; cabecera compacta Ver Índice · Modo noche · idioma · Libro
    Repaso; Meta de hoy arriba; contenedor 1200px, columnas 65/35
    (vocabulario, 16:9 sin desbordar, entrenamiento / Ahora habla tú y
    reto); móvil una columna `width:100%;max-width:100%;
    overflow-x:hidden`, 16:9 y botones táctiles sin recorte;
    `padding-bottom` amplio; colores `#0F2744`/`#FAF8F3`/`#C99A2E`;
    Auth/Workers/redirecciones intactos.

26. **Libro · Repaso layout equilibrado (Mohamed, 2026-12-27).**
    Permanente A1/A2/B1+ en `docs/ORGANIZACION-REFERENCIA-SESIONES.md`:
    `.container-libro` 1200px centrado `padding:0 24px`; colores
    `#0F2744`/`#C99A2E`/`#FAF8F3`, tarjetas blancas borde `#E2E8F0`
    radio 12px, Inter/system sans; cabecera compacta Ver índice ·
    Modo noche · Español / بالعربية · Libro · Repaso; alumno sin
    panel/cronómetro/Iniciar la clase/indicadores; escritorio 65/35
    con orden 6 tarjetas, escucha 16:9, vocabulario 3 tarjetas y
    lateral 4/5/6 con Ver respuesta esperada; móvil <=1024px una
    columna sin overflow-x y `padding-bottom:96px`.

## Verificación e informe

19. Antes de decir «hecho»: comprueba en vivo la pantalla que abre Mohamed,
    clicando botones y rutas, en escritorio y **móvil 390px** sin scroll
    horizontal. Distingue construido / subido / servido en vivo / visto /
    confirmado por Mohamed. La caché no es explicación dos veces sin comprobar
    la versión publicada. Ejecuta `node tools/check-site.mjs` y reporta su
    salida real.
20. Crédito: avisa antes de cualquier etapa estimada en más de 5 puntos del
    límite semanal; sin cifras exactas inventadas. Lotes relacionados en un
    solo commit claro, con los archivos exactos.
21. **Formato de informe obligatorio**:
    - Hecho
    - Archivos exactos
    - Commit
    - Comprobado
    - No comprobado
    - Pendiente / decisión de Mohamed

## Límites

- No toques el sitio vivo de Surge ni cuentas fuera del trabajo aprobado en
  GitHub/Cloudflare. Sin contraseñas ni tokens en el chat.
- No instales ni copies repositorios externos enteros dentro del proyecto, ni
  carpetas `.claude`. Los recursos externos se usan como referencia,
  herramienta de comprobación o fuente de verificación según
  `docs/RECURSOS-GITHUB.md`, respetando su licencia.
- No rompas Firebase Auth, los endpoints del Worker ni la navegación.
- **Puerta obligatoria de evaluación Open Source (Mohamed, 2026-12-28).**
  Antes de añadir, sustituir o cambiar materialmente cualquier librería,
  framework, herramienta de desarrollo o dependencia externa: comprueba si el
  proyecto ya ofrece la funcionalidad necesaria; busca alternativas Open
  Source adecuadas; revisa la documentación oficial y el repositorio oficial;
  verifica compatibilidad de licencia, actividad de mantenimiento,
  consideraciones de seguridad, compatibilidad con el stack existente, estado
  de versión e impacto en bundle/rendimiento cuando aplique; compara al menos
  dos candidatos viables cuando existan alternativas y prefiere las
  capacidades nativas de la plataforma cuando sean suficientes; registra la
  evaluación en `docs/RECURSOS-GITHUB.md` y explica por qué la opción elegida
  es preferible a las alternativas. La aprobación del propietario es
  obligatoria antes de añadir una nueva dependencia de producción, sustituir
  una existente, introducir o cambiar un framework, sistema de build o
  elección tecnológica mayor, o añadir cualquier servicio con coste recurrente
  o por uso. No instales ni implementes una dependencia de producción no
  aprobada. Las herramientas solo de desarrollo también se evalúan y
  documentan, solo se usan dentro del alcance de desarrollo ya aprobado y
  nunca se convierten silenciosamente en dependencias de producción. Si no
  hace falta dependencia externa, documenta que la solución nativa o existente
  es suficiente.
- **Catálogo permanente OSS/externo (Mohamed, 2026-12-30).** El único catálogo
  es `docs/RECURSOS-GITHUB.md` (sección «Catálogo permanente»): antes de cada
  tarea revisar las categorías aplicables (UX/UI, educación español, juegos,
  speaking, audio/STT, comunidad externa, QA), elegir o descartar con motivo
  y evidencia, y actualizar la entrada — nunca crear un catálogo competidor ni
  forzar una herramienta. «Prometedor» nunca es «adoptado»; Discord es externo
  propietario: prohibido crear servidor/invitar/mensajear/bot/permisos/conectar
  sin aprobación explícita de Mohamed. Sin dependencia de producción, framework,
  servicio de pago, claves ni infraestructura nueva sin su aprobación.

27. **Acceso determinista B1.1 (Mohamed, 2026-12-27).** Firebase es solo
    login; D1 (`spanish-dp`) es la fuente de verdad de rol, nivel, grupo,
    estado, sesiones y tareas. Toda cuenta en `TEACHER_EMAILS` entra
    siempre como profesor a `/app/profesor/`; vista alumno solo con
    `?preview=alumno` explícito, nunca por un correo «alumno primero».
    Elegir B1 significa B1.1: alumno `active` exige grupo, el nivel del
    grupo manda sobre el formulario, y solo B1.1 activo con grupo abre
    sesiones B1.1 y tareas de su grupo. Registro, aprobación y entrega
    escrita/audio crean aviso al profesor en D1. Menú alumno mínimo:
    Inicio, Mi panel, Sesiones, Mi perfil, Mis tareas, Notificaciones y
    Configuración. Procedimiento y checklist:
    `docs/ACCESO-B11-ALUMNOS.md`. Sin contraseñas en chat ni en el repo:
    cada alumno crea/recupera su contraseña por el flujo oficial Firebase.

28. **Puerta de servidor y menor privilegio (Mohamed, 2026-12-27).**
    Las 8 sesiones B1.1 y las páginas privadas no son HTML público:
    `assets.run_worker_first` manda esas rutas al Worker, que exige cookie
    HttpOnly con token Firebase verificado + fila D1 antes de servir el
    asset. Profesor verificado abre todo; alumno solo abre sesiones,
    tareas, Zoom, comunidad, chat, IA y avisos si está `active`, con
    `group_id` y nivel efectivo del grupo exactamente B1.1. Pending,
    suspendido, otro nivel o correo sin verificar solo abre su panel,
    perfil y configuración. Visitante no recibe contenido privado ni
    datos personales. Asignar un correo normaliza Gmail/googlemail,
    rechaza duplicados y sincroniza nivel desde el grupo. Formularios
    públicos nunca actualizan ni revelan el estado de una cuenta existente.

29. **Auditoría sesión en vivo (Mohamed, 2026-12-27).** Permanente
    A1/A2/B1+ en `docs/ORGANIZACION-REFERENCIA-SESIONES.md`, capa
    `swm-sesion-viva-audit-20261227`: un solo CTA Libro · Repaso
    activo (si existe `#botonPdf`, el inyectado se elimina); idioma y
    Modo noche en `.swm-controles-topbar` con `aria-pressed` sin
    saltos; pasos 01-07 `role="tablist"`/`data-step="s1..s7"` con
    IntersectionObserver + hashchange y `aria-current="step"` solo en
    el visible; `.libro-shell` 1200px `padding:24px 24px 116px`;
    Qué hacemos `repeat(auto-fit,minmax(170px,1fr))` y badge
    EMPIEZA AQUÍ `overflow:hidden`; escritorio >=1024px 65/35, móvil
    una columna `overflow-x:hidden`; Repaso PDF valida blob/URL o
    `aria-disabled` con mensaje, y barra flotante compacta si tapa
    `#s3`. Paleta `#0F2744`/`#FAF8F3`/`#C99A2E`; Auth/Workers/rutas
    intactos.

30. **Store único nivel/grupo (Mohamed, 2026-12-27).** Todo el sitio usa
    `assets/swm-store.js` (`window.SWMStore`): `levelCode`, `groupId`,
    `d1Online`, `authOk`, `version`, sincronizado con URL query/hash y
    `popstate`. Pulsar una píldora A1.1–B2.3, un grupo o Todos actualiza
    KPI `Sesiones hechas · <LEVEL>`, título de Control de contenido,
    catálogo (0 si no hay sesiones publicadas en D1 para ese nivel; solo
    B1.1 tiene 8) y rutas de apertura. Render idempotente: un solo
    contenedor raíz por vista, reemplazo antes de montar y
    `dataset.bound="1"` sin listeners duplicados. Escritura/exportación
    sin `d1Online` o sin `groupId` se bloquea con mensaje visible.
    Assets `swm-*.js/css` con `Cache-Control: no-cache` desde el Worker.
    Paleta `#0F2744`/`#FAF8F3`/`#C99A2E`; Auth/Workers/rutas intactos.
    No existen carpetas `product/` ni `scale/` en el repo: la escala
    vive en este archivo y en `docs/`.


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

31. **core/site-state.js (Mohamed, 2026-12-27).** `BRAND_PALETTE`
    navy `#0F2744`, cream `#FAF8F3`, gold `#C99A2E`.
    `createSiteStore` clave `swm:state:v1`: URL level/group →
    sessionStorage → initial → B1.1/all; estado `levelCode`, `groupId`,
    `d1Online`, `authOk`, `busy`, `sessionsByLevel`; persistencia
    sessionStorage + `replaceState`; `getState`/`setState`/`subscribe`.
    `bindOnce` con `dataset.bound_<evento>`, `applyActionGuard`
    disabled/aria-disabled/is-guarded/title. `renderLevelCalendar`
    reemplaza hijos limpio: KPI SESIONES HECHAS nivel, ZOOM/Configurar,
    Control de contenido nivel/grupo, bulk y tarjetas con guarda
    canMutate (d1Online+authOk+busy+total+grupo) y vacío
    «Sin sesiones registradas». Mutaciones reales del host contra D1
    (`/api/group-content`), nunca comentarios ni datos inventados.

32. **core/site-guards.css (Mohamed, 2026-12-27).** CSS exacto de
    Mohamed, cargado en todo el sitio desde `assets/swm-theme.js` y
    directo en Calendario: `.swm-kpi-grid`
    `repeat(auto-fit,minmax(220px,1fr))` gap 16px; `.swm-kpi`
    min-width 0, blanco, borde `#E2E8F0`, radio 12px, padding 18px;
    `.swm-kpi-head` flex center/space-between gap 12px min-width 0 y
    su botón `flex-shrink:0` + `white-space:nowrap` (ZOOM/Configurar
    sin solaparse); `.is-guarded` y `[aria-disabled="true"]` opacity
    0.5 y cursor not-allowed. Las KPI heredadas `.kpis`/`.kpi`/`.kpi .t`
    reciben las clases `swm-kpi-grid`/`swm-kpi`/`swm-kpi-head`.

33. **Roles database fijos (Mohamed, 2026-12-27).** OWNER solo Spanish
    with Mo + cuenta 93; cuenta 647 es STUDENT siempre, nunca owner ni por
    variable de entorno. Owner administra todo; student solo sus datos y
    sesiones/tareas/comunidad de su grupo activo; visitante solo público.
    D1 decide estado/grupo/nivel, Firebase identifica con correo verificado,
    y Worker/Firestore/Storage aplican menor privilegio. Rules completas:
    `firestore.rules`, `storage.rules`, `docs/RULES-DATABASE-ROLES.md`.
    Entrada dinámica y profesional: validar campos y explicar cualquier
    dato incorrecto marcando y enfocando el campo, nunca fallo silencioso.


34. ~~Publicar directo (2026-12-28)~~ **SUPERSEDED 2026-12-30 por las
    puertas de rama/Preview y la autorización D59 de arriba**: nada se sube
    directo a `main`/producción sin pasar puertas; tras pasarlas, el
    despliegue autorizado no se vuelve a pedir. Sigue vigente de esta regla
    solo la auditoría total siguiente. Todo cambio se documenta en `docs/`
    con commit y evidencia.
    Antes de reportar: `node tools/check-site.mjs` +
    `node tools/audit-buttons.mjs` (botones/enlaces/IDs duplicados/alt/
    viewport), revisión de seguridad por rol (owner Spanish with Mo + 93,
    student 647 y alumnos, visitante), duplicación de capas/handlers/caché,
    y ui-ux-pro-max (18b) + design system + plugins (18c) dentro de la
    identidad `#0F2744`/`#FAF8F3`/`#C99A2E`. Informe con todos los cambios,
    botones comprobados/arreglados, seguridad/duplicación, repos aplicados y
    pasos que solo Mohamed puede hacer (roles/Cloudflare/Firebase) o «ninguno».

35. **Alumno sin contraseña, profesor con contraseña (Mohamed,
    2026-12-28).** Entrar es una página simple como cualquier sitio:
    un campo «Correo o teléfono» + Continuar + Google. Alumno entra sin
    contraseña: correo = enlace seguro Firebase, teléfono = código SMS
    Firebase (reCAPTCHA invisible); el enlace/código prueba que es suyo,
    nunca entrar escribiendo datos de otro. Si el correo es owner
    (Spanish with Mo o 93) aparece la contraseña y solo Mohamed entra
    como profesor; 647 es student siempre y un teléfono nunca da owner.
    Worker: identidad probada = correo verificado/Google/teléfono SMS;
    D1 busca al alumno por correo o teléfono verificado y decide
    estado/grupo/nivel. Rules completas y pasos Firebase (activar Email
    link + Phone, publicar rules): `firestore.rules`, `storage.rules`,
    `docs/RULES-DATABASE-ROLES.md`. Si Phone pide plan/tarjeta, no se
    pone: el alumno entra con correo mientras tanto y se avisa.

36. **RBAC dinámico desde el panel (Mohamed, 2026-12-28).** D1
    `staff_roles(email,role,allowed_groups,active,updated_at)` manda:
    owners fijos Spanish with Mo + 93 (nunca bajan), 647 student salvo
    asignación explícita owner en `app/alumnos` → Roles. Owner asigna/
    revoca `teacher`/`assistant` y `allowedGroups` sin tocar código.
    Assistant solo lee/edita contenido de sus grupos: sin pagos, datos
    sensibles, ajustes globales ni gestión de roles (Worker 403 + UI).
    Alumno enlace correo/SMS sin contraseña; owner/teacher/assistant
    contraseña (o Google verificado) + rol verificado en servidor.
    `firestore.rules` lee `staff_roles/{email}` espejo; publicar el
    bloque final en Firebase. Login simple sin cambiar su flujo.


37. **Lo más simple para el alumno (Mohamed, 2026-12-28).** El alumno
    escribe solo su correo o su teléfono y pulsa un solo botón
    «Entrar»: correo = enlace seguro, teléfono = código SMS. Nada más,
    sin contraseña y sin opciones extra. Mohamed activa alumnos en
    Solicitudes y asigna teacher/assistant/student y grupos en
    `app/alumnos` → Roles. Owners Spanish with Mo + 93; 647 student.

38. **Contraseña solo staff + crearla sin chat (Mohamed, 2026-12-28).**
    El campo de contraseña se oculta AL INSTANTE al escribir cualquier
    correo que no sea staff conocido (owner Spanish with Mo + 93, o
    teacher/assistant activo en D1 `staff_roles` vía `/api/auth-mode`);
    alumno (correo o teléfono) jamás ve contraseña: enlace o código SMS
    y un botón «Entrar». Dentro del bloque staff: «Crear contraseña» y
    «Olvidé mi contraseña» → `/forgot-password/`: enlace seguro al correo
    del profesor para crearla, o entrar con Google con ese mismo correo
    y crearla allí (`updatePassword`). Nadie manda contraseñas por chat.
    Proveedores Firebase que usa el código: Email/Password + Email link,
    Phone (SMS) y Google; si uno está apagado, Authentication →
    Sign-in method → activarlo (Phone sin tarjeta: si la pide, correo).

39. **Auth UX medida, login + recuperar (Mohamed, 2026-12-28).** Login y
    `/forgot-password/` son tarjetas independientes centradas, nunca el
    shell general del sitio: `assets/swm-auth.css`
    (`swm-auth-ux-20261228`), ui-ux-pro-max (18b) dentro de la identidad
    blanco/marino `#0F2744`/crema `#FAF8F3`/dorado `#C99A2E`, noche
    negra real. Medidas obligatorias: escala 8pt (8/16/24/32), tarjeta
    `min(100%,440px)` radio 16px, padding 32px escritorio y 24/20px
    móvil, campos y botones 52px, texto 16px/1.5 (sin zoom iOS),
    etiquetas 14px con 8px al campo, foco visible 3px dorado con
    offset 2px, enlaces táctiles >=44px, `padding-bottom:96px` para que
    el botón de noche flotante nunca tape la tarjeta, sin scroll
    horizontal a 390px (tarjeta 358px con márgenes 16px). Contraste
    medido: marino/blanco 15.06:1, secundario `#40566E`/blanco 7.57:1,
    error 6.47:1, noche blanco/negro 21:1 y `#C9D4E2`/`#0D0D0D`
    12.96:1. Flujo intacto: alumno correo/teléfono sin contraseña,
    staff correo+contraseña; recuperar = enlace seguro primero y
    «crear contraseña con Google» plegado en `<details>`. Evidencia:
    `docs/UX-AUTH-2026-12-28.md`.

40. **Nada fake en auth (Mohamed, 2026-12-28).** El alumno no crea
    cuenta primero: Mohamed lo añade/activa y entra solo con correo
    (enlace) o teléfono (SMS). Sin botón/enlace «Crear cuenta» en
    `/login/` ni en `/forgot-password/` (ni en el shell auth de
    login/forgot). «Olvidé mi contraseña» es solo staff: antes de
    llamar a Firebase se comprueba staff conocido (owner o
    teacher/assistant activo en D1 vía `/api/auth-mode`); otro correo
    recibe error honesto («no se envió ningún enlace») sin llamar a
    Firebase, porque Firebase responde ok incluso si el correo no
    existe (anti-enumeración) y «Enlace enviado» sería falso.
    «Enlace enviado ✓» solo después de que
    `sendPasswordResetEmail` resuelve de verdad; si rechaza, error
    honesto por código (user-not-found ≠ contraseña incorrecta).
    Probado 2026-12-28: `accounts:sendOobCode` PASSWORD_RESET al
    correo owner devolvió 200 (envío real aceptado por Firebase).

41. **Sin bucle Comprobando en móvil (Mohamed, 2026-12-28).** Causa real:
    páginas de profesor aceptaban solo `role==="teacher"` y rechazaban
    `owner`, mandando a Mohamed a `/panel/`, que lo devolvía a
    `/app/profesor/`: va-y-viene sin parar. Toda comprobación de staff
    acepta el rol exacto que le toca (`owner`/`teacher`, y `assistant`
    solo donde su grupo manda: alumnos/tareas/rendimiento/calendario/
    presentación), nunca `teacher` a secas si el servidor devuelve
    `owner`. Puerta Worker y guard: plazo total 3,5 s, un solo resultado
    claro y como máximo UN movimiento automático por ruta en 20 s
    (`swm_gate_auto`); sin sesión, denegado o timeout se quedan en la
    tarjeta con botón, sin saltar solos a Entrar ni a Mi panel. Si la
    cookie no se guardó, mensaje honesto y botón, nunca recargar en
    bucle. Crear usuario correo+contraseña en Firebase: pasos en
    `docs/FIREBASE-CREAR-USUARIO-PROFESOR.md`; la contraseña la escribe
    Mohamed en Firebase, nunca en chat ni en el repo.

42. **Menú móvil del panel sin tapar (Mohamed, 2026-12-28).** En móvil
    (<=900px) el menú azul del profesor mide
    `min(320px, calc(100vw - 56px))`: a 390px son 320px y quedan 70px
    visibles con velo para cerrar (velo z70 < menú z80, `aria-expanded`,
    Escape y clic fuera cierran; cerrado = `visibility:hidden`, nunca
    `.closed` abierto). Toast/status siempre z20, bajo el menú: jamás
    tapa elementos del menú, y pulsar Modo noche/idioma/menú nunca
    dispara «Procesando: Modo noche». El botón día/noche va en la barra
    superior o junto al burger, nunca dentro del menú lateral, táctil
    >=44px. Contenido móvil: escala 8pt, padding 16px, una columna,
    `overflow-x:clip`, sin recorte a 390px; noche negra legible.
    Evidencia: `docs/UX-PANEL-MOVIL-2026-12-28.md`.

43. **Copiar y pegar siempre en auth (Mohamed, 2026-12-28).** En
    `/login/`, `/forgot-password/` y el shell auth (register/reset)
    copiar, pegar y seleccionar texto funciona siempre, escritorio y
    móvil: prohibido `onpaste`/`oncopy`/`oncut`/`oncontextmenu`,
    listeners que cancelen paste/copy/cut/contextmenu/selectstart,
    `user-select:none` y `-webkit-touch-callout:none` en campos.
    CSS explícito `swm-auth-copiar-pegar-20261228` en
    `assets/swm-auth.css` y `assets/swm-pages.css`:
    `-webkit-user-select:text;user-select:text;
    -webkit-touch-callout:default;pointer-events:auto;
    touch-action:auto`. Campos con `autocomplete` correcto
    (username/email/tel/one-time-code/current-password/new-password),
    `inputmode` (email/tel/numeric), `autocapitalize="none"`,
    `autocorrect="off"`, `spellcheck="false"` y `enterkeyhint`.
    Caché auth `v=20261228-copiar-pegar`.

44. **Ojo de contraseña y auth estándar (Mohamed, 2026-12-28).** Todo
    campo de contraseña (login staff, reset, crear con Google en el
    shell) lleva ojo mostrar/ocultar como los sitios reales: botón
    `type="button"` 44×44px dentro del campo de 52px, SVG ojo/ojo
    tachado (nunca emoji), `aria-pressed`, `aria-label`/`title`
    «Mostrar/Ocultar contraseña», foco vuelve al campo conservando el
    cursor, texto con `padding-inline-end:56px` para no quedar bajo el
    ojo, aviso «Bloq Mayús está activado» y caché
    `v=20261228-ojo` (`swm-auth-ojo-20261228` en `swm-auth.css` y
    `swm-pages.css`, binder `bindPassToggles` en `swm-pages.js` antes
    de Firebase para que funcione aunque la red falle). Patrón auth
    completo: `label for=` siempre, `autocomplete`
    username/email/tel/one-time-code/current-password/new-password,
    pegar/seleccionar siempre (regla 43), error con `aria-invalid` +
    foco al campo + mensaje `aria-live`, un CTA principal, Google
    secundario, sin «Crear cuenta» para el alumno (regla 40) y
    `/forgot-password/` solo correo (sin campo de contraseña, sin ojo).

45. **Sesión normal + Google elige cuenta (Mohamed, 2026-12-28).**
    Duración estándar, como cualquier sitio: el acceso queda guardado
    en el dispositivo hasta pulsar Salir (`browserLocalPersistence`
    explícito en `fb()` de `assets/swm-pages.js`); NO se entra cada
    hora. Lo que dura 1 hora es el token/cookie de seguridad de
    Firebase (`swm_access`, Max-Age = exp del token, máx. 3600 s) y
    se renueva solo en silencio: `swm-session-keeper-20261228` en
    `assets/swm-theme.js` repone la cookie cada 50 min y al volver a
    la pestaña (solo si `swm_session=1`, puesto al entrar y borrado
    al salir). Google: `prompt:"select_account"` siempre, para que
    salga la lista de correos guardados en el teléfono/navegador y
    Mohamed elija; móvil = redirect misma pestaña, escritorio =
    popup; `authDomain` = dominio del sitio y handler `/__/auth/*`
    servido por el Worker (mismo origen). Si Google dice
    `redirect_uri_mismatch`, único paso de Mohamed en Google Cloud:
    APIs & Services → Credentials → OAuth client de Firebase →
    Authorized redirect URIs → añadir
    `https://spanish-with-mo-site.mohamedkhale647.workers.dev/__/auth/handler`
    y Save. Caché auth `v=20261228-sesion-google`.

46. **Login como Manus, identidad Spanish with Mo (Mohamed,
    2026-12-28).** Referencia: capturas Manus + selector de cuentas
    Google que Mohamed envió. Orden fijo en `/login/`: primero
    «Continuar con Google» (icono G, botón blanco 52px) con badge
    dorado «Último uso» SOLO si hay registro local real
    (`swm_last_login`, método google) en ese dispositivo — nunca
    inventado ni fake (regla 40); divisor «o»; campo «Correo o
    teléfono» y botón «Continuar». Última cuenta correo/teléfono se
    prellena con chip «Última cuenta: … · Cambiar cuenta» (limpia el
    recuerdo y enfoca el campo). Google siempre
    `prompt:"select_account"`: sale la lista de correos del
    teléfono/navegador y se puede cambiar de cuenta; móvil redirect
    misma pestaña, escritorio popup (regla 45). Alumno correo
    (enlace) o teléfono (SMS) sin contraseña y sin registro propio
    (sin «Crear cuenta»); staff correo + contraseña con ojo
    (regla 44), que solo aparece para staff conocido (regla 38).
    Copiar/pegar siempre (regla 43), móvil primero 390px sin
    recorte, noche negra, identidad blanco/marino `#0F2744`/crema
    `#FAF8F3`/dorado `#C99A2E`. Caché `v=20261228-manus-login`,
    capa `swm-auth-manus-20261228` en `assets/swm-auth.css`.
    Evidencia: `docs/UX-LOGIN-MANUS-2026-12-28.md`.

47. **Request access como Manus (Mohamed, 2026-12-28).** Quien no
    tiene acceso no crea cuenta: en `/login/`, bajo el login, deja
    su correo + mensaje opcional y pulsa «Request access ·
    Solicitar acceso». `POST /api/access-request` con
    `request_access:true` guarda `students` pending en D1
    (`access_message`, `request_source='request-access'`,
    `requested_at`; columnas solas, sin SQL manual) y avisa a
    Mohamed en `notifications` (campana/avisos del panel) con el
    mensaje; en `app/alumnos` → Solicitudes la tarjeta muestra el
    mensaje y Mohamed aprueba eligiendo nivel y grupo. Si el correo
    ya existe nunca se reactiva solo ni se duplica: pending actualiza
    mensaje y reavisa; activo/suspendido, respuesta genérica. Honeypot
    anti-spam, éxito solo con respuesta real del servidor (regla 40),
    caché `v=20261228-request-access`, capa
    `swm-request-access-20261228` en `assets/swm-auth.css`.

48. Panel del profesor limpio (2026-12-28): cabecera única con
    buscador (una sola X funcional, visible solo con texto),
    menú Acciones (Registrar alumno, Crear grupo, Solicitudes,
    Sesión de hoy), modo noche/día, perfil (nombre · nivel) y
    Salir; sin duplicados (nada de Registrar alumno repetido en
    cabecera, Salir duplicado en sidebar, botón flotante de tema
    ni "Saltar al contenido" visible en el panel), alumnos en
    tarjetas compactas con avatar de iniciales, capa
    `swm-panel-limpio-20261228`. Roles se gestionan en el panel
    (teacher/assistant + grupos; assistant bloqueado en pagos y
    datos sensibles) y `firestore.rules` del repo es el bloque
    final para publicar en Firebase Console.

49. Panel modular ligero (2026-12-28): gestión de alumnos con
    tarjetas compactas paginadas (24 + «Ver más»), ficha del alumno
    solo en modal (grupo/nivel/pago/perfil/WhatsApp/correo/entregas),
    pestaña Roles con carga perezosa desde `/api/staff-roles`
    (asignar/revocar teacher/assistant/student + grupos; assistant
    sin pagos ni datos sensibles), y sesiones/tareas/entregas solo
    se cargan al abrir su pestaña. Núcleo inicial: grupos, alumnos,
    avisos y WhatsApp. Cabecera única de la regla 48 intacta,
    capa `swm-panel-modular-20261228`.

50. **Contrato del panel persistente (Mohamed, 2026-12-28).**
    `docs/panel-contract.md` es la skill persistente del repo (el chat
    no guarda skills): antes de editar panel, login o roles en
    cualquier cambio futuro sobre `main`, leerlo y respetarlo entero:
    diseño/navegación/roles y PROHIBICIONES (no duplicar «Saltar al
    contenido» ni botones, no dos `X` en el buscador, no amontonar
    alumnos ni «Cargando datos» en vacío, no parches repetidos sin
    base, no tocar Firebase sin avisar el cambio manual en Console).
    Firebase se inicializa una sola vez y protegido en todo el sitio:
    `getApps().length ? getApp() : initializeApp(cfg)`; prohibido
    `initializeApp` sin guardia (error `[DEFAULT]' already exists`).

51. **Sistema de diseño sin bundle (Mohamed, 2026-12-28).**
    `docs/panel-contract.md` manda: tokens CSS propios en
    `assets/swm-design-system.css` (antes citado `swm-design.css`, no existe) (patrón Tailwind sin CDN), iconos SVG
    inline tipo Lucide/Heroicons (`.swm-icon`, stroke 1.8, nunca
    emoji como icono) y modal nativo `<dialog>` (patrón
    Headless/Radix sin librería). Prohibido cargar Tailwind,
    Headless UI o Radix por CDN o duplicar estilos. Ningún cambio
    global puede hacer perder a Sesión 6 ni a B1.1 su layout ni
    sus iconos de audio/lectura; comprobar 390px/escritorio y
    día/noche antes de publicar. Matriz de roles del contrato:
    assistant nunca pagos, datos sensibles ni gestión de roles.

52. **Reconstruccion desde cero, una identidad (Mohamed, voz
    2026-12-28).** Mohamed no es programador: actuar como
    programador con experiencia sin pedirle explicar cada cosa.
    Leer `docs/panel-contract.md` y la skill antes de editar y
    actualizarlos con cada comentario; comentario nuevo sustituye
    lo anterior si choca. Mismo menu izquierdo, cabecera, colores
    y busqueda global en todo el panel y comunidad; iconos
    Lucide/Heroicons SVG, nunca fotos. Panel del profesor ligero
    con una sola llamada `/api/teacher-summary` (D1 real: niveles,
    actividad 7 dias, atencion, solicitudes, entregas), sin
    colecciones Firestore ni formularios duplicados. Busqueda:
    «tareas» muestra icono y resultado y entra directo. Alumnos
    abre en Alumnos, sin barra Reconectar permanente. Noche a la
    derecha en cabecera. Manual Firebase/Cloudflare se anuncia
    claro, nunca se afirma hecho. Capa `swm-shell-v2-20261228`.

53. **v3 visible, cache fuerte y recursos GitHub (Mohamed,
    2026-12-28, «todo sale igual»).** Causa: HTML/assets sin
    no-cache en todas las rutas y diseno demasiado parecido.
    Worker primero en `/*`: HTML `no-store`, css/js
    `no-cache, must-revalidate`, header `x-swm-build` y badge
    visible de version. Recursos open source reales sin CDN:
    Open Props (argyleink/open-props, MIT) tokens, Lucide
    (lucide-icons/lucide, ISC) iconos SVG, Radix Primitives
    (radix-ui/primitives, MIT) patron dialog accesible nativo,
    UI/UX Pro Max (18b). Capa `swm-v3.css/js` SUPERSEDED (no existe hoy;
    dueño único `assets/swm-design-system.css` + `assets/swm-contract.css`); evidencia
    con captura de la pantalla real, nunca «en vivo» del commit.

54. **Contrato de Ingeniería y UX (Mohamed, 2026-12-28).**
    Obligatorio y registrado entero en `docs/panel-contract.md`:
    (1) no prometer ni simular «en vivo»/«permiso permanente» sin
    commit real y verificación del build; (2) tocar Firebase
    (Auth/reglas/Firestore), Cloudflare Workers/D1 (migraciones,
    secretos) o permisos GitHub = detenerse y avisar impacto
    exacto, nunca asumir pasos manuales hechos; (3) un solo
    sistema visual/navegación, paleta `#0F2744`/`#FAF8F3`/
    `#C99A2E`, menú lateral único con iconos SVG distintos sin
    iconos-foto ni bloques sueltos, sección/nivel A1–B2 navega o
    actualiza estado real con un solo render, cero duplicados y
    cero HTML viejo encima; (4) rendimiento: fuera scripts/
    estilos duplicados y cargas pesadas del panel, una sola hoja
    `assets/swm-contract.css`, búsqueda viva que filtra y entra
    directo («tareas» → Tareas) con teclado y consulta escapada;
    (5) datos reales, sin métricas inventadas, sin conexión =
    estado explícito + escritura bloqueada `disabled` +
    `aria-disabled="true"` + motivo; (6) limpieza en el mismo
    cambio y entrega con hash, archivos y pruebas carga/
    navegación móvil/escritorio.

## Brief 2026-12-29
Antes de cualquier tarea del brief, leer `docs/BRIEF-EXECUTION-TRACKER.md`, `docs/SKILL.md`, UX skill, `docs/panel-contract.md` y `docs/DEFECT-REGISTER.md`; actualizar la matriz en cada batch. Preview aislado solo tras prueba + aislamiento; producción según autorización D59 tras puertas (arriba); DNS/D1 schema/Firebase/pagos/mensajería/datos sin aprobación separada.

## Lessons learned (Mohamed, 2026-12-30)
Antes de cualquier tarea/prompt futuro leer `docs/LESSONS-LEARNED.md` (único documento canónico) + skills aplicables + `docs/DEFECT-REGISTER.md`; todo prompt futuro debe instruir esa herencia. Defecto nuevo = registrar allí + defect register + skill + regression guard en el mismo batch. Repetir un error documentado exige explicar por qué falló la prevención y arreglarla.

## Premium interactions — skill obligatoria (D79, 2027-01-01)
Toda persona/agent que cree o modifique lecciones A1/A2/B1, páginas de
sesión, paneles de profesor/alumno, catálogo de cursos, navegación,
formularios, ejercicios interactivos, evaluación o pizarra DEBE leer y
seguir `.agents/skills/swm-premium-ui-interactions/SKILL.md` antes de tocar
la UI. Un solo motor (`assets/swm-interactions.js`), tokens/clases en el
único dueño de diseño (`assets/swm-design-system.css`), sin sistemas
duplicados de búsqueda/tema/menú/tabs, sin dependencia runtime nueva sin
aprobación de Mohamed, hold-to-confirm = capa UI (nunca autorización),
skeleton/progreso siempre honestos (sin datos fabricados ni éxito falso),
tilt/magnetic solo decorativos de escritorio. Espejo `.github/skills/`
generado con `node tools/sync-skills.mjs`; `--check` drift=0 obligatorio.

## Design system — botones e iconos (D80, 2027-01-02)
Un solo dueño de botones: `assets/swm-design-system.css` (plain `.btn` =
primario; en panel, plain `.btn` = superficie vía reference.css excluyendo
variantes). Prohibido redefinir `.btn` en theme/type/teacher-shell y prohibido
repintar todos los botones de noche (variantes danger/gold/ghost conservan
significado). Iconos Lucide inline: viewBox 24, stroke 2, currentColor,
16/20/24px, sin emoji como icono, nombre accesible en icon-only. Atributo
de tema: `data-swm-theme` (nunca `data-theme`). Antes de tocar UI leer
`docs/DESIGN_SYSTEM.md` §D80 + skill de diseño; guard
`tests/d80-design-system.test.mjs`.

## Design system — D80.1 complete repair (2027-01-02)
La prohibición de redefinir `.btn` aplica a TODA hoja secundaria
(theme/type/ia/home/contract/reference/pages/panel/teacher-shell/
student/teacher-bi), no solo theme/type/teacher-shell. Contextos de
componente permitidos: layout/sizing documentado (hero-actions,
.row .btn, panel plain `.btn`=superficie vía `assets/swm-reference.css`
excluyendo variantes, `.btn.is-locked`, timer de sesión). Variantes
DS: primary/navy, gold, secondary, ghost/outline, success, danger,
sm/small 44px, lg 54px, wide, icon-btn 44×44; hover/active/
focus-visible/disabled/aria-busy en el dueño; contraste AA ≥4.5
claro+oscuro probado por test. `[data-theme=]` está muerto (JS solo
pone `data-swm-theme`): prohibido reintroducirlo. Capas muertas
`assets/swm-v3.css`/`assets/swm-design.css` borradas (0 referencias);
no resucitarlas. Cache de assets de diseño unificado por batch
(D80.1: `20270102-d801`). Rama Preview: etiqueta DNS derivada ≤63
caracteres; nombres largos necesitan rama alias corta + aprobación
de Mohamed antes de push.
