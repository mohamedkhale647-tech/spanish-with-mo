# Registro de defectos — Spanish with Mo

Un solo registro. Estado: `FIXED-LOCAL` = corregido y probado localmente con
datos sintéticos; no es VERIFIED en producción ni ACCEPTED por Mohamed.
`OPEN` = reproducible o decisión pendiente. Sin defectos inventados.

| ID | Ruta | Reproducción | Esperado | Actual | Severidad | Causa raíz | Corrección | Prueba de regresión | Estado | Evidencia |
|---|---|---|---|---|---|---|---|---|---|---|
| SWM-D01 | /panel/ y destinos alumno | Avisos sin leer = 0 | Sin insignia | Insignia roja «0» visible | Media | `.bellbadge{display:grid}` anulaba `[hidden]` | `[hidden]{display:none!important}` en capas compartidas | Playwright sintético: hidden + display none | FIXED-LOCAL | Task1 interact PASS |
| SWM-D02 | /login/, paneles, /sesiones/, sesiones | Abrir superficie | Logo original `logo-mo.png` | Generadores usaban `favicon.svg` | Media | Src antiguo en shells/auth | Src original + sustitución compartida con fallback único | Playwright logo src; qa identity | FIXED-LOCAL | Task1 render |
| SWM-D03 | / 390px | Abrir portada móvil | Cabecera compacta | 421px, menú en rejilla apilada | Alta | Grid 2 columnas + controles en filas | Menú en una fila desplazable, controles compactos | Playwright altura 421→219→175px (≤180) | FIXED-LOCAL | evidence/task1-closure-20261229/home-390.png |
| SWM-D04 | /asistente/, / | Abrir Asistente/portada | Texto legible | Texto casi blanco sobre blanco; hero-card invisible | Alta | Capa `swm-type` forzaba fondo blanco en `.card` | Fondo navy específico con especificidad mayor | Playwright bg rgb(15,39,68); captura | FIXED-LOCAL | asistente-390 |
| SWM-D05 | /sesiones/, sesión 390px | Barra Repaso PDF visible | No tapar navegación | Solapaba nav inferior | Alta | Barra fija sin offset de nav móvil | Offset 72px+safe-area, 2 columnas, padding contenido | Playwright rects sin solape | FIXED-LOCAL | Task1 interact PASS |
| SWM-D06 | Sesión 6 | Medir controles | ≥44px | Tema/pizarra/YouTube 36–41px | Media | Override Libro 38px | Mínimo 44px compartido Libro | Playwright small=[] | FIXED-LOCAL | Task1 interact PASS |
| SWM-D07 | /login/ staff | Pulsar ojo contraseña | Mostrar/ocultar + aria | Sin listener, nada pasaba | Alta | `bindPassToggles` solo en `estadoAcceso()` | Función compartida llamada en `authPage` antes de Firebase | Playwright type/aria-pressed | FIXED-LOCAL | Task1 interact PASS |
| SWM-D08 | /login/ SMS | Código incorrecto | «Ese código no es correcto» | Mensaje sobrescrito por «Escribe el código» | Alta | Submit volvía a hacer click en `#go` | Submit solo preventDefault; click/implicit submission es único | Playwright SMS inválido | FIXED-LOCAL | Task1 interact PASS |
| SWM-D09 | /login/ 390px | Abrir login | Padding de tarjeta | Padding lateral 0, pregunta recortada | Media | `section{padding:40px 0!important}` | Padding auth específico + h2 18px | Playwright rects pad 24/20 | FIXED-LOCAL | login-390 |
| SWM-D10 | /login/ | Botón solicitud | Un idioma | «Request access · Solicitar acceso» | Baja | Texto bilingüe antiguo | «Solicitar acceso» | Playwright + qa task1 | FIXED-LOCAL | Task1 interact PASS |
| SWM-D11 | /login/ | Firebase no responde / click Google temprano | Timeout honesto, handler listo | Loading eterno; ready antes de enlazar Google | Alta | Sin plazos; ready prematuro | `conPlazo` en operaciones; ready tras enlazar Google | Código + qa; timeout real NOT RUN | FIXED-LOCAL | swm-pages.js |
| SWM-D12 | /login/ next | access-cookie 401/malformado | No redirigir ni marcar sesión | Redirigía y escribía `swm_session=1` | Alta | Fail-open en `destinoPorRol` | Fail-closed `null`, destino filtrado por rol, asistente sin rutas sensibles | Sintético rol/next; 401 real NOT RUN | FIXED-LOCAL | swm-pages.js |
| SWM-D13 | /login/ | Google + Continuar a la vez | Una operación | Carreras de redirect | Media | Bloqueos independientes | Bloqueo mutuo + aria-busy | Código; carrera real NOT RUN | FIXED-LOCAL | swm-pages.js |
| SWM-D14 | /login/ SMS/noche/RTL | Reenviar código, pegar «123 456», noche, AR | Reenvío, código aceptado, contraste, LTR en campos | Sin reenvío, espacios rechazados, contraste 3:1, sin dir | Media | Faltaban controles/overrides | Botón reenvío, normalizar espacios, colores noche, dir=ltr | Playwright SMS; contraste calculado | FIXED-LOCAL | login/auth css |
| SWM-D15 | Destino 9 alumno | Comparar objetivo y código | Nombre decidido por Mohamed | Objetivo: Conversación; código: Comunidad | Media | Decisión anterior de comunidad vs objetivo nuevo | No renombrar sin decisión | qa destinations 12/12 | OPEN | Decisión de Mohamed pendiente |
| SWM-D16 | Preview aislado | Actualizar preview con código local | Fuente preview reproducible y sintética | Fuente stub/override ausente; config local es producción; `visitas.js` llama Firestore producción | Alta | Preview v4 creado fuera del árbol local | Reconstruido delta Task1: Firebase stub sintético, visitas no-op, ASSETS-only, keep_assets; publicado preview closure a920dce2-e22d-47d2-ab59-b3a816ea8ddf; rollback fbf1b2c9-474e-441b-9d34-06879b14e708; sin auth 302 a Access en /, /panel/, /login/, /api/me | Re-auditoría 2026-12-29 | FIXED-PREVIEW (entrada propietario NOT VERIFIED) | Ver informe Task1 |
| SWM-D17 | CSS global | Contar colores/tokens | Tokens únicos | Paleta distribuida, capas duplicadas | Media | Capas históricas acumuladas | Marino antiguo #0B3D6E eliminado de superficies compartidas (151→0, canónico #0F2744; paleta de sesión #0E3A6E intacta); homepage legacy root canonicalizado 2026-12-29 (brief Batch1); limpieza total de capas pendiente | qa task1 + render 40 | OPEN | No mezclar paletas en silencio |
| SWM-D18 | /api/auth-mode | Consultar email staff | Decisión consciente + rate-limit | Oráculo boolean sin auth | Media | Diseño para revelar contraseña staff | Rate-limit 20/min IP+correo + rechazo cross-site (sintético 200/403/429); oráculo en sí pendiente de decisión de Mohamed | node worker sintético | OPEN | Decisión seguridad pendiente |
| SWM-D19 | /login/ | Usuario ya dentro abre login | Ir a su panel o aviso | Veía login otra vez | Baja | Sin redirect por sesión en login | Redirect a destino confirmado por rol; error/salir/enlace se quedan para cambiar cuenta; fallo de confirmación no deja página muerta | Playwright sintético D19 x2 + 401 | FIXED-LOCAL | evidence/task1-closure-20261229 |
| SWM-D20 | /pagos/ | Sin registro de pago | No inventar cero | «0 Pagos registrados» | Baja | KPI cuenta registros ausentes como 0 | KPI «Sin registro» + vacío honesto; cuota demo intacta | Playwright pagos-390 | FIXED-LOCAL | evidence/task1-closure-20261229/pagos-390.png |
| SWM-D21 | /, /sesiones/, nav alumno | Buscar niveles/unidades | Home→Levels→Units→Sessions, URL propia | Niveles/unidades enterrados, scroll duplicado, B1.1 foco único | Alta | IA plana 12 destinos + catálogo duplicado | /niveles/ + /unidades/, discovery Home, nav 14 agrupada, móvil 5+drawer, duplicado Sesiones oculto | html.ia-redesign-visible + Playwright 390/1440/RTL | FIXED-LOCAL | docs/evidence/ia-20261230/ |

## Mapa tracker existente (sin filas nuevas)

- Fundación/diseño/responsive: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8.
- Login/permisos: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 4.9, 4.10.
- Aceptación: 15.1, 15.2, 15.3, 15.4, 15.6, 15.8, 15.9, 15.12.
- Totales sin cambio: 136 = 125 IN PROGRESS + 9 TESTED + 2 IMPLEMENTED;
  VERIFIED 0; ACCEPTED 0.

## Aprendizaje Task 1 closure (2026-12-29) — leer antes de tocar header/login/RTL

- Causa raíz header 219px: `querySelector('header .wrap.nav,header')`
  devuelve el primer elemento en orden de documento (`header`), no el
  selector más específico; el botón de noche caía fuera de la fila nav y
  añadía una fila de 44px en todos los anchos. Corrección autoritativa:
  consultas separadas por prioridad en `assets/swm-theme.js`. Regresión:
  `html.task1-foundation` en `tools/qa.mjs` + header medido 175/141/135/69
  a 390/768/1024/1440 en `docs/evidence/task1-closure-20261229/`.
- Honeypot con `left:-9999px` expande el scroll en RTL (10389px); usar
  clip visual 1px. La frase árabe del hero no vive dentro de `header`.
- Tras Google/email-link, si confirmar acceso falla, la página debe seguir
  montándose (botones vivos), nunca `return` dejando login muerto; el
  aviso «Google no terminó» no pisa mensajes unauthorized/expired.
- Futuro: leer este registro + `docs/panel-contract.md` + `AGENTS.md`
  antes de cambios de fundación/login; la orden más reciente de Mohamed
  manda sobre reglas viejas de publicación directa.

## D22 · Student experience repair (2026-12-30) — FIXED-PREVIEW, not ACCEPTED

- Causa raíz: el preview sirve `public/` y no existía build/sync raíz→public.
  El trabajo canónico del alumno nunca llegó al preview: `/aprendizaje/`,
  `/repaso/` y `/asistente/` no existían en el preview; el resto servía
  shells/JS/CSS viejos (student.js 102,783B frente a 202,069B canónico) y la
  API sintética `/api/me` no traía `ok/teacher/access.sessions`, así que el
  alumno sintético caía en «sin acceso B1.1» fuera del panel.
- Corrección: `tools/sync-preview-public.mjs` determinista (15 destinos +
  academia A1/A2/B1 + cierre de dependencias; transformaciones solo preview:
  Firebase→stub sintético, visitas no-op, media portada embebida) con guard
  QA `html.preview-student-sync-visible` (drift=0). Fuente del Worker de
  preview en `preview/worker.js` (ASSETS-only, API sintética con forma
  canónica); stub de alumno en `preview/preview-student-firebase-stub.js`.
  Producción/main/D1/Firebase sin tocar.
- Duplicados: la portada insertaba una segunda ruta de niveles sobre
  `#niveles` (placeholders sin enlace); ahora una sola sección con los 9
  subniveles enlazando a su unidad. `/sesiones/` repetía la rejilla B1.1
  oculta por IA; eliminada de la fuente. A2.2 no tenía stubs 07/08; creados.
- Evidencia local (sintética, no preview autenticado): 19 rutas ×
  390/768/1024/1440 = 76, HTTP 200, overflow 0, sin gate/placeholder,
  nav 14, móvil 4–5, journey home→niveles→B1→B1.1 + back/refresh/directo,
  RTL árabe sin overflow. Capturas en
  `docs/evidence/student-repair-20261230/`. QA 191 PASS / 0 FAIL /
  9 SKIPPED (axe/Lighthouse NOT RUN). D15 sigue abierto.

## D23 · UX repair + permanent catalog (2026-12-30) — FIXED-LOCAL, not ACCEPTED
- Causa raíz: capa IA sin sistema (cabecera pública 3 filas, journey sin
  distinguir de rutas, nav móvil sin iconos, barra Repaso sobre contenido/nav,
  texto pálido, títulos gigantes, topbar alumno envuelta). Corrección en la
  capa existente assets/swm-ia.css/js (marcador swm-ux-repair-20261230), sin
  sistema competidor; sync drift=0; QA 191/0/9 SKIPPED; Playwright local
  sintético 76 renders 390/768/1024/1440 HTTP200 overflow0 gate0 broken0
  (errores solo ERR_TUNNEL de fuentes externas en sandbox). axe/Lighthouse
  NOT RUN. Catálogo permanente en docs/RECURSOS-GITHUB.md; D15/D17/D18 abiertos.

## D24 · Fix-all defects (2026-12-30) — FIXED-LOCAL/PREVIEW-PENDING, not ACCEPTED
- Preview servido: faltaban `es/expresiones/index.html`,
  `assets/swm-plugins.js`, `assets/swm-placement.js` en `public/` (sync no
  los incluía); miniaturas de vídeos usaban `/cdn-cgi/image/` sin binding
  de transformación en preview → URLs directas `i.ytimg.com`.
- IA Niveles/Unidades: `page()` reemplazaba `body` y dejaba tema/idioma
  fuera del header; ahora se conservan dentro de `.ia-top-in`; nav móvil
  con iconos. Touch targets: `.ia-home-links` y breadcrumb ≥44px.
- Login: tema flotante oculto por contract → host `.auth-card` visible;
  stub synthetic sin exports de auth → `/login/` caía en error de carga;
  exports añadidos solo en stub de preview.
- Preview API: `access-cookie`/`my-notifications/*` aceptaban cualquier
  método con éxito falso → 405; WhatsApp real hardcodeado en respuesta
  synthetic → vacío. Transform Firebase del sync ahora cubre TODO archivo
  servido (antes `swm-activity`/`swm-present` conservaban Firebase real).
- Seguridad (código en rama, producción sin desplegar): identidad ligada
  por canal (correo solo si probado, teléfono solo si provider phone);
  `/api/me` sin verificar no devuelve alumno/perfil/placement;
  `/api/me/profile` y `/api/my-activity` exigen verificación; assistant
  con lecturas filtradas por sus grupos y sin cambiar
  correo/estado/grupo/nivel; subrutas de sesión protegidas; rutas internas
  (`docs/ tools/ preview/ src/ AGENTS.md *.rules app/teacher-*.js`) nunca
  assets públicos (`.assetsignore` + `protectedKind=internal`); puerta
  `auth` exige verificado; headers nosniff/referrer; JWKS refresca ante
  kid desconocido; `iat` futuro rechazado. `firestore.rules`:
  `staffVerified`/`ownDoc` exigen correo probado (publicar reglas =
  acción de Mohamed, no hecho).
- D1/pagos: sin tabla de cuotas (sigue demo por confirmar, decisión
  Mohamed); moneda código 3 letras, estado de cuota exige total, cuota
  redondeada a la baja para que 2×cuota ≤ total. Sin migración ni datos
  de producción tocados.
- Catálogo: correcciones de estado/licencia (Lucide procedencia sin
  verificar, Playwright no instalado, H5P/Lumi, USWDS/Preline, Openwords,
  Whisper IMPLEMENTED vía Workers AI con flujo de datos abierto, Zoom
  IMPLEMENTED, stack real) en `docs/RECURSOS-GITHUB.md` §L.
- Regression: QA `html.fix-all-20261230` + sync drift=0. axe/Lighthouse
  NOT RUN. D15/D17/D18 siguen abiertos. Estado: PROVISIONAL; ACCEPTED
  solo Mohamed.

## D25 — E2E UX 2026-12-30 (FIXED-LOCAL/PREVIEW-PENDING, not ACCEPTED)
- Original: revisión E2E Mohamed — sidebar sin colapsar (320px fijos por
  override IA en escritorio), titulares sin Newsreader/Tajawal (la regla
  `*` Archivo ganaba por especificidad a `:where(h1)`), portada servida
  `public/index.html` fuera de la sincronización determinista (drift
  futuro + og:image embebido roto), ruta Niveles→Unidades→Sesiones sin
  indicador de paso, botones/iconos sin sistema único de estados.
- Root/files: `tools/sync-preview-public.mjs` (index.html generado desde
  raíz, media embebida solo src/href locales, og absoluto intacto);
  `assets/swm-ia.js` (`sideCollapse` persistente + `ia-path`);
  `assets/swm-ia.css` (colapso 272→78px ≥1025px, botones/iconos, 360px);
  `assets/swm-type.css` (Tajawal titulares AR + IBM texto, Newsreader
  Latin con especificidad real). Public sincronizado drift=0.
- Test: QA `html.e2e-ux-20261230` (193 PASS/0 FAIL/9 SKIPPED);
  rendered local sintético 36 renders (6 rutas × 360/390/430/768/1024/
  1440) overflow 0, controles <44 = 0, consola 0; drawer Escape+foco;
  RTL drawer cerrado/abierto correcto; colapso 272→78 persistente.
  axe/Lighthouse NOT RUN. D15/D17/D18 siguen abiertos.
- Estado: PROVISIONAL; VERIFIED/ACCEPTED solo Mohamed (PIN/visual).

## D26 — Mandatory execution 2026-12-30 (FIXED-LOCAL/PREVIEW-PENDING, not ACCEPTED)
- Preview public/ solo tenía Sesión 6 de B1.1: S01–S05/S07/S08 daban 404
  en preview. Causa: tools/sync-preview-public.mjs no generaba es/clase/.
  Corrección: sync genera índice + 8 sesiones desde raíz (Firebase→stub
  sintético, sin gstatic import), session-router.js y foto S07 binaria;
  drift=0. Cada sesión 1.8–4.5MB (media inline): subida en lotes <16MiB.
- Drawer alumno cerrado seguía alcanzable por teclado (solo transform):
  inert+aria-hidden+visibility al cerrar en móvil, scrim clic-fuera,
  scroll-lock, foco atrapado Tab, Escape devuelve foco, burger/Más
  aria-expanded sincronizados, enlace cierra, resize limpia.
- Grupos nav Aprende/Tu curso/Cuenta fijos en español: ahora ES/EN/AR.
- Catálogo §M: 16 recursos ausentes + Heroicons/Open Props/Headless/
  Dependabot/node:test con decisión; filas viejas SUPERSEDED donde choquen.
- D15/D17/D18 siguen OPEN (decisión Mohamed). axe/Lighthouse/Playwright
  NOT RUN/SKIPPED. Estado PROVISIONAL; ACCEPTED solo Mohamed.

## D27 — Critical directive 2026-12-30 (FIXED-LOCAL, Preview push pending, not ACCEPTED)
- Secciones de sesión no eran páginas independientes: un documento con
  7 secciones ocultas por hash (session-router display:none) y shells
  genéricos sesiones() en /sesiones/b1/b1-1/0N/. Corrección Preview:
  el Worker sirve /sesiones/b1/b1-1/0N/ como overview con 7 enlaces
  reales y /0N/0M-slug/ renderiza SOLO esa sección, extraída en
  servidor de la fuente única es/clase/ (sin duplicar contenido, sin
  placeholder, sin guía del profesor). Prev/next/back/refresh/direct
  son URLs reales. Verificado local: 8 sesiones × (overview 7 cards +
  7 secciones own=true others=[]) FAIL 0; QA 194/0/9 SKIPPED.
- La sección extraída queda oculta por CSS legacy hasta que el router
  la muestra: la página de sección fuerza .paso-seccion visible y
  retira session-router/swm-session-shell/swm-theme (inyectaban
  header/footer duplicados). D15/D17/D18 siguen OPEN.

## D28 — Critical directive continuation 2026-12-30 (FIXED-LOCAL, Preview push pending, not ACCEPTED)
- Teacher platform absent from Preview: sync did not generate app/*
  (profesor/alumnos/rendimiento/tareas/calendario/acceso/herramientas)
  nor teacher-shell/guard assets, so /app/profesor/ was 404 in Preview
  and no synthetic teacher API existed. Fix: sync generates them;
  preview/worker.js teacherApi() synthetic "de prueba" data, /api/me
  owner only from /app/ referer, writes return saved:false, banner
  "datos de prueba · nada se guarda" on /app/ + /panel/. ASSETS-only.
- Duplicate skip link: swm-theme guard missed existing .swm-skip class.
- Active state: theme stripped aria-current on subroutes while .on
  stayed; now exact>longest-prefix, aria+.on move together, mobile too.
  Alumnos active TAB button now carries aria-current.
- Lesson section scripts build all 7 sections and crashed on absent
  containers (appendChild/getContext null); hidden sink guard in
  Preview worker. Breadcrumb/top links now >=44px.
- D17 partial: swm-contract.css 4 :root + 3 .swm-icon -> 1 + 1,
  final values preserved. Full token/layer cleanup still OPEN.
- RTL: letter-spacing off + glyph flip guard in swm-ia.css.
- Evidence docs/evidence/critical2-20261230/ (local synthetic).
  axe/Lighthouse/Playwright package NOT RUN. D15/D17/D18 OPEN.

## D29 — Production integration 2026-12-30 (IMPLEMENTED, owner approval to deploy prod app code)
- Lesson overview/section routes ported from Preview D27 into production
  src/worker.js only; synthetic preview API/banner/referer-owner REJECTED.
- protectedKind gates /sesiones/b1/b1-1/0N/(section) as "b11" BEFORE
  ASSETS.fetch; producer runs only after Firebase cookie + D1 accessFor
  allows teacher or active B1.1. Unauthorized test 67/67 gate, no bytes.
- /public/ added to INTERNAL_PREFIXES + .assetsignore: production assets
  root would otherwise serve the generated Preview copy (incl. lessons).
- Relative audio rewritten to gated /es/clase/<slug>/; paso + paso-seccion
  forced visible; logo, theme toggle (swm_theme, dark black), swm_lang
  ar=RTL chrome. Extraction 56/56 own-section only. QA 195/0/9.

## D30 — D29 verification + D28 teacher integration candidate (IMPLEMENTED-LOCAL, NOT DEPLOYED)
- D29 deployment independently verified: main b1c9b5de, deployment
  da94a7bc-f8e7-4ebc-9f07-7c49a0215469, version
  80f69886-1e71-4181-b048-738530d8f1ee 100% spanish-with-mo-site.
- Security defects found+fixed locally: owner email-link bypass
  (provider must be password|google.com), assistant page gate
  unrestricted (now assigned-group pages, B1.1 lessons only with
  assigned B1.1 group, never pagos), raw-path gate classification
  (canonicalPath decode/collapse/index), exact section slugs,
  internal exact+subpath, /app auth. Synthetic matrix 248/0.
  Regression guard worker.d30-security-gate. NOT deployed: live
  still D29. Deploying changes owner email-link login (intended).
- Teacher: one shell/nav/breadcrumb/logout/theme, alumnos same nav,
  Sesión de hoy x7 removed, Zoom editable only in acceso
  (herramientas read-only+link), local vs global search separated,
  teacher-bi-view.js deleted (0 importers). No synthetic in prod app.
- Student: IA chrome ES/EN/AR, mobile active, breadcrumb semantics,
  lang/dir before paint (flash), dark contrast, D17 one :root merge.
- QA 196 PASS / 0 FAIL / 9 SKIPPED. axe/Lighthouse/Playwright NOT RUN.
- PHASE 7: release candidate prepared on main base, NOT published;
  final deployment confirmation required from Mohamed. D15/D17/D18 OPEN.

## D31 — Continuous improvement batch 1 (IMPLEMENTED-LOCAL + PREVIEW, NOT PROD)
- Mobile type scale: h1 34-56px -> 23-28px phone (swm-type.css in place);
  lesson shell compact header, goal strip per section (production first),
  reading measure 68ch/16px/1.75 + gold vocab highlight, overview cards
  compact. 04 unchanged inside (text+questions+bank only, AGENTS 7).
- Repaso retrieval: self-rating Otra vez/Difícil/Bien/Fácil (Anki UX
  adapt, SM-2/Leitner-lite native), device-only localStorage labelled
  not official progress; D1 review_state/log needs schema approval.
- QA guard html.d31-product. Production NOT deployed (D30 approval pending).
