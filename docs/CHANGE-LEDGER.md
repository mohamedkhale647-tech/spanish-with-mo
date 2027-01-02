# Change Ledger — Spanish with Mo (derived, D40 2026-12-30)

Derived index only: source of truth is DEFECT-REGISTER + evidence +
BRIEF-EXECUTION-TRACKER. Never a competing log; each row points there.
Newest first. SUPERSEDED (D59/D61): production deploy authorized after gates; see AGENTS.md.

| Date | Batch | Commit (Preview branch unless noted) | Deployment/Version | Defect/Evidence |
|---|---|---|---|---|
| 2026-12-30 | D46 access/session/attendance | 66c3ae06 + a29fffbf + fb3533c6 | 35b778ac / 864b4906 100% | D46, evidence/d46-20261230 |
| 2026-12-30 | D47 educational preservation | 20f7c0ccc973037e86cbd76f50d14d93afcbda2f | 1793ad5a / 3758e3a1 100% (then D46 66c3ae06 / a7884391 / 30fbcb0a) | D47, evidence/d47-20261230 |
| 2026-12-30 | D45 redesign integrity + registry | 5777ebe5b001dc97795dd1f87f183b3c9150c0b7 | 3cd6ec33 / e7bd8c02 100% | D45, evidence/d45-20261230 |
| 2026-12-30 | D44 mobile-nav/drawer single owner | 8abb165ccb06d8a0fd0343f37b48175d4e7b635e | e61b6cb7 / 3a5ac26b 100% | D44, evidence/d44-20261230 |
| 2026-12-30 | D42 footer/theme redesign | 28072182d60b3e466f3ad03e70bdff9465e526d5 | f0a3bddd / a16657c7 100% | D42, evidence/d42-20261230 |
| 2026-12-30 | D43 rearchitecture parity/nav/session guards | pending Preview push | pending | D43, evidence/d43-20261230 |
| 2026-12-30 | D41 security P0 assistant groups | 5a88e1281b42028846c615ae0cc5dea9de47759f | ebf0c3ad / b4c8c235 100% | D41, evidence/d41-20261230 |
| 2026-12-30 | D40 protocol + D39 closure | 3b98d582a35024209036cbfbcfa6705c31d65c3d | a1865d82 / 91d243db 100% | D40, evidence/d40-20261230 |
| 2026-12-30 | D39 sessions workspace | 46b97a5adb140250cc2043b9c7e8e372adad0c60 | be90d582 / 4849fb44 100% | D39, evidence/d39-20261230 |
| 2026-12-30 | D38 baseline defects | 25143ed4 + 6c035dbd | c6370bb8 / 45fe9124 100% | D38, evidence/d38-20261230 |
| 2026-12-30 | D37 shell coherence | 8123363c67afdd13bd3fb1dff917be975035c86d | (see evidence) | D37, evidence/d37-20261230 |
| 2026-12-30 | D36 real functionality | 89cbb736 + 9797de55 | b1dc40bf / 57d72727 100% | D36, evidence/d36-20261230 |
| 2026-12-30 | D29 production lessons gate | main b1c9b5de42e1f62f95724582bf67b2e43333a899 | da94a7bc / 80f69886 100% | D29 |
| 2026-12-30 | D48 session Zoom window | b3400b9d + 124e0c96 | 36f61817 / 91de8092 100% | D48, evidence/d48-20261230 |
| D49 | 2026-12-30 | design system/visual identity | assets/swm-design-system.css + type/theme imports + public sync + docs/tests | Preview a1638870a0746298cfd9d77f89879a16555ab741 | Deployment f85f0c15-2343-4e97-883d-a9b23608aae7, Version bf1d16b2-c7c7-40b5-8aa4-d024d054235e 100%, 2026-12-30T05:53:16Z | node D40-D49 34/34; QA 216/0/3/5; check-site 0 hard/72 links; audit 284/4026/1783; sync drift=0; browser/axe/screenshots NOT RUN WebGL policy | IMPLEMENTED+TESTED+PREVIEW DEPLOYED; NOT OWNER VERIFIED; production unchanged |

| D49B | 2026-12-30 | learning flow + textbook + session material PDF | preview/worker.js + assets/swm-session-material.js + design/home/sync/docs/tests | Preview commit recorded in final report | deployment/version recorded in final report | d49b 4/4; D49 3/3; browser NOT RUN | IMPLEMENTED+TESTED+PREVIEW DEPLOYED; NOT OWNER VERIFIED; production unchanged |
| D49C | 2026-12-30 | D48 closure bank/highlights/controls/S08 text cards | ee97ad49 + c7310419 + 8f6ade4f + 9d319d88 + 1c60b9da + 58fd1eec + a5a6c5af | Deployment 281cbf6d-9765-41cf-aaf3-1c28469c7866, Version e38a00f1-d473-42d3-b038-df67e0df2a8a 100%, 2026-12-30T06:07:26Z | node D40-D49C 42/42; QA 218/0/3/5; check-site 0 hard/72 links; sync drift=0; browser NOT RUN WebGL | IMPLEMENTED+TESTED+PREVIEW DEPLOYED; NOT OWNER VERIFIED; production unchanged |
| D50 | 2026-12-30 | overnight action queue + shell coherence | 237ed9a3 + bbc64511 | Deployment 5a0738b9 Version 212ac874 100% 2026-12-30T06:16:00Z | d50 4/4; QA 219/0/3/5 | IMPLEMENTED+TESTED+PREVIEW DEPLOYED; NOT OWNER VERIFIED; production unchanged |

| D52 | 2026-12-30 | public footer coverage + privacidad Preview sync + approved-offer guard | 373c594eee50620f0e067dd88aab85d88b68f259 | Deployment 06abac59-12b0-4401-96e4-5c4b55b5a819, Version c666c7af-1941-4e14-b459-ff435fa72a7b 100%, 2026-12-30T06:18:21Z | d52 4/4 | IMPLEMENTED+TESTED+PREVIEW DEPLOYED; NOT OWNER VERIFIED; production unchanged |
| D53 | 2026-12-30 | Preview route parity 144/144 | 4c16a45bf11b53f9092c8f10d977e334f59bd32c | Deployment cfbc9d3e-f88a-4c0d-8ec2-94458cf61b10, Version 2c9cd596-b5b6-4052-be56-a5c77786fefe 100%, 2026-12-30T06:20:28Z | d53 3/3; QA 222/0/3/5 | IMPLEMENTED+TESTED+PREVIEW DEPLOYED; NOT OWNER VERIFIED; production unchanged |
| 2026-12-30 | D51 | preview/owner-visible-20261229 | 9ce4858b8ec372c5980c91d4e6554652670d03a1 + 5044284d9e4553eb0aad7ba163d462471d63be5a | Deployment 06abac59-12b0-4401-96e4-5c4b55b5a819 / Version c666c7af-1941-4e14-b459-ff435fa72a7b 100% | single frozen B1.1 catalog owner, six browser consumers migrated | IMPLEMENTED+TESTED+PUSHED+PREVIEW DEPLOYED; browser/owner/production NOT RUN |
| D54 | 2026-12-30 | lesson tools single owner + Presentar/Arabic/Panel semantics | bc5c33612854772eb4588f6f2fd5f146928a9514 | deployment 9967586b-5a72-4cd1-9019-6def599f6cc9 version f71f9ecd-457b-475c-b1c0-b79b2a2ecc1c 100% | d54 4/4 | IMPLEMENTED+TESTED; NOT OWNER VERIFIED; production unchanged |

## D55 — 2026-12-30 — Section 27 vinculación API/role single owner
- Commit preview/owner-visible-20261229: 8c8175a9752d3273020a9c412ab8178968a9244e.
- Preview deployment ffbb401f-c0fc-4ecf-92db-fb0b2a3907d4, Version e7fd3509-2e00-4509-a845-b4d304066817 100%, 2026-12-30T06:29:06Z, bindings ASSETS only. Unauthenticated 302 Cloudflare Access.
- Production unchanged D29 deployment da94a7bc-f8e7-4ebc-9f07-7c49a0215469 / Version 80f69886-1e71-4181-b048-738530d8f1ee.
- Tests D55 5/5, D40-D55 66/66, QA 224/0/3/5. Browser/owner NOT RUN.

## D56 — 2026-12-30 — Restructure: server lesson-shell single owner
- Commits 8656168b..f6bbf263 (17 files, 5 pushes, 413 split) on preview/owner-visible-20261229; deployment f1a2b6b2, Version 90 cc85f347 100% 2026-12-30T15:32:28Z, ASSETS only, Access 302, rollback v89 4c4455c3. Preview only, production unchanged. Owner PIN/visual NOT VERIFIED.
- Tests D56 3/3, D40-D56 69/69, QA 225/0/3/5, check-site 0 hard/72 links. Browser/owner NOT RUN.

| D57 | 2026-12-30 | urgent S07/PDF/tasks/notifications/S08 strip/skills | pending push | pending | d57 test + QA guard | IMPLEMENTED+TESTED local |
| D58 | 2026-12-30 | teacher shell menus/badge/solicitudes + homepage hierarchy + lesson layout | main b11897b2 / preview 48c57707 | prod 3f4f6cb4 v cddfe617 100% | d58 4/4, D40-D58 78/78, QA html 212/0, live markers | DEPLOYED, NOT OWNER VERIFIED |
| D59 | 2026-12-30 | media 404 + cache + false zero + shell fallback | main 0f33c1d2ebb7b992129ee2c5a050e4dacafa1cdc / preview c871b79fa28d0d446d826e6fb7a72e0125903e20 | prod 61ed3fb2 v 95cfe7d5 100%; preview fb5b2619 v c51c469b 100% | d59 5/5, D40-D59 83/83, QA 212/0, live logo/photos 200 | DEPLOYED, NOT OWNER VERIFIED |

| 2026-12-30 | PHASE0-DOCS instruction precedence/D59 boundary | pending parent commit | no deployment (docs only) | PHASE0-DOCS in DEFECT-REGISTER; path validation + sync-skills drift=0; NOT OWNER VERIFIED |
| D60 | 2026-12-30 | Phase0 5458d9c1 + profesor nav/alumnos/lesson/logo 2ccbdccc | prod 86b3c395 v 1ef04bf8 100% 17:07:20Z; rollback 6ea8a631 v f3fb5b01 | D60, evidence/d60-20261230 | DEPLOYED, NOT OWNER VERIFIED |
| D61 | 2026-12-30 | one nav owner + auth identity + actividad partial | main->production (see evidence/d61) | D61 | DEPLOYING, NOT OWNER VERIFIED |
| D62 | 2026-12-30 | teacher-shell.css dead-declaration dedup 274->244 lines, !important 227->190, cache d62 | main->production (see evidence/d62) | D62 | DEPLOYING, NOT OWNER VERIFIED |

- D73 recovery local: backup snapshot, nine-library matrix §R, native motion/theme tokens in design owner, regression test; no dependency/React/Tailwind.

- D74 mobile gated/views local+candidate: tabs, session selector, listening dialog honest gated, screenshots 390/360.

- D75 En clase + Libro candidate (2026-12-31): branch
  release/en-clase-libro-20261231 on main feb98492; 8 libro books +
  book CSS + live mode shell + overview modes + PDF print fallback;
  d65 6/6 + d75 2/2; NOT merged/deployed; exact-commit approval pending.

- D76 alumnos single-source cleanup (2026-12-31): one clean commit on
  candidate branch release/en-clase-libro-20261231 (PR #5); removed
  legacy Firestore fallback/merge from app/alumnos, one D1 load for
  list+6 KPIs, Todos/level/group-name consistency, Reintentar guards;
  d76 6/6; NOT merged/deployed; exact-commit approval pending (new head).
- D78 reference redesign (2027-01-01): local branch
  feature/panel-reference-redesign-local; swm-reference.css tokens/shell/
  components on 11 internal pages, profesor header actions; d78 5/5;
  NOT pushed/merged/deployed; owner measurement pending.
- D79 premium interactions (2027-01-01): local branch
  feature/premium-interactions-20270101 from c447009 (D78, NOT owner
  accepted; inherits D78 + PR#5 candidate, merge blocked until D78
  measurement + migration gate); one engine assets/swm-interactions.js,
  tokens in swm-design-system.css, permanent skill
  .agents/skills/swm-premium-ui-interactions + generated mirror, AGENTS/
  docs/SKILL/session-standard enforcement, OSS register; LOCAL ONLY,
  NOT pushed/merged/deployed/owner verified/accepted. Evidence:
  tests/d79-premium-interactions.test.mjs + tests/interactions.spec.mjs,
  screenshots ~/workspace/your_files/swm-premium-interactions/.
- D79 audit repair (2027-01-01): independent audit of c861108 (Preview
  f1845eb, identical tree) found menu double-step, hold-guard race, pill
  re-render wipe, duplicate search clear, init(root) miss, heart label
  wipe, doc overclaims, sync orphan blindness; fixed in engine/CSS/docs
  + regression probes, isolated Preview only; NOT merged/production/
  owner verified/accepted. Evidence: d79-audit REPORT + screenshots.
- D79 header fix (2027-01-02): owner screenshot duplicate Volver pills +
  clipped brand on /es/clase/, dark Tema label black-on-black, white
  pills unreadable at night, B1.1 card span contrast, clase mobile menu
  hidden by swm-ia; fixed at nav/theme/clase/homepage owners, cache
  20270102-d79r2 on scope pages, isolated Preview only; NOT merged/
  production/owner accepted. Evidence: d79-audit/header-fix/.
- D80 design-system repair (2027-01-02, Preview branch only): button spec
  consolidated in swm-design-system.css (secondary/success/danger-dark/
  icon-btn/sm), duplicate .btn removed from theme/type/teacher-shell,
  blanket dark button repaint removed (variant-safe), reference.css dark
  attr data-theme→data-swm-theme + variant-safe panel buttons, burger
  emoji→Lucide SVG x5, contrast collisions fixed (footer course, clase
  .sub.ready, preview-wa dark, reserva gold CTA), cache 20270102-d80.
  NOT merged/production/owner accepted.
- D80 clase reference match (2027-01-02 owner image): single-row desktop
  header (brand, compact Volver, center links, بالعربي/Entrar/Español/Tema),
  banner gold pill + white/gold buttons, gold eyebrow, level cards top gold
  bar + Próximamente badges, B1.1 navy/white/light-gold. Footer year now
  dynamic (new Date().getFullYear(), theme.js owner + data-swm-year):
  supersedes fixed «© 2026» year only, brand text unchanged.
- D80 panel gate reference match (2027-01-02 owner image): worker gatePage
  (/panel/ Acceso) single-row header (logo/brand/Volver, lang/theme/Entrar),
  centered white card gold top bar, globe eyebrow, serif heading, neutral
  "en este dispositivo" copy (phone-only wording removed), full-width navy
  primary + divider + Ir al inicio/Mi panel/Ver niveles, dynamic-year
  footer "Centro de acceso para estudiantes". Destinations/auth unchanged.
  Preview branch feature/d80-20270102 only; NOT merged/production/accepted.
- D80 home theme Día/Oscuro (2027-01-02 owner directive, Preview only):
  theme label Noche→Oscuro at swm-theme.js owner (Día/Oscuro/Sistema kept,
  persisted swm_theme), Zoom hero-card dark stepped #0D0D0D + gold border
  (was navy at night), dark kicker gold #E9CE7A, B1.1 published subcard
  visible again (navy/white-light, white/black-dark; :not(.off) so
  próximamente cards unchanged), header brand/menu grey-block leak fixed
  at design-system/theme/contract owners, repeated «Clases de 120 minutos»
  line removed from Zoom card, cache 20270102-d80r3 on homepage owners.
  Measured 360/390/768/1440 both themes: overflow 0, targets >=44, AA
  pairs pass. NOT merged/production/owner accepted.
- D80 home routes (2027-01-02 owner directive, Preview only): homepage is a
  compact hub (hero + Zoom card + 6 navigation cards); Cómo funciona, El
  método (+teacher/recibes/muestra/conversación), Niveles (+curso B1.1),
  Acceso, Reserva (form/WhatsApp unchanged) and Preguntas frecuentes are
  separate routes /es/como-funciona/ /es/metodo/ /es/niveles/ /es/acceso/
  /es/reserva/ /es/preguntas/. «EN ESTA PÁGINA» unified as one-line tab bar
  (swm-ia.css owner, aria-current, internal scroll on mobile, no document
  overflow) on hub + every route. Inline homepage styles extracted to
  single owner assets/swm-home.css; mobile-views tablist removed (replaced
  by routes); old hash anchors redirect to new routes; conversación dark
  rules fixed from dead data-theme to data-swm-theme; current-page header
  link contrast fixed. Cache 20270102-d80r4. NOT merged/production/accepted.
- D80 spacing/type/footer + acceso split (2027-01-02 owner directive,
  Preview branch feature/d80-20270102 only): container token 1160px
  (--swm-content, was 1240; home/contract/theme 1180/1280/1440 wraps
  deleted at owners), gutter 24px desktop / 16px mobile, gap token 20px;
  type owner no longer forces Archivo over h1-h3 (Newsreader serif
  headings on hub + 6 routes, Archivo body, Arabic dir=rtl kept);
  footer compact on 1160/24/16, nav targets 44px, static fallback gains
  Privacidad (injected footer already had Contacto/Privacidad, dynamic
  year 2027); /es/acceso/ separated into Iniciar sesión (/panel/) vs
  Solicitar acceso (/es/reserva/) cards, duplicated panel/WhatsApp
  actions removed; panel gate gains Solicitar acceso secondary link
  (presentation only, auth/destinations unchanged, EN/AR labels);
  contrast fixes teacher-strip h2, B1.1 subcard, footer format dot dark.
  Cache 20270102-d80r5. Measured hub+6 routes 360/390/768/1440 Dia+Oscuro:
  overflow 0, targets <44 = 0, console errors 0, wrap 1160/24 desktop,
  16px mobile, dark bg pure black. NOT merged/production/owner accepted.
- D80.1 complete design-system repair (2027-01-02, local branch
  feature/d80.1-complete-design-system-repair-20270102 from f34d4aa;
  base deviation: ordered 24a4c0f is a remote snapshot not in the
  local object store, its tree = 9e41bf2, f34d4aa adds the later
  approved spacing/footer/acceso batch; main feb98492 unchanged):
  shared .btn definitions removed from home/ia/contract/type/theme/
  reference/pages/panel/student/teacher-shell/teacher-bi (DS sole
  owner; component contexts kept documented); DS gains small/lg/wide
  variants + full hover/active/focus/disabled states + explicit dark
  variants + plain-selector specificity; dead [data-theme=] selectors
  fixed to data-swm-theme (student/session-shell/pages/ia); dead
  swm-v3.css + swm-design.css deleted; cache unified 20270102-d801
  (322 refs); hero/reserva CTA use .btn.lg; clase axe serious fixes
  (.num #40648F 6.11:1, mis-tareas aria-label starts with visible
  text); sync-skills hardened (unknown flag rejected, canonical
  extra/missing drift) + 5 skills corrected, mirror drift=0;
  sync-preview-public no longer crashes on missing owner binaries/
  stubs (reports MISSING-SOURCE), public/ regenerated (drift 207→5,
  remaining = missing logo/photos/stubs); tests rewritten with real
  CSS parsing (15/15), full suite 159 tests: base 138 pass/14 fail →
  after 154 pass/5 pre-existing fail. Browser QA local Chromium
  13 routes × 360/390/430/768/1024/1440 light+dark, RTL, keyboard,
  axe: overflow 0, targets <44 = 0, axe no new violations, clase
  serious 16 nodes → 0. NOT pushed/merged/production; Preview needs
  Mohamed approval + short branch (hostname label ≤63). Owner
  acceptance pending.
- D81 login tabs + estados explicitos de auth (2027-01-02, Preview
  feature/d80-20270102 only): pestañas Iniciar sesión | Solicitar acceso,
  tema integrado en encabezado (sin flotante), verificando/credenciales
  invalidas/sin conexion+reintento/pendiente, causa raiz dest=null
  corregida (503 D1 no tumba access-cookie DB-safe; JWKS = 503
  auth_unavailable), contraseña siempre enmascarada al arrancar,
  access-request 405+codigos, footer año dinamico. Guard
  tests/d81-login-tabs.test.mjs 7/7; suite 159/144/15 preexistentes;
  QA 161/65 = base. NOT merged/production/owner accepted.
- D82 login fix2 (2027-01-02, Preview feature/d80-20270102 only):
  logo original restaurado local + fallback texto sin imagen rota,
  header una fila con bloque azul 112/104px, pestana activa sin doble
  halo, copy Solicitar acceso <=2 lineas, un solo Reintentar, sin
  «Entraste» antes de confirmar sesion en Worker, footer Contacto/
  Privacidad AA. Guard tests/d82-login-fix2.test.mjs 6/6; suite
  165/150/15 preexistentes. NOT merged/production/owner accepted.
- D80.1-auth (2027-01-02, rama feature/d80.1-complete-design-system-repair-20270102,
  local only, NOT PUSHED): puerta 401 sin sesion -> redirect limpio a
  /login/?next=; 403 sesion valida sin rol profesor -> estado explicito
  CTA Mi panel sin auto-nav; red/timeout (3.5s AbortController) ->
  Reintentar visible; login separa 401 credenciales/403 sin-permiso/
  red sin-conexion; «Ya estás dentro» eliminado (Entraste solo tras ok);
  idioma solo cabecera (nunca footer, en login .auth-topbar), franja
  azul login 76/68px, logo original con fallback favicon sin icono
  roto, footer auth/gate © dinamico+Contacto+Privacidad con aire,
  tarjeta gate centrada CTA 54px, ancla #conversacion asentada tras
  inyecciones (390px: 188px -> 12px), cache 20270102-d803 en assets
  tocados, public/ sincronizado drift=5 (binarios MISSING-SOURCE).
  Guard tests/d801-auth-gate.test.mjs 7/7 (JWT sintetico 403 real);
  evidencia docs/evidence/d80.1-auth/. NOT MERGED/NOT PRODUCTION/
  NOT OWNER ACCEPTED; login real/Google NOT RUN.
- D80.1 login/access (2027-01-02, local only, NOT PUSHED): franja azul
  login 76/68 -> 56px (solo fila cabecera, borde dorado entero),
  cabecera una fila logo+idioma+tema en /login/ y /es/acceso/ movil
  (menu/acciones duplicados ocultos solo en acceso movil), validacion
  correo/telefono pura en assets/swm-login-validate.js (+20 por defecto
  EG, errores exactos), estados Enviando (info) antes de confirmar
  proveedor, reenvio SMS sin falso positivo con cooldown 30s, OTP
  pegado limpio 6 digitos, next seguro conservado, pie login
  © dinamico+Contacto+Privacidad separado, cache d804 assets tocados,
  public drift=5. Tests d801-login-access 8/8; suite 187/182/5
  preexistentes; axe login/acceso limpio Dia/Oscuro. Evidencia
  docs/evidence/d80.1-login-access/. NOT MERGED/NOT PRODUCTION/
  NOT OWNER ACCEPTED; envio real correo/SMS y login real NOT RUN.
- Nano Banana UI audit (2027-01-02, rama
  feature/nano-banana-ui-audit-20270102-local, base c158d93, local only,
  NOT PUSHED): recuadro gris tras logo eliminado (causa: marca recibia
  .on/aria-current de navegacion + fondo blanco del img en 4 hojas;
  ahora transparente, Oscuro borde dorado fino 1px), titular home en
  un idioma («Aprende español.»), capitalizacion dias Profesor sin
  capitalize, grid3 lateral auto-fit (preg-card 108px desbordada a
  1440 -> sin corte), botones disabled/aria-busy sin velo de opacidad
  (1.0, contraste medido), dorado :active #B8891F (4.76:1, antes
  #A67C1B 3.96:1), primario Oscuro hover/active reales, UN propietario
  de sincronizacion de sesiones SWMSessionSync en
  assets/swm-session-shell.js (carrusel+barra En clase/Libro/PDF/Repaso
  +tarjeta activa; theme/router/inline s03-s05,s07,s08 delegan; S06
  SWM_KEY/off() sin tocar), profesor/guard separan 401 (login+next,
  guarda anti-bucle) / 403 (sin permiso, Mi panel) / red (1 reintento
  automatico), skill .agents/skills/nano-banana-ui-audit guardada +
  espejo .github drift=0, cache 20270102-nb1 en assets tocados,
  public/ sincronizado con la herramienta oficial (drift=5 binarios
  MISSING-SOURCE preexistentes). Guard
  tests/nano-banana-ui-audit.test.mjs 9/9; suite 196/190 pass/6 fail
  preexistentes en base c158d93 (187/181/6). QA Chromium local
  docs/evidence/nano-banana/{before,after}: 7 rutas x 360/390/1440 x
  Dia/Oscuro overflow 0, targets<44=0, logo transparente, sync 8/8
  sesiones paso 03. NOT MERGED/NOT PRODUCTION/NOT OWNER ACCEPTED;
  login real/Google y panel autenticado NOT RUN (sandbox sin red
  externa: Firebase CDN no carga, estado Reintentar honesto).
