# Registro de defectos — Spanish with Mo

Un solo registro. Campos/estados: docs/DEVELOPMENT-PROTOCOL.md; guards: docs/REGRESSION-TEST-MATRIX.md; batches: docs/CHANGE-LEDGER.md (D40).. Estado: `FIXED-LOCAL` = corregido y probado localmente con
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

## D25 — E2E UX 2026-12-30 (FIXED-PREVIEW, not ACCEPTED)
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
- Publicación: lote E2E 23 archivos subido en commit
  391c4c7d0ff94a30d299f444ac6221b425e4a2d2 (padre df5c2106, rama
  preview/owner-visible-20261229, 37 archivos con D26) y desplegado en
  el Preview aislado; verificado 2026-12-30: HEAD posterior 3af67da8,
  deployment ef2dcef0-6c90-44fa-88e1-3f358d3741ae, Version 87
  cb6cccf2-b598-4a77-8527-dfea51960379 100%, bindings ASSETS only,
  sin sesión 302 Cloudflare Access en /, /panel/, /api/me, /niveles/.
  Rollback: Version anterior 00134d86-d159-45eb-af32-1b0b5fcecad2.
  Marcadores servidos en public/: sideCollapse/swm_side_collapsed e
  ia-path (assets/swm-ia.js), Tajawal (assets/swm-type.css).
  NOT Mohamed-VERIFIED/ACCEPTED (PIN/visual pendiente).

## D26 — Mandatory execution 2026-12-30 (FIXED-PREVIEW, not ACCEPTED)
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

## D32 — Full product actualization batch 1 (IMPLEMENTED-LOCAL, NOT PROD)
- Specialists found P0 content copy errors: S08 §06 answers 8/8 copied
  from S07 (fixed), S07 reading 26 words vs questions + model letters,
  S08 vocab bank copied/duplicated, S06 model keys A/A (Mohamed decision).
- Fixed: IA double-load guard, IA nav scoped off teacher, S02/S03
  "¿Puedes decir", S05 option prefixes, S07/S08 reflexive/vosotros,
  S08 dictado/descanso models. Evidence docs/evidence/d32-20261230/.
- QA 197/0/9 SKIPPED, sync drift=0, check-site 0 hard. Production NOT
  deployed; D15/D17/D18 OPEN.

## D32 — Skills/toolchain (IMPLEMENTED-LOCAL, NOT DEPLOYED)
- 8 explicit skills added .agents (canonical) + .github mirror, sync gate
  tools/sync-skills.mjs --check drift=0 (9 skills incl. UX).
- Dev-only pinned toolchain installed (package.json): Playwright 1.66.1,
  axe 4.14.1, ESLint 10.17.0, Prettier 3.10.3, Stylelint 18.3.0,
  html-validate 11.30.0, ts-fsrs 6.0.1 prototype. .assetsignore excludes
  all dev files from student assets. Lighthouse/Pa11y/Lucide-pkg/H5P/LWT
  evaluated, not installed (catalog §O).
- Findings (real, unfixed): ESLint 3 errors (dupe keys app/tareas.js:9,
  assets/swm-i18n.js:2; redeclare burger app/teacher-shell.js:253),
  408 warnings; html-validate 146 files 88 errors/30 warnings
  (unique-landmark 30, aria-label-misuse 21, no-redundant-for 16,
  prefer-tbody 16); Stylelint 6 (deprecated property 4, shorthand
  override 2); Prettier 37 files unformatted (no bulk format).
- swm-plugins.js: loaded only es/test-nivel.html, used only
  assets/swm-placement.js; timer/recorder/adaptive/dashboard/i18n NOT
  integrated in lessons — do not claim otherwise. No student data in registry.
- Conflicts named: AGENTS rule34 direct-publish vs preview gate (newest
  Mohamed directive wins: dedicated non-main branch, preview only);
  A/B/C balance vs clave A; palettes per surface D17 OPEN; D15/D18 OPEN.
- D32 second review: option-handler P0 (210 buttons always red) fixed
  in S05/S07/S08; S08 descanso x4 fixed; IA collapse student-only.

## D33 — D30.2 design recovery batch 1 (IMPLEMENTED-LOCAL, NOT PROD)
- Route inventory: 146 HTML, 70 redirect stubs, 2018 buttons;
  docs/evidence/d33-20261230/route-inventory.json (css/js per route).
- Search: 5 teacher pages used glyph ⌕ vs SVG elsewhere -> unified
  Lucide-pattern SVG; .top .search focus-within navy ring (was
  invisible keyboard focus); student.js /gestion/ stub link -> direct
  /app/alumnos/.
- Buttons/focus/touch: .btn.gold now gold/navy-text (was navy, opposite
  semantics vs contract pages); .btn.sm 40->44px; focus-visible gold
  2.58:1 -> navy #0F2744 in swm-type; .wa-delete 24->44px.
- ESLint errors 3->0 (dupe authDomain app/tareas.js, dupe 'Tu cuenta'
  swm-i18n.js, burger redeclare teacher-shell.js). Stylelint 4->0 on
  theme/type/student/teacher-shell (font shorthand overrides restored
  intended line-height/weight; clip -> clip-path).
- QA 198 PASS / 0 FAIL / 3 SKIPPED / 5 AVAILABLE. html-validate
  146 files 88 errors/30 warnings (unchanged, open). Playwright/axe
  NOT RUN this batch: browser binary unavailable in subagent env
  (24 tests fail at launch, not assertions) — not counted as pass.
- Open: 1471 !important, 298 selectors in >1 file, 6 .btn systems,
  sidebar active 4 designs, dead CSS fonts.css 1.43MB/brand-watermark/
  old Tailwind (delete needs batch approval), D15/D17/D18.
- Preview publish: pending coordination with concurrent toolchain
  agent on same tree; Production NOT deployed.

## D34 — Strict execution / lessons system (IMPLEMENTED-LOCAL, NOT PROD)
- Canonical docs/LESSONS-LEARNED.md created (complaints, root causes,
  decisions, rejected, tools actually used, reference mapping observed
  2026-12-30 text-fetch only, unresolved, regression prevention);
  AGENTS.md + docs/SKILL.md point to it; future prompts must inherit.
- QA guard html.d34-lessons. References: no copied branding/text/
  prices/claims; Mo-unique constraints recorded.
- Production NOT deployed; Preview publish pending coordination.
- A11y Batch A (specialist): S03 7 landmark names + role=group + 4 tbody, student.js region/group roles x4, test-nivel quiz label. html-validate 88/30 -> 76/29 exactly predicted; sync drift=0. Batch B (S05/S06 parser + rest) open.
- UX specialist batch: IA loader student-only (never /app/* teacher), unidades mobile aria-current conditional, teacher .btn.gold navy override removed (gold canonical), calendario touch 44px. QA 200/0/3 skipped/5 available, sync drift=0. Open P1: assistant nav/search filtering + pending/visitor nav pruning (assistant destinations = Mohamed decision), student search, sesiones shell parity.
- D33 addendum (specialists): teacher nav Recursos/Comunidad ->
  ?preview=alumno (was bounce loop to panel); student Abrir sesión ->
  D29 overview (was old long es/clase); Preview /api/search synthetic
  labelled result (was always empty); Paso 0 (esc0/reto) now prepended
  to section 01 extraction in src+preview worker (was dropped:
  S02-S05,S07,S08 verified lengths 235-2562 chars; S01/S06 none).
  Open P0: S07 internal router data-pagina missing 02/03, S07-04
  questions not in text + Modelo letters, S06 model below floor
  (Mohamed decision), 5 nav systems, 9 orphan student destinations,
  Preview missing 14 routes in sync, dead assets deletion approval.

## D35 — Public recovery sections 10-23 batch 1 (IMPLEMENTED-LOCAL, NOT PROD)
- Homepage promised start-from-zero/A1 while only B1.1 published;
  hero/journey anchors rewritten by swm-ia.js to gated routes;
  static footer gated links. Fixed index.html + swm-ia.js, guard
  html.d35-public. Gold text contrast: #C99A2E on cream 2.43/white
  2.58 FAIL, #8A6A1F 4.75/5.05 PASS, gold on navy 5.84 PASS.
- Open: metodo/contacto/preguntas student shell for visitors,
  scheduling timezone/conflicts, S06/S07 keys (Mohamed/content),
  theme/floating duplicates. Production NOT deployed.

## D32 completion verification (2026-12-30)
- Second-review fixes verified present; lesson pill scrollIntoView + navy focus in src/preview worker. QA 201/0/3 skipped/5 available. Prettier 33 legacy remain. Playwright/axe NOT RUN browser blocker; Lighthouse NOT RUN. S06/S07/S08 source decisions BLOCKED owner. Preview publish BLOCKED concurrent divergence/no .git; production unchanged D29.

## D33 Batch 2 — stabilization (IMPLEMENTED-LOCAL, Preview publish pending coordination)
- D33 Batch1 verified 11/12 groups PASS; FAIL: preview extractPaso0 defined
  but never called -> fixed preview/worker.js (let + prepend, mirrors src).
- S07 internal router: pagina-seccion wrappers missing 02/03 (s2/s3 inside
  pagina 01) -> wrapped, pagina01 closed, s3 section/div closed; all 7
  data-pagina present. Guard html.d33-batch2.
- S07-04 Modelo letters all A vs correct C/B/B/A/C/A -> letters fixed to
  match options (Q1 C, Q2 B, Q3 B, Q5 C). Q1/Q4/Q6 evidence absent from
  26-word text (follow/improve, mother, ending) = owner decision, not invented.
- S07/S08 04 "Habla del texto" block after bank removed (04 rule:
  TEXT+QUESTIONS+BANK ONLY). Incident: first removal script deleted whole
  s4 (rfind bloque mismatch); restored s4 from GitHub preview 2c886562,
  reapplied fixes, img width/height restored from image data (48+48).
  Lesson: balanced-div removal by exact id only, verify section counts.
- QA 202 PASS / 0 FAIL / 3 SKIPPED / 5 AVAILABLE; check-site 0 hard.
  Playwright/axe/Lighthouse NOT RUN (browser binary unavailable subagent).
- Open: S06 model keys (Mohamed), S07 Q1/Q4/Q6 evidence, nav systems/
  orphans/sync gaps, CSS debt, dead-file deletion approval, D15/D17/D18.

## D36 — Real functionality: scheduling canonical + buttons (2026-12-30)
- Root cause: teacher calendario/alumnos wrote D1 class_sessions;
  student panel/calendario + herramientas used Firestore ent_ClassSlot.
  Teacher-scheduled class invisible to students and vice versa.
- Fix IMPLEMENTED-LOCAL: GET /api/my-sessions (own group, active B1.1,
  session_num from topic); student slotsInfo merges D1 (wins) + legacy
  Firestore read-only; herramientas POST/cancel D1-aware + merge load.
  NO silent migration, NO production data change; legacy cutover =
  Mohamed decision.
- Specialist P0s fixed same batch: slotsInfo infinite recursion;
  ends_at TZ shift (naive Cairo wall arithmetic in calendario/
  herramientas, alumnos Clase de hoy Cairo wall); conflict SQL
  T-vs-space datetime() normalization + postponed blocking; reschedule
  no longer forced postponed; assistant destination group by NAME
  guard; strict naive format validation (Feb-31/offset/Z rejected);
  POST requires group + https zoom; /start blocked from done/cancelled.
- Visual-function: --swm-focus shadow value broke outline (contract)
  -> #8A6A1F; student.css gold focus -> dark gold; night button
  aria-label; logo circular crop removed; Herramientas nav label +
  query-path icons; assistant nav hides Acceso + Pagos/Roles search.
- Preview synthetic class in /api/my-sessions for visual check.
- Guard html.d36-scheduling strengthened (no-recursion + normalize).
- Open: cross-group teacher double-booking policy (Mohamed), legacy
  ent_ClassSlot migration/cutover, next-class time-of-day grace,
  Playwright/axe/Lighthouse NOT RUN, production exact approval only.
- D36 batch2 (specialist audits 1+2): teacher-*.js was internal+
  assetsignored = staff shell dead in production candidate, Preview
  hid it -> kind teacher + assistant asset allowed + guard updated.
  Zoom join link now in /api/my-sessions (D1 settings) + panel
  Entrar a Zoom. Fake 40% progreso removed. IA/pages focus dark
  gold. Repaso dock lesson-only. Herramientas real D1 group names.
  Assistant notifications read scope. Exportar BI->Resumen, deep
  links solicitudes. Open: acceso Firestore duplicate form,
  rendimiento Firestore-only, tareas draft wipe, alumnos role-aware
  tabs, bell/pending nav, next-class time-of-day.

## D37 — App architecture / sidebar coherence (2026-12-30)
Root causes: 3 shells + late-injected IA layer mutating nav (observer),
860 vs 900 breakpoint gap (no sidebar, no bottom nav 861-900), sidebar
content ~1100px with Salir below fold, collapsed state hid Salir,
320px width rule at all widths, ia-main 110px desktop blank.
Fix: Niveles/Unidades+groups+mobile baked into student.js/swm-pages.js,
enhanceNav mutation + MutationObserver removed (swm:shell event),
900 breakpoint unified, width rule drawer-only, sticky foot, collapsed
keeps Salir icon, pages labels in span, ia-main padding, top shrink.
QA guard html.d37-shell. Remaining: acceso/rendimiento/tareas drafts,
teacher shell separate by role (intentional), public header separate.

## D38 — D36 baseline remaining defects (2026-12-30)
- Acceso grant form wrote Firestore students/allowed_students only;
  D1 is access authority, so grant did not open site. Fix: load
  /api/students + /api/groups (real group names/ids, no A-D), POST/
  PATCH /api/students canonical, legacy Firestore read-merge marked
  copia anterior, no Firestore access writes. Delete = suspend
  (no hard delete endpoint; data preserved, honest label in confirm).
- Rendimiento Firestore-only missed D1 submissions. Fix: merge
  /api/students + /api/submissions (D1 wins by email/source_id,
  legacy ent_Submission read-only, imported deduped). Mistakes still
  legacy ent_Mistake (no D1 list endpoint) — open.
- Tareas render wiped fb-/err- textarea drafts. Fix: capture before
  render + restore after + localStorage swm_tareas_drafts, cleared on
  corrected save. Task creation exists in Alumnos ?tab=tareas
  (POST /api/tasks); Tareas header now links Crear tarea grupal.
- Alumnos tabs not role-aware: assistant saw Roles/Solicitudes +
  payment controls, server rejected later. Fix: myRole from /api/me,
  assistant tabs = alumnos/niveles/sesiones/tareas, top actions
  hidden, ficha payment hidden; server already strips payments and
  blocks roles/payments/approve. 
- Notifications bell dead before auth + pending full nav. Fix: bell
  disabled with reason until bellInit after gate; pending/visitor/
  non-B1.1 nav restricted to Panel/Perfil/Ayuda/Niveles, bell hidden.
- Upcoming by day only: finished today stayed next. Fix: Cairo
  datetime, end = ends_at or start+120, running class still current,
  postponed future still upcoming (D36 preserved).
- Assistant leaks (D37 P0): GET /api/groups/:id/previous-session and
  GET /api/tasks/:id/submissions had no canGroup (GET bypassed the
  non-GET assistant guard). Fix: canGroup both. Submission audio was
  owner-only (isTeacher==owner): dynamic teacher + assistant of own
  group now allowed, student own only.
- Teacher cross-group double-booking: conflict check is per-group
  only. NOT enforced silently — owner decision required (one teacher
  cannot be in two Zooms; but parallel groups/assistant-led may be
  intended). Present decision, no policy invented.
- Guard html.d38-baseline; acceso/teacher-error guards updated to
  D1 contract strings (not weakened: same honest-error intent).

## D39 — Architecture / owner dashboard / session operations (2026-12-30)
- Sessions was catalog label in teacher nav while operations hid as
  Calendario. Fixed: permanent «Sesiones y calendario» workspace,
  status filters+counts, Terminar sesión, Pasar lista; catalog renamed
  Contenido B1.1. Owner Panel ops map 8 real destinations.
- Video: keep Zoom; Workers host site, not classroom. No provider
  install/purchase without owner decision.

## D40 — Permanent protocol + D39 closure (2026-12-30) IMPLEMENTED-LOCAL/PREVIEW
- ID D40 | Ruta: docs/* + /app/calendario/ + /app/herramientas/ + teacher
  search + PATCH /api/sessions/:id | Reproducción: protocol docs absent;
  Pasar lista lost session context; search missed Niveles/Grupos/Avisos;
  PATCH allowed any status jump and ignored zoom_url; Preview sessions
  empty so status filters unmeasurable. Esperado: canonical protocol +
  matrix + ledger; deep-link session_id; discoverable search; transition
  guard 409 + zoom_url https; 5 synthetic sessions one per status.
  Actual: all above. Severidad P1 (process) / P2 (closure). Causa raíz:
  inheritance lists buried/duplicated, no canonical protocol; context not
  carried in link; search index incomplete; no transition contract.
  Corrección: 3 docs + pointers AGENTS/SKILL/panel-contract/lessons/
  regression skill; calendario→herramientas?session_id&group&topic,
  herramientas banner+group preselect+class_session_id on attendance/
  absence records; SEARCH_EXTRA Niveles/Grupos/Avisos; worker transition
  map + zoom_url patch (production candidate local, NOT deployed);
  preview synthetic 5 sessions. Prueba: html.d40-protocol guard +
  node --test tests/d40-preview-sessions.test.mjs (functional fetch).
  Evidencia: docs/evidence/d40-20261230/README.md. Estado: see ledger.
  NOT RUN: Playwright/axe/Lighthouse, owner PIN measurement.
- D40 correction (specialist): Pasar lista canonical = alumnos D1 deep-link session_id+group_id, exact session, no phantom create; herramientas Firestore attendance legacy decision pending. Search Niveles→alumnos tab niveles, Avisos→calendario?avisos=1 modal. Live edit keeps live option. Attendance server group-match + cancelled 409 (candidate local).
- ID D41 | Ruta: GET /api/groups/:id/previous-session +
  GET /api/tasks/:id/submissions (src/worker.js) | Reproducción: assistant
  grupo 1 pide grupo 2 / tarea de grupo 2 por id; tarea inexistente vs ajena;
  entrega legacy de alumno grupo 2 en tarea grupo 1. Esperado: 403 servidor
  sin datos ni oracle; owner/teacher intactos. Actual antes D38: sin
  canGroup (fuga total). D38 añadió canGroup pero quedaba: canGroup(null)=true,
  404-vs-403 oracle en submissions, sin filtro grupo del alumno anidado.
  Severidad P0 seguridad. Causa raíz: guard no-GET no cubre lecturas por id;
  filtro por recurso padre sin filas anidadas. Corrección D41: canGroup
  fail-closed + Array.isArray, assistant 403 idéntico inexistente/ajena,
  AND s.group_id=? en submissions assistant; previous-session assistant
  AND (t.id IS NULL OR t.group_id=?) sin título tarea ajena; autorización
  antes de ensureReviewSchema DDL. Prueba funcional:
  tests/d41-security-groups.test.mjs (JWT RS256 firmado local + JWKS stub +
  mock D1) owner/teacher/assistant asignado/cruzado/unauth 401/student/
  sin grupo/allowed_groups inválido/inesperado — 7/7 PASS. Guard
  html.d41-security-groups. Evidencia docs/evidence/d41-20261230/README.md.
  Estado: FIXED-LOCAL (production candidate; Preview synthetic no prueba
  D1; producción D29 hasta aprobación exacta de Mohamed). NOT RUN:
  Playwright/axe/Lighthouse, cuenta real Mohamed.

## D42 — Homepage footer / typography / theme menu (2026-12-30)
- ID D42 | Ruta: / footer publico + #swm-theme-btn | Reproducción: abrir
  homepage 360-1440 y cambiar tema. Esperado: jerarquía clara, ruta real,
  menu Día/Noche/Sistema accesible. Actual antes: footer inyectado por JS
  borraba el footer HTML, CSS repetido en index/theme/contract, texto
  «Niveles hasta B1 · Sesiones por Zoom» fijo, toggle sin menú.
  Severidad P2 UX. Causa raíz: tres capas CSS + oferta hardcodeada en
  varios sitios + botón toggle. Corrección: SWM_OFFER único en
  swm-theme.js, footer con diagrama A1→A2→B1 (solo B1.1 publicado),
  data-offer en homepage, dropdown un sistema swm_theme con teclado,
  CSS final D42 responsive 360/390/430/tablet/desktop y RTL lógico.
  Prueba: tests/d42-footer-theme.test.mjs 3/3 + guard html.d42-footer-theme.
  Evidencia docs/evidence/d42-20261230/README.md. Estado FIXED-PREVIEW
  pendiente commit/deployment en ledger. NOT RUN: Playwright/axe/
  Lighthouse/screenshots (sin browser binary), medición Mohamed.

## D43 — Full-stack rearchitecture batch 1: parity + canonical nav + session guards (2026-12-30)
- ID D43 | Rutas: student shells/catalog, /api/sessions, /api/attendance,
  app/calendario | Reproducción: NAV alumno duplicado student.js/swm-pages.js;
  POST sesión aceptaba cualquier https Zoom; /start no validaba host;
  assistant attendance solo guard por student_id; calendario ofrecía
  live→scheduled y botones done/cancelled. Esperado: un dueño nav, paridad
  14 destinos, Zoom zoom.us consistente, assistant fail-closed por sesión,
  UI = contrato transiciones. Actual antes: duplicación y divergencia.
  Severidad P1 arquitectura/P0 assistant. Causa raíz: shells crecieron por
  copia; validación Zoom por handler. Corrección: assets/swm-student-nav.js
  único importado por student.js+swm-pages.js (sync public), parity matrix
  docs/FUNCTIONALITY-PARITY-MATRIX.md, POST/start zoom.us, assistant
  session_id canGroup, calendario opciones por estado + botones por estado.
  Prueba: tests/d43-architecture-parity.test.mjs 2/2, d40+d41+d43 10/10,
  QA 210/0/3/5, guard html.d43-architecture-parity.
  Evidencia docs/evidence/d43-20261230/README.md. Estado FIXED-PREVIEW
  (worker producción candidato local). NOT RUN: Playwright/axe/Lighthouse,
  medición Mohamed, D1 producción. Pendiente decisión: herramientas legacy,
  cross-group, multi-teacher, dead-file deletion.

## D44 — Mobile nav/drawer duplicated ownership (2026-12-30)
- Route/component: student shells app/student.js + assets/swm-pages.js
  (panel/sesiones/catalog mobile). Reproduction: same mobile-nav markup and
  drawer logic copied in both; fixing one left the other stale.
- Expected: one authoritative owner. Actual: two verbatim copies.
- Root cause: D43 unified NAV data only; behaviour stayed duplicated.
- Severity/priority: P1 architecture. Fix: MOBILE_NAV + mobileNavHtml +
  initDrawer in assets/swm-student-nav.js; both consumers migrated, same
  routes/icons/aria-current/inert/scrim/scroll-lock/focus-trap/Escape/900px.
- Regression: tests/d44-mobile-nav-drawer.test.mjs (functional fake-DOM)
  + guard html.d44-mobile-nav-drawer. Evidence docs/evidence/d44-20261230/.
- Status: FIXED-PREVIEW, deployment e61b6cb7/version 3a5ac26b 100%.

## D45 — Redesign integrity + requirements registry (2026-12-30)
- Routes/components: catalog shell assets/swm-pages.js; /api/present;
  /api/feedback; written/session resubmission; assistant mistakes/notifications.
- Reproduction: catalog mobile always Sesiones + aria-controls nav not aside;
  present GET ReferenceError acc; feedback cross-student submission; resubmit
  kept old score/feedback; assistant body-less writes always 403.
- Expected: route active, drawer target aside, present 200, feedback own
  submission only, resubmit clears review, assistant own-group actions work.
- Root cause: hardcoded mobile key; acc/accP rename miss; parent-only guard;
  update omitted review fields; guard could not derive group. Severity P0/P1.
- Fix: active key from STUDENT_NAV, aside id, accP.role, submission ownership
  403, score/feedback/reviewed_at NULL, guard derives mistake/notification.
- Regression: tests/d45-redesign-integrity.test.mjs 3/3 + guard
  html.d45-redesign-integrity. Evidence docs/evidence/d45-20261230/.
- Status FIXED-PREVIEW for catalog/registry; worker FIXED-LOCAL candidate.
  NOT RUN browser/owner/production D1.

## D47 — Educational preservation / session entry-exit (2026-12-30)
- Route/component: student panel, teacher calendario modal, lesson overview/sections. Reproduction: Zoom shown before class; teacher start/end for every non-done state, no confirm, leave/end/Zoom confused; conversation/video next action unclear; broken image no fallback.
- Expected: state-aware join/wait, teacher start only scheduled/postponed, enter live, end confirm, exit view distinct; original method/content preserved; 04 untouched.
- Actual/root cause: panel rendered zoom whenever link existed; modal buttons by exclusion; lesson shell had no edu strip/fallback.
- Severity P0 session UX / P1 presentation. Fix: assets/swm-session-entry.js, student panel, calendario modal, worker educationStrip sec03/05 + image fallback + Salir a Mis sesiones, CONTENT-PARITY-MATRIX. No generated images/faces (standing rule overrides suggestion).
- Regression tests/d47-educational-preservation.test.mjs 5/5 + guard html.d47-educational-preservation. Evidence docs/evidence/d47-20261230/README.md. Status FIXED-PREVIEW pending deployment; worker production candidate local. NOT RUN browser/owner/production.

## D46 — Preview access, session transitions, D1 attendance, niveles drawer, logout (2026-12-30)
- Routes/components: Preview /login/ + POST/DELETE /api/access-cookie;
  /api/my-attendance; POST /api/attendance(+/batch); PATCH /api/sessions/:id/start;
  app/student.js panel/asistencia; app/alumnos, app/herramientas, app/calendario;
  niveles/unidades + assets/swm-ia.js/css.
- Reproduction: Preview login POST returned {ok,preview} without role/destination
  so client stayed on login with error; logout DELETE required Bearer clients never
  send (401, cookie lived up to 1h); student attendance read Firestore only, no
  my-attendance; herramientas/alumnos parallel Firestore writes + invented
  «Clase de hoy»; duplicate start re-notified; niveles/unidades replaced
  document.body.innerHTML and mobile Más was a link to /aprendizaje/.
- Expected: owner enters Preview via normal login to /app/profesor/; logout always
  expires own cookie; D1 canonical attendance, legacy read-only fallback, atomic
  batch, no future/pending/done/cancelled/cross-group records, no invented today;
  duplicate start = enter already-live; niveles/unidades canonical drawer.
- Root cause: Preview contract narrower than production client; DELETE behind
  Bearer gate; attendance split D1 write/Firestore read; IA shell predates D44 owner.
  Severity P0 access/logout/attendance integrity, P1 niveles nav.
- Fix: preview POST full owner contract + synthetic cookie; DELETE before token
  gate, same-origin if Origin present, always Max-Age=0; GET /api/my-attendance
  active own group; batch validate-all-then-DB.batch; assistant guard resolves
  items[].session_id; herramientas legacy read-only notice; alumnos no invented
  session + one batch call; student attendanceInfo D1 wins, legacy fallback;
  start already_live; niveles/unidades #ia-root mount + STUDENT_NAV/initDrawer Más.
- Regression: tests/d46-access-session-attendance.test.mjs 6/6 + guard
  html.d46-access-session-attendance. Evidence docs/evidence/d46-20261230/.
- Status: FIXED-LOCAL production candidate (src/worker.js not on Preview branch,
  D41 not bundled); Preview FIXED-PREVIEW commit 66c3ae06 deployment a7884391/version 30fbcb0a 100%.
  NOT RUN browser/Playwright/axe/Lighthouse, Mohamed PIN/phone, production D1.

## D48 — Zoom URL leaked outside entry window (2026-12-30)
Route /api/my-sessions + /api/settings/zoom. Repro: active student fetched settings anytime. Expected: usable URL only live/in-window. Actual: settings returned both URLs always; live/no-end open forever; PATCH/POST could create live. Root: UI hiding only. Severity P0. Fix: server window, settings student blank, live only /start, conditional update, present strict/expiry. Regression tests/d48-session-zoom-window.test.mjs 3/3. Status IMPLEMENTED+TESTED local, Preview pending, owner not verified.

## D49 — Fragmented visual identity / oversized type / inconsistent controls (2026-12-30)
- Route/component: 74 real HTML pages across public/auth/student/IA/catalog/lesson/teacher/placement; 72 redirect stubs preserved.
- Reproduction: multiple CSS owners/tokens, headings up to 52–56px in IA/pages/student layers, logo/button/form/nav dimensions varied by shell, wide empty margins and inconsistent dark surfaces.
- Expected: one design system, canonical navy/cream/gold, compact hierarchy, shared logo/buttons/icons/forms/nav, intentional mobile, true-black night, content/permissions preserved.
- Actual/root cause: page/shell CSS grew by copy; type/theme/contract/student/teacher/pages/ia/session/auth layers competed.
- Severity P1 visual/product. Fix: assets/swm-design-system.css single token/component layer imported by swm-type+swm-theme, synced public; semantic tokens, compact type, 1240/74ch layout, logo 40/36 contain, buttons/forms/tables/nav/dialog/dark/RTL/reduced-motion. Alternate palette/Build Your Future rejected; no generated images/content change.
- Regression: tests/d49-design-system.test.mjs 3/3 + guard html.d49-design-system. Evidence docs/evidence/d49-20261230/README.md + docs/VISUAL-PARITY-MATRIX.md.
- Status IMPLEMENTED+TESTED local, Preview a1638870 Deployment f85f0c15 Version bf1d16b2 100%; VISUALLY NOT RUN (Chromium WebGL policy), OWNER NOT VERIFIED.

## D49B — No learning-flow infographic / no canonical session-material PDF (2026-12-30)
- Route/component: homepage #metodo + lesson overview /sesiones/b1/b1-1/0N/ + Repaso PDF.
- Reproduction: overview was equal cards without minutes/speaking purpose; only PDF was generic Repaso activities on long lesson, not session material from canonical content.
- Expected: 7-step 120-minute flow, textbook presentation, real A4 student PDF without hidden answers/teacher notes.
- Actual/root cause: D49 unified visual tokens but did not add information-design/material owner.
- Severity P1 learning/product. Fix: flow 15+30+15+20+25+10+5, homepage minutes, textbook layer in design-system owner, assets/swm-session-material.js single PDF owner from rendered same-origin lesson with answer/teacher/control/Arabic exclusion, captions/credits retained, page numbers.
- Regression: tests/d49b-learning-experience.test.mjs 5/5 + guard html.d49b-learning-experience. Evidence docs/evidence/d49b-20261230/README.md.
- Status IMPLEMENTED+TESTED local; Preview deployment recorded in final report; VISUALLY NOT RUN, OWNER NOT VERIFIED. Full visual e-book photos/Arabic remain pending, not claimed.

## D49C — D48 closure: hidden bank/highlights/extraction controls/S08 images (2026-12-30)
- Route/component: S06 section 04 bank; S04/S05/S07/S08 reading; canonical section shell both workers; S08 figures.
- Reproduction: S06 TARJETAS held 24 words but rendered 12 essentials and dropped t[2] example; S05 plain <mark> had no class, S07/S08 reading lacked #bloqueLectura, S04 span.hl-* needed generic contract; extracted sections lost Presentar/Panel/بالعربي/Libro; ls-top nowrap squeezed 390px; S08 84 figures were the duplicated S03-S05-S08 pool, mismatch/unverified.
- Expected: all existing source content reachable, highlight visible, original controls in extracted sections, mobile header wraps, no misleading image.
- Root cause: essentials-only render; markup/CSS selector drift; theme/header layer stripped by extraction; image pool rotation.
- Severity P1 learning/product. Fix: S06 remaining 12 in details + example on every card (24 total, 48 still source-pending, none fabricated); S05 mark.hl, S07/S08 #bloqueLectura, design-system .hl-vocab/.hl-que/mark.hl contract; lessonTools() in src+preview workers (Presentar fullscreen, Panel, بالعربي opens Arabic details, Libro overview, Descargar via single session-material owner), ls-top wraps ≤640px; S08 84 figures default-deny to text cards preserving caption sentence, photo credit removed with photo, alt-only text not retained.
- Regression: tests/d49-closure.test.mjs 5/5; d47 parity updated for text cards. Evidence docs/evidence/d49c-20261230/README.md.
- Status IMPLEMENTED+TESTED local; Preview deployment in ledger/report; browser/screenshots/axe/Lighthouse NOT RUN (Chromium WebGL policy exit 13), OWNER NOT VERIFIED. S06 48/clips 5-8/keys, S07 reading/audio/usos, S08 bank source remain owner/source decisions.

## D50 — Next action/teacher queue/search duplication (2026-12-30)
- Route/component: student panel/mis-tareas; teacher-summary/profesor/tareas; teacher shell header/footer.
- Reproduction: panel said "empieza por la primera" while my-tasks newest-first, no task/due/anchor; load failure fell through to Repaso; teacher KPI counted unreviewed only within latest 8, oldest buried, no deep link; local+global search both in header.
- Expected: earliest-due named task deep-linked; honest unknown on failure; real FIFO review total/oldest assistant-scoped; one header search + contextual page filter.
- Root cause: presentation used counts/latest slice instead of due/submitted ordering; two search owners shared header.
- Severity P1 product/UX. Fix: student due sort + anchors + written due; worker review_queue predicate reviewed_at/status/feedback + gidFilter; Profesor CTA; Tareas ?submission= + FIFO pending; teacher-shell moves local search element to content toolbar; design-system footer/journey/search contract. Canonical identity preserved, no content/Zoom/auth change.
- Regression: tests/d50-overnight-action-queue.test.mjs 5/5 + guard html.d50-overnight-action-queue. Evidence docs/evidence/d50-20261230/README.md.
- Status IMPLEMENTED+TESTED local; Preview deployment in ledger/report; browser/owner/production NOT RUN.

## D52 — Public footer missing on niveles/unidades/privacidad; Preview privacidad 404 (2026-12-30)
- Route/component: /niveles/, /unidades/, /privacidad/ + shared footer owner assets/swm-theme.js + tools/sync-preview-public.mjs.
- Reproduction: open those public routes: no .swm-footer-pro; footer Privacidad href /privacidad/ absent from Preview public/.
- Expected: one shared public footer on public routes, every footer destination resolves in Preview; lesson/app/login unchanged.
- Actual/root cause: footer pub gate listed only /, sesiones, preguntas, contacto, es non-clase; sync DESTINATIONS omitted privacidad.
- Severity P1 public coherence/dead Preview link. Fix: gate adds niveles/unidades/privacidad; sync adds privacidad. No copy/content/price/group/session-count change: 900/1000/1200, max-6 and 96-session claims remain unpublished pending explicit owner decision (standing offer hasta B1, B1.1 8, WhatsApp).
- Regression tests/d52-public-footer-offer.test.mjs 5/5 + guard html.d52-public-footer-offer. Evidence docs/evidence/d52-20261230/README.md.
- Status IMPLEMENTED+TESTED local; Preview in ledger/report; browser/owner NOT RUN.

## D51 — B1.1 session catalog copied in six browser consumers (2026-12-30)
- Route/component: student shell, catalog pages, calendario, herramientas, SWMStore, activity tracker.
- Reproduction: grep for `b11-s01-anecdotas` found independent n/title/slug arrays (plus summaries in swm-pages) in six browser consumers; a title/slug correction had to be repeated and could drift.
- Expected: one immutable published B1.1 catalog owner; every browser consumer derives from it; routes, titles, summaries, roles, scheduling and attendance unchanged.
- Actual/root cause: each shell grew its own catalog copy before shared nav/entry owners existed.
- Severity P1 architecture/drift. Fix: `assets/swm-session-catalog.js` single frozen owner (`SWM_B11_SESSIONS`, versioned URL), migrated student/pages/calendario/herramientas/store/activity; theme loaders chain catalog→store/activity after DOM parse to avoid duplicate injection; lesson workers emit catalog before activity; sync allowlist includes catalog. Server worker catalogs and static HTML/i18n/content-keyed maps remain separate scopes, not silently claimed migrated.
- Regression: tests/d51-session-catalog.test.mjs 3/3 (exact n/title/slug/summary parity, frozen, six consumers, store copies/B1.1-only) + guard html.d51-session-catalog. Evidence docs/evidence/d51-20261230/README.md.
- Status IMPLEMENTED+TESTED local; Preview deployment in ledger/report; browser/owner/production NOT RUN.

## D53 — Preview missing 13 canonical routes (2026-12-30)
- Route/component: tools/sync-preview-public.mjs DESTINATIONS/sesionesTree.
- Reproduction: root index inventory 144 vs public 131; app/bi/es/creditos/
  gestion/mfa/profesor/reset-password/solicitudes/B2 routes 404 in Preview.
- Expected: owner Preview serves every canonical route; B2 noindex/unadvertised.
- Actual/root cause: sync allowlist omitted destinations and b2 tree.
  Severity P1 owner measurement/product parity.
- Fix: add exact destinations + b2 tree; creditos generated page drops
  446KB Fraunces link, canonical unchanged. No auth/content/data change.
- Regression tests/d53-preview-route-parity.test.mjs 3/3 + guard
  html.d53-preview-route-parity. Evidence docs/evidence/d53-20261230/.
- Status IMPLEMENTED+TESTED local; Preview deployment in ledger/report;
  browser/owner/production NOT RUN.

## D54 — Extracted lesson tools duplicated and semantically drifted (2026-12-30)
- Route/component: /sesiones/b1/b1-1/0N/0M-* lessonTools in preview/src workers.
- Reproduction: fullscreen request rejection was unhandled; Escape outside fullscreen did not exit clean mode or restore scroll/focus; بالعربي closed manually opened details and missed S06 body.con-arabe; Panel navigated to /panel/ although original S06 Panel is in-session panelTablero.
- Expected: one behaviour owner, honest fullscreen fallback, Escape/exit restoration, Arabic manual state preserved, Panel shows current session/step context.
- Actual/root cause: D49C restored controls as duplicated inline scripts in both workers with simplified semantics. Severity P1 session UX/vinculación.
- Fix: assets/swm-lesson-tools.js single owner; workers emit same markup + versioned script; clean-screen fallback; scroll/focus restore; Arabic snapshot + con-arabe; in-session Panel details; Preview sync allowlist.
- Regression tests/d54-lesson-tools.test.mjs 5/5 + guard html.d54-lesson-tools. Evidence docs/evidence/d54-20261230/.
- Status IMPLEMENTED+TESTED local; Preview bc5c336 deployment 9967586b version f71f9ecd 100%; browser/owner/production NOT RUN.

## D55 — Authenticated API transport and teacher role gate copied across shells (2026-12-30)
- Route/component: student shell + alumnos/tareas/calendario/acceso/rendimiento/profesor/herramientas.
- Reproduction: grep getIdToken/fetch("/api") found independent token-race, abort, Authorization, JSON and /api/me role-gate copies with divergent timeout/error contracts.
- Expected: one authenticated API/role owner; every consumer migrated; page messages, return-vs-throw, role sets and side effects preserved; unconfirmed identity never treated as student.
- Actual/root cause: each shell grew its own transport before shared owners existed. Severity P1 architecture/security-consistency.
- Fix: assets/swm-api-client.js frozen SWM_API.request/me; eight consumers migrated; Preview sync; audit-buttons canonical exclusions. Audio blob and cookie-clear remain distinct.
- Regression: tests/d55-api-vinculacion.test.mjs 5/5 + guard html.d55-api-vinculacion; D40-D55 66/66; QA 224/0/3/5. Evidence docs/evidence/d55-20261230/.
- Status: IMPLEMENTED+TESTED local; Preview deployment in ledger/report; browser/owner/production NOT RUN.

## D56 — Server lesson catalog/step-nav duplicated in both workers, S1 title drift (2026-12-30)
- Route/component: /sesiones/b1/b1-1/0N/ overview + section shell in src/worker.js and preview/worker.js; S06 §04 heading; S08 reading highlights.
- Reproduction: grep LESSONS showed Preview "Anécdotas: ¡qué me pasó!" vs production/catalog "Anécdotas"; SECTIONS/stepsNav/goalStrip copied verbatim in both workers. S06 heading said "Las 12 palabras" after D49C made 24 reachable. S08 had 7 span.hl and 0 <mark>.
- Expected: one owner for server lesson data/nav; heading counts reachable bank; highlights semantic.
- Actual/root cause: D51 unified browser catalog only; server copies remained hand-maintained. Severity P1 architecture/drift, P2 content count.
- Fix: tools/sync-lesson-shell.mjs generates LESSONS (from D51 catalog) + SECTIONS + stepsNav + goalStrip between markers in both workers, --check drift gate; old hand copies removed. S06 heading 24. S08 span.hl→mark.hl (class/CSS preserved). No content invented/reduced; fundamentals preserved.
- Regression: tests/d56-lesson-shell-owner.test.mjs 3/3 + guard html.d56-lesson-shell-owner. Evidence docs/evidence/d56-20261230/README.md.
- Status FIXED-PREVIEW (commits 8656168b..f6bbf2637b03c9ef67817b5857526a7ab7f67f37, 17 files in 5 pushes after 413 split; deployment f1a2b6b2-fc99-421d-988c-fc34fcd0cab4, Version 90 cc85f347-8b61-429f-b2a0-a59b4a5f1323 100%, 2026-12-30T15:32:28Z, ASSETS only, Access 302; rollback Version 89 4c4455c3 / pre-batch Version 88 8878e67f); browser/owner/production NOT RUN. Remaining restructure stages (shell/CSS layers D17, S7/S8 source content, S6 clips/bank/keys) stay open owner/source-gated.
- D56 addendum: Preview exact slugs/media rewrite/503, Presentar nav visible, IA 900px breakpoint; stage1/2 remaining P1/P2 in evidence README.

## D57 — Urgent S07 PDF leak/task link/notification/S08 keys (2026-12-30)
- Route: session PDF, /mis-tareas, teacher notifications, S08 sections, S07 04, S06 03.
- Repro: S07 PDF Modelo x10 (details without resp class); D1 session submission did not mark task done; teacher notification had no submission link and unread counted latest 50; evaluations assistant SQL missing JOIN; S08 answers/data keys in student HTML; S07 bank 48 mismatched figures; S06 pending-video internal block student-visible.
- Root: class-only sanitizer; Firestore-only done; notification schema lacked link; extraction served source verbatim.
- Fix: summary-label sanitizer; source_id done; additive link/submission_id + true unread; JOIN; role-aware S08 strip (Preview always), S07 figures default-deny, duration/label/TTS/MIME honesty, S06 internal block removed, skill template + SKILL corrections. No content invented; S07 reading/clips/audio, S06 bank48/clips/keys, S08 bank remain source/owner blockers.
- Regression tests/d57-urgent-s07.test.mjs + guard html.d57-urgent-s07. Evidence docs/evidence/d57-20261230/README.md. Status IMPLEMENTED+TESTED local; deployment in ledger/report; browser/owner NOT RUN.

## D58 — teacher shell raw menus + homepage internal labels (2026-12-30)
Route /app/profesor/ + /app/alumnos/ + homepage + lesson shell.
Repro: owner screenshot 18:01 production. Expected: one sidebar nav,
one compact language selector, one closed theme dropdown, no badge
overlap, Solicitudes real zero. Actual: raw open menus, badge overlap,
KPI —. Root cause: theme JS without theme CSS on profesor/alumnos;
counts.pending absent at zero; fixed internal badge. Severity P0 shell.
Fix: theme.css both pages, closed-by-default design-system rules, badge
removed, counts:{active:0,pending:0,...}, homepage actions/nav/labels,
lesson width/rhythm. Regression tests/d58 + QA html.d58. Status
IMPLEMENTED+TESTED local; production pending exact release.

## D59 — binary media 404 + cache versions + false zero (2026-12-30)
- Route: production /assets/logo-mo.png + home photos 404; teacher
  shell stale assets; /api/teacher-summary false zero on D1 failure.
- Root cause: binaries never pushed (UTF-8 connector), Preview base64
  masked it; D58 changed code without bumping asset version URLs;
  closed-menu rules in a stylesheet teacher pages never load;
  q() swallowed DB errors into counts 0.
- Fix: src/media-data.js worker-served original media, ?v=20261230-d59,
  rules in teacher-shell.css, badge CSS deleted, qOrNull+errors,
  group duplicate 409, duplicate controls removed, fallback nav.
- Regression: tests/d59-baseline-shell-media.test.mjs 5/5; D40-D59
  83/83; QA html 212/0. Status: IMPLEMENTED+TESTED local; deployment
  recorded in CHANGE-LEDGER; NOT OWNER VERIFIED / NOT ACCEPTED.

## PHASE0-DOCS — contradictory instruction/skill/docs (2026-12-30)
- Route/component: AGENTS.md rule 34 vs branch/Preview/D59 production
  gates; .agents vs .github duplicate skills; docs/SKILL.md stale
  permission/repo/logo/palette/Build Your Future lines; panel-contract
  stale swm-design.css + swm-v3 layer; UX skill citing missing
  CORE-PRODUCT/CAPABILITY/PROFESSIONAL-SPEC docs; README without
  precedence/reading order.
- Expected: one precedence (Mohamed latest > AGENTS > DEVELOPMENT-
  PROTOCOL > SKILL > domain docs > trackers > evidence), D59 production
  boundary, canonical .agents skills + generated .github mirror, real
  API/mobile/auth-privacy/status rules, screenshot defects as regression
  criteria, original logo only (never globe/speech-bubble).
- Actual/root cause: dated rules accumulated without superseding in
  place; trackers and old skill text read as authorization.
- Severity P1 process (wrong publish/auth decisions). Fix: Phase 0
  in-place edits to instruction/skill/docs files only, no app code.
- Regression: path/link existence script + sync-skills --check drift=0
  + grep for superseded direct-publish wording outside SUPERSEDED notes.
- Status IMPLEMENTED local (docs only); commit/deployment by parent;
  NOT OWNER VERIFIED / NOT ACCEPTED.

## D60 — profesor nav text swallowed + alumnos cards + lesson shell (2026-12-30)
- Route: /app/profesor/ (owner screenshot 18:57 production), /app/alumnos/, lesson sections, S08.
- Reproduction: sidebar empty except tiny icon + Español; Nada/Nour letter-by-letter, oval avatar; Actividad —.
- Root cause: teacher-shell.js nav innerHTML operator precedence (`'<svg>'+I[x]||I[fallback]+'</svg><span>label'`) swallowed label/closing tags; alumnos flex min-content + overflow-wrap:anywhere + shrinkable avatar + nowrap badge; herramientas orphan fragment syntax error; lesson activation class never set, Sistema ignored, Arabic RTL flip, S08 strip deleted 111 Arabic helps; served logo was 120px white-bg variant not original 64px favicon-mo.
- Fix: parentheses, compact cards, static fallback nav 7 routes, original logo bytes via media-data + transparent brand, search padding, group name exact, KPI groups/next honest, attendance POST /api/attendance/batch, lesson-tools owner (Sistema/LTR/Arabic RTL block/aria-live/touch44/mobile prev-next), S08 Arabic preserved keys stripped, cache d60.
- Regression: tests/d60-teacher.test.mjs + d60-student.test.mjs; D40-D60 96/96; QA 227/0/3/5.
- Status IMPLEMENTED+TESTED local; deployment in ledger; browser/Playwright/axe/Lighthouse NOT RUN (no browser binary/WebGL); NOT OWNER VERIFIED/ACCEPTED.

## D61 — competing nav owners + hardcoded identity + actividad (2026-12-30)
- Root: static fallback nav AND JS innerHTML rewrite (two owners);
  hardcoded Mohamed/Profesor B1.1 in 7 routes; local-search icon
  absolute (design-system) overlapped placeholder; one failing
  activity subquery killed the whole 7-day chart with no retry/log.
- Fix: static HTML sole nav owner, JS enhances only; identity from
  /api/me via guard (SWMTeacherIdentity); icon in flex flow;
  3 independent activity queries + retry + console.error; cache d61.
- Regression: tests/d61-teacher-shell-owner.test.mjs.

## D62 — teacher-shell.css duplicate layers / !important (2026-12-30)
- Route: 7 teacher areas loading app/teacher-shell.css (274 lines,
  227 !important occurrences) — remaining D60 gap.
- Root cause: dated restyle layers stacked; earlier declarations
  shadowed by later same-selector/context winners.
- Fix: dependency check (per-page CSS order differs, JS injects
  styles) then dead-declaration elimination only; winner map
  920/920 identical; 244 lines, 190 !important; cache d62.
- Regression: tests/d62-teacher-shell-dedup.test.mjs; D40-D62
  101/101; QA 226/1 (preview drift intentional, public preserved).
- Status IMPLEMENTED+TESTED; deployment in ledger; browser NOT RUN;
  NOT OWNER VERIFIED/ACCEPTED.

## D73 recovery audit + native motion (2026-12-31)
Route all public/student/teacher/lesson surfaces. Repro: nine UI/animation candidates vs vanilla identity; motion rules scattered, numeric KPI width can jitter, dialog/progress transitions inconsistent. Expected: coherent light/dark brand motion, reduced-motion, no React/Tailwind/dependency or liquid-glass contrast/perf risk. Actual: candidates mostly React/Tailwind or conditional; native layer lacked shared easing/motion tokens. Root: no single motion contract in design owner. Severity P2. Fix: D73 block in assets/swm-design-system.css (easing/motion tokens, tabular KPI, details/tab/progress/dialog/card transitions, hover only fine pointer, reduced-motion off), catalog §R nine decisions. Regression tests/d73-recovery-motion.test.mjs. Status IMPLEMENTED+TESTED local; release candidate isolated separately; NOT OWNER VERIFIED/ACCEPTED.

## D74 mobile gated/views (2026-12-31)
Route / 390x844+360x800. Repro: long marketing scroll and 8 full session cards wall on mobile; listening sample requested without approved public source. Expected: compact views/tabs, gated session selector/preview/request/login, honest listening dialog, approved identity. Fix: mobile tab views Overview/Sessions/How/Method/Levels/FAQ/Contact (content preserved in DOM, desktop unchanged), gated selector built from existing cards, listening dialog with login/request and Arabic isolate, no fake audio/transcript. External palette #0B2545/#F7F4ED/#D49B1A conflicts approved #0F2744/#FAF8F3/#C99A2E and was not silently mixed. Regression tests/d74-mobile-gated.test.mjs + Playwright screenshots header/menu/gated/listening/footer. Status IMPLEMENTED+TESTED local synthetic; NOT OWNER VERIFIED/ACCEPTED.

## D75 En clase + Libro production candidate (2026-12-31)
- Route: /sesiones/b1/b1-1/0N/ overview + /es/clase/b11-s0N-*/ (En clase)
  + /sesiones/b1/b1-1/0N/libro/ + libro.pdf, all 8 B1.1 sessions.
- Expected: Mohamed chose «انشر En clase + Libro على الموقع الرسمي»
  2026-12-31 17:26 EET; two distinct modes on the official site, B1.1
  gate before any lesson/book/PDF asset, no synthetic Preview/PIN data.
- Actual before: production worker already linked Libro/PDF and gated
  the routes, but no libro files existed on main (gated 404 after
  login); live mode bar/focus and overview mode entry were Preview/local
  only (Pass 4/D65-D67, NOT OWNER VERIFIED/ACCEPTED).
- Root: Pass 4-D67 work lived in uncommitted local tree + isolated
  Preview; D69/D73/D74 production releases excluded it by gate.
- Fix (candidate branch release/en-clase-libro-20261231, base main
  feb98492): 8 generated libro/index.html + assets/swm-book.css +
  tools/build-study-book.mjs; session-shell mode bar/focus/method;
  overview two-mode entry (no auto-redirect) + journey; design-system
  modes/journey styles only; cache 20261231-d67 on 16 pages; worker
  libro.pdf fallback to print-ready book behind the same authorization
  (A4 PDF binaries cannot travel the UTF-8-only GitHub connector;
  real PDFs 41-62pp exist locally, declared not claimed live).
- Regression: tests/d65-two-modes.test.mjs 6/6 +
  tests/d75-en-clase-libro-candidate.test.mjs 2/2 (unauthenticated
  gate, no leak, ASSETS never fetched). Full suite 108/123 with the
  same 15 pre-existing main failures (public/ sync class).
- Status: IMPLEMENTED+TESTED candidate; NOT merged, NOT deployed,
  NOT OWNER VERIFIED/ACCEPTED. Deploy needs Mohamed's approval of the
  exact candidate commit. Book length 41-62pp and answer-key conflict
  (Pass 4 no keys vs AGENTS §17 separated answers) remain his decisions.

## D76 — app/alumnos dual-source fallback (2026-12-31, owner directive)
- Route/component: /app/alumnos/ load()/mergeStudents/grabFB, KPIs, group chips.
- Repro: alumnos read D1 students/groups AND legacy Firestore
  students/allowed_students, merged by email («tu cuenta + copia
  anterior», soloCopia labels); selecting «Todos (N)» kept a stale
  levelFilter («Nivel: A1» contradiction) and render forced store
  levelCode B1.1 into the URL; group label could read «b1.1 · A1.3»;
  Sesiones/Entregas KPIs lazy («Abre Sesiones para cargar»).
- Expected (Mohamed 2026-12-31 18:05 EET): single source D1/clean API,
  fallback deleted, clear Reintentar on incomplete load, Todos never
  flips level, canonical group names, 6 KPIs from one dataset,
  aria-disabled guards when d1Online===false.
- Root: legacy Firestore read fallback + merge survived D1 cutover;
  chip handler only set levelFilter for real groups; store sync
  defaulted empty level to B1.1.
- Fix (candidate branch, one clean commit on D75 candidate): removed
  grabFB + Firestore import/db + mergeStudents/soloCopia/source texts;
  studentsOfAl D1-only (malformed/no-id rows = incomplete, labelled);
  one load() fetches groups/students/notifications/whatsapp/sessions/
  tasks/submissions; loadAlert + empty state carry working Reintentar;
  Todos/Sin grupo clear levelFilter, store levelCode empty clears URL
  param, popstate without ?level = no filter; groupLabelAl canonical
  (levelCode wins, stray level tokens stripped); newGroupTop guarded
  like manualStudentTop. No Firestore/D1 data deleted; Firebase
  Auth/rules, Worker/D1 schema/data, secrets, permissions untouched.
  Visibility risk declared: students existing only in legacy Firestore
  no longer appear in alumnos (data itself not deleted).
- Regression: tests/d76-alumnos-single-source.test.mjs 6/6 (functional
  studentsOfAl/groupLabelAl extraction + static guards).
- Status: IMPLEMENTED+TESTED candidate; NOT merged/deployed, NOT OWNER
  VERIFIED/ACCEPTED; authenticated interiors NOT TESTED.

## D78 — Reference panel redesign (2027-01-01, owner image)
Route: internal pages. Expected: reference aesthetic (light, thin cards,
tabular KPIs, chips) unified. Actual: navy sidebar/heavy cards per page.
Root cause: multiple CSS owners. Fix: assets/swm-reference.css single
layer loaded last on 11 internal pages + profesor real-route actions.
Conflicts named: C1/C2, fake preview data, Tailwind, Gmail auth,
stacked home vs one-page-one-function — none adopted silently.
Regression: tests/d78-reference-redesign.test.mjs. Status: IMPLEMENTED
+ TESTED + VISUALLY VERIFIED local synthetic; NOT PUSHED/MERGED/DEPLOYED.

## D79 audit defects (2027-01-01, independent audit of c861108/f1845eb)
Route: homepage menu, alumnos/tareas dynamic lists, search, engine API.
Expected: one arrow step per keypress; hold guard before any click; tab
pill survives page re-renders; no duplicated clear button; init(root)
enhances root; heart preserves label. Actual (browser probes, before):
menu ArrowDown moved focus 2 steps (page+engine handlers); dynamically
rendered hold button executed on plain click inside the 400ms observer
throttle; pill wiped by innerHTML re-render and never recreated
(registry); alumnos search had page #clearSearch + engine clear (2);
init(root) missed root itself; liquidHeart wiped existing label; hold had
no visible hint (sr-only only); skill/OSS docs overstated size/WAAPI;
sync-skills --check blind to orphan mirrors/extra files.
Root cause: dual key-handler ownership; throttle delay in front of a
safety guard; no re-render repair; no page-owned-control detection.
Fix: capture-phase single menu key ownership (+Home/End), microtask
enhancement, tabPill repair/rebind, page-clear detection, init root
match, heart prepend, hold title + bar behind text, squash aria observer,
progress timeout state guards, search padding only when clear visible,
tilt will-change on hover, sync orphan detection, doc corrections.
Regression: tests/d79-premium-interactions.test.mjs guards +
tests/interactions.spec.mjs probes (menu single-step, hold race, pill
re-render, duplicate clear, init root, heart label).
Status: IMPLEMENTED+TESTED in isolated Preview repair; NOT MERGED, NOT
PRODUCTION, NOT OWNER VERIFIED/ACCEPTED; authenticated interiors NOT RUN.

## D79 header defects (2027-01-02, owner screenshot + deployed browser QA)
Route: /es/clase/ header, homepage header, dark mode. Expected: one back
control per page, brand never clipped, menu reachable on mobile, dark
labels/pills readable. Actual: floating swm-nav "Volver al inicio" pill
duplicated header "Volver a la app" and overlapped sticky header on
scroll; brand clipped at intermediate width; swm-ia hid clase .menu on
mobile (no burger on that page); dark "Tema:" span black-on-black
(global button-span rule), white pills (a.back, .preview-entrar) white
text on white (global dark link rule), B1.1 subcard span gold low
contrast on navy. Fix at owners: swm-nav suppresses floating pill when
header .back exists; swm-theme.css excludes theme/back buttons from
global white-button rule, theme label inherits, white pills keep navy
text; swm-theme.js mounts theme inside .top .in flow; clase header
compact rows + menu restored as scrollable row; B1.1 span #E9CE7A.
Regression: d79 header-fix guard test + probe matrix 390/1440 light/dark.
Status: IMPLEMENTED+TESTED local; Preview push pending owner card;
NOT MERGED/PRODUCTION/OWNER ACCEPTED.
- D80 defects (2027-01-02): .btn defined 3x (DS 48/theme 44/type 40) with
  owner imported first; dark blanket repaint destroyed variant hierarchy;
  reference.css dark keyed on dead data-theme + .btn override killed
  danger/primary on panel; theme .sub muted rule hit clase .sub.ready
  (2.31:1); footer link rule made Ver B1.1 navy-on-navy (1.0:1);
  preview-wa white-on-gold dark (2.58:1); reserva gold CTA cream-on-gold;
  burger emoji x5. Fixed at owners; guard tests/d80-design-system.test.mjs.
- D80.1 defects (2027-01-02, base f34d4aa): (1) shared .btn base/
  variants redefined in 11 secondary sheets (home pill 999px, ia
  gold/small, contract gold, pages navy+dark blanket, panel dark
  blanket repaint x2, student gold navy-on-navy then navy/white,
  teacher-bi gold white-on-gold, reference gold/navy/disabled,
  type/theme/teacher-shell sizing+focus) — DS owner claim false.
  (2) DS internal: .btn-secondary in both secondary and ghost groups
  + ghost-hover group; bare .ghost variant; missing lg/small/wide,
  missing active states. (3) Dead [data-theme="dark"] selectors:
  student 127, session-shell 35, pages 2, ia 8 — dark rules never
  applied (JS sets data-swm-theme only). (4) DS imported at two
  cache versions (d80 vs d80r3) + stale refs (d59/d61/d67) across
  pages. (5) Dead layers swm-v3.css/swm-design.css present despite
  docs claiming deleted. (6) Hero/reserva 54px sizing dead under DS
  !important. (7) sync-skills blind spots: typo flag = silent write,
  canonical extra files/missing SKILL.md ignored. (8) Skills stale:
  ux contract-sheet ownership + button/icon spec + Modo noche label,
  revalidation precedence/production/full-report, design reference
  path, premium missing D80 cross-ref, hostname ≤63 rule absent,
  3 evidence paths NOT FOUND. (9) sync-preview-public crashed on
  missing logo-mo.png/home photos/preview stubs; public/ drift 207.
  (10) clase axe serious: .num #5B84AD 3.92:1 x8, mis-tareas
  aria-label missing visible text x8. All fixed at owners except:
  missing owner binaries (logo-mo.png, home-sesion-1..8.jpg,
  s07-foto-compartida.webp) + preview stubs absent from repo
  (Mohamed/owner input), axe heading-order + image-redundant-alt
  (minor/moderate, pre-existing), 5 pre-existing test failures
  (D49/D49B/D53 counts, lesson ctx). Guard:
  tests/d80-design-system.test.mjs (CSS-parsing). Status:
  IMPLEMENTED+TESTED local; NOT PUSHED/MERGED/PRODUCTION/OWNER
  VERIFIED/ACCEPTED.

## D81 login tabs + estados explicitos (2027-01-02, captura owner 06:57 EET)
Route/component: /login/ (login/index.html, assets/swm-pages.js destinoPorRol/irDestino,
assets/swm-theme.js, assets/swm-auth.css, src/worker.js api/access-cookie/access-request).
Reproduction: owner pulsa Continuar con cuenta de profesor en Preview escritorio y
recibe la frase ambigua «Entraste, pero no se pudo confirmar tu acceso…» en rojo;
selector «Tema: Día» flotante abajo a la izquierda; bloque «¿Aún no tienes acceso?»
apilado bajo el login; campo de contraseña legible con ojo tachado.
Expected: estados explicitos con causa y reintento; tema integrado en encabezado;
pestañas exclusivas Iniciar sesión | Solicitar acceso; contraseña siempre enmascarada
al arrancar. Actual: dest=null sin causa distinguible.
Root cause: destinoPorRol colapsaba red/timeout/401/500/malformado en null; ademas
api() devolvia 503 para todo /api/* sin binding D1 (Preview), incluido
/api/access-cookie que el owner no necesita, y un fallo JWKS lanzaba 500 sin codigo.
Severity/priority: alta (bloquea la entrada del owner en Preview).
Fix: estados verificando/credenciales/sin-conexion(+Reintentar sin reenviar
credenciales)/pendiente/servidor, un reintento silencioso de confirmacion, rutas
DB-safe exentas del 503 D1, JWKS infra = 503 auth_unavailable, token malo = 401
invalid_token, access-request 405 + codigos, pestañas APG, slot de tema en
encabezado, bindPassToggles fuerza type=password al arrancar.
Regression: tests/d81-login-tabs.test.mjs (7/7) + probe Chromium local 360/390/768/1440
Dia/Oscuro overflow 0, targets >=44, tema en slot sin flotante, teclado flechas.
Status: IMPLEMENTED+TESTED local; NOT PUSHED yet at register time; NOT MERGED,
NOT PRODUCTION, NOT OWNER VERIFIED/ACCEPTED. Real owner login/Google Preview NOT RUN
(redirect_uri_mismatch conocido en dominio Preview).

## D82 login fix2 (2027-01-02, capturas owner sobre D81)
Route/component: /login/ (login/index.html, assets/swm-auth.css,
assets/swm-pages.js irDestino/caminos de entrada).
Reproduction: capturas D81 con logo roto en local, bloque azul superior
excesivo en escritorio, halo dorado duplicado en pestana activa, parrafo
Solicitar acceso largo, riesgo de Reintentar duplicado y «Entraste»
antes de confirmar sesion, footer sin enlaces.
Expected: logo original sin imagen rota, header una fila compacto,
pestana activa unica, copy <=2 lineas a 390, un solo Reintentar, sin
falso positivo de entrada, footer Contacto/Privacidad AA.
Root cause: assets/logo-mo.png ausente del arbol del repo (excluido en
git info/exclude; el Preview lo sirve 200 image/png 8507 bytes, hash
identico al original del clon); gradiente navy 220px; foco 3px dorado
sobre activo con sombra; «Entraste ✓» pintado tras Firebase y antes de
confirmar rol en el Worker; tres botones de reintento sin exclusion.
Fix: binario original restaurado local assets/+public/assets/ +
onerror que retira el img dejando marca en texto; gradiente 112/104px;
activo sin sombra y foco 2px interior distinto; copy corto; Reintentar
unico (cada camino oculta los otros); «Entraste» solo tras ok del
Worker; footer con /contacto/ y /privacidad/ (rutas reales 200).
Regression: tests/d82-login-fix2.test.mjs 6/6 + d81 actualizado;
probe Chromium sintetico 360/390/768/1440 Dia/Oscuro overflow 0,
targets <44 = 0, logo natural 64, Reintentar inicial 0 y 1 en error,
sub Solicitar acceso 2 lineas a 390.
Status: IMPLEMENTED+TESTED local; push Preview pendiente de tarjeta;
NOT MERGED/NOT PRODUCTION. Pendiente: el binario del logo no viaja en
snapshot UTF-8; si un despliegue futuro pierde el asset servido, hace
falta subida binaria autorizada (el fallback de texto evita imagen rota).

## D80.1-auth — 401/403/red confundidos, idioma en footer, ancla (2027-01-02)
Ruta: /app/profesor/ + /login/ + /es/metodo/#conversacion, 390px.
Esperado: 401 sin sesion redirect limpio a /login/ con destino; 403
sesion valida sin rol profesor estado explicito sin bucle; fallo de
red reintento con timeout; idioma en cabecera; ancla bajo cabecera.
Actual (antes): puerta 401 se quedaba con boton sin redirigir; 403
re-ejecutaba chequeo Firebase con riesgo de recarga; red = mismo
mensaje generico sin Reintentar; login 401=403=credenciales y «Ya
estás dentro» antes de confirmar; selector idioma montado en footer
de /login/ (fallback nav); logo roto visible en home (natural 0);
franja azul 104px movil; #conversacion aterrizaba a 188px tras
inyectar footer. Causa raiz: gatePage no distinguia estados en el
cliente, destinoPorRol agrupaba 401/403, host de idioma con fallback
a cualquier nav, salto de ancla nativo previo a inyecciones.
Fix: estados STATE/DENIED en puerta, redirect 401, 403 sin auto-nav
CTA Mi panel, Reintentar con deadline 3.5s, sin-permiso en login,
host idioma solo cabecera/.auth-topbar, fallback logo favicon,
franja 76/68, asentado de ancla post-inyeccion si no hay scroll
manual. Regression: tests/d801-auth-gate.test.mjs 7/7 (403 con JWT
RS256 sintetico + JWKS mock + D1 stub); QA Chromium local
docs/evidence/d80.1-auth/ (overflow 0, targets<44=0, langFooter 0,
ancla 12px Dia/Oscuro, gate red Reintentar visible, axe login/gate
limpio). Status: IMPLEMENTED+TESTED local; NOT PUSHED/NOT MERGED/
NOT PRODUCTION/NOT OWNER ACCEPTED. Login real/Google NOT RUN;
binarios MISSING-SOURCE drift=5 sin inventar.
- D80.1 login/access (2027-01-02): franja azul mas alta que la fila de
  cabecera (76/68) y cabecera acceso movil en 2 filas; reenvio SMS
  anunciaba «enviado» antes de enviar (falso positivo); telefono EG
  sin prefijo rechazado. Fix: franja 56px, host idioma en fila header
  solo acceso, validacion pura +20, Enviando info, cooldown 30s.
  Regression tests/d801-login-access.test.mjs 8/8; QA Chromium
  390/1440 Dia/Oscuro overflow 0 targets<44=0 axe limpio.
  IMPLEMENTED+TESTED local; NOT PUSHED/NOT OWNER ACCEPTED.

## Nano Banana — recuadro gris logo, estados boton, sync sesiones, 401/403 (2027-01-02)
Ruta: / + /login/ + /app/profesor/ + /es/clase/b11-s01..s08, 360/390/1440 Dia/Oscuro.
Esperado: logo sin recuadro, botones sin perdida de color/contraste en
hover/active/focus/disabled/aria-disabled/aria-busy, un propietario de
sincronizacion carrusel/barra/tarjeta en las 8 sesiones, 401/403/red
separados con next y 1 reintento.
Actual (antes, medido): marca home con fondo #EAF1F8 (Dia) / #1A1A1A
(Oscuro) a todo ancho + img logo fondo blanco padding 3px; titular
«Learn Spanish. Habla…» mezcla idiomas; dias Profesor capitalize;
preg-card s03 a 1440: 108px con scrollWidth 188 (corte brusco);
disabled opacity .58 y aria-busy .78 (velo), dorado active #A67C1B
3.96:1, primario Oscuro hover/active sin cambio (blanco fijo);
sincronizacion repartida entre theme.js marcarMenu+IO, session-router
e inline s03-s08 con aria-current page/step en conflicto; guard
profesor trataba 401/403 como error de red con reintento manual.
Causa raiz: marca dentro de .nav recibia .on; reglas logo duplicadas
fuera del propietario; grid3 3 columnas fijas en columna lateral;
estados boton con opacidad; tres marcadores de paso; guard sin
clasificar status HTTP.
Fix: marca excluida de .on, logo transparente en propietario DS +
borrado de fondos en theme/home/book/session-shell, titular espanol,
capitalize->none, grid3 auto-fit minmax 220, opacidad 1 + borde
discontinuo, dorado active #B8891F, hover/active Oscuro, propietario
unico SWMSessionSync, 401 login+next anti-bucle / 403 explicito /
1 reintento automatico, skill nano-banana-ui-audit guardada.
Regression: tests/nano-banana-ui-audit.test.mjs 9/9; suite 196/190/6
preexistentes; QA docs/evidence/nano-banana/ overflow 0 targets<44=0
sync 8/8. Status: IMPLEMENTED+TESTED+VISUALLY VERIFIED local;
NOT PUSHED/NOT MERGED/NOT PRODUCTION/NOT OWNER ACCEPTED. Login real,
Google y panel autenticado NOT RUN; binario logo ausente en este
worktree (fallback favicon local, drift public=5 preexistente).
