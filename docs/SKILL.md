# SKILL · Spanish with Mo — reglas fijas de Mohamed

> Este archivo guarda lo que Mohamed ha fijado. Precedencia Fase 0 (2026-12-30): decisión más reciente de Mohamed > AGENTS.md > docs/DEVELOPMENT-PROTOCOL.md > este SKILL > documentos de dominio > trackers/registros > evidencia. Texto viejo aquí que choque con un nivel superior o con las correcciones fechadas del final está SUPERSEDED, no se sigue. Fuentes históricas citadas (ESCALA-SESIONES.md, ESCUCHA-PLANTILLA.md, especificación de diseño final) no existen en el repo: no citarlas como gobernantes.

## 0. Cómo trabajar con Mohamed
- Háblale en **árabe egipcio**, salvo que pida otro idioma. Sus notas de voz o instrucciones en español no cambian eso.
- No es técnico y está aprendiendo: explica en palabras simples, un paso cada vez, sí/no claro, números exactos cuando existan, resultados visibles. Revisa mirando y midiendo, no leyendo textos largos.
- **No esperes permiso para arreglos ya autorizados** dentro del alcance dado; haz el trabajo y reporta. Eso NO es permiso permanente de publicar: rigen las puertas de AGENTS/D59 (rama Preview, producción autorizada solo tras puertas; datos/DNS/pagos/auth/schema/Firebase/secretos/Surge con aprobación separada). Nunca publicar sesiones solas sobre el dominio vivo; publicar exige el árbol completo.
- **Crédito:** avisar antes de cualquier fase estimada en más de **5 puntos porcentuales del límite semanal**; decir porcentaje actual y estimación; nunca presentar la estimación como número exacto (no se conoce el denominador en tokens). Nada de generación nueva sin definir exactamente qué cambiará; un ítem cada vez; nada exploratorio; cada generación debe producir una pantalla utilizable; si algo no se va a usar, no se hace.
- Una sesión autorizada cada vez: comparar con el modelo Sesión 6 antes de construir, decir en una línea qué falta sección por sección con números, completar hasta al menos el suelo medido sin parar a preguntar entre secciones, y parar para que Mohamed la mida antes de la siguiente.
- Antes de sacar el output de una sección, revisar su archivo de comentarios punto por punto y decir qué cumple y qué no, sin dar por hecho que está bien.
- Nunca decir «publicado/completo» desde un build interno: verificar en el enlace/archivos reales que Mohamed abre, pulsando la navegación, y decir exactamente qué se comprobó y qué no.
- No inventar contenido, números, sesiones, niveles, imágenes, transcripciones, clips, minutos ni árabe. Lo pendiente se marca pendiente.
- No tocar ningún texto que Mohamed haya fijado. Nunca escribir «certificable» ni cambiar su valoración de nivel.
- No passwords, tokens ni datos de estudiantes en el chat. El acceso se arregla de forma segura o no se arregla.
- No hacer el audio ni decir que está hecho: el audio grabado es de Mohamed/los suyos. TTS del navegador solo como plan B etiquetado temporal.

## 1. Proyecto y sitio (decisiones 2026-12-23)
- **Spanish with Mo · El Cervantino**: clases de español en vivo por Zoom para estudiantes egipcios/árabes, grupos pequeños, Mohamed es el profesor (poca experiencia explicando). Cada página sirve a la vez para enseñar en Zoom y para que el alumno repase después como libro descargable. Meta: conversación y fluidez, zona segura para hablar, errar, imaginar y preguntar; nada de clase académica aburrida. Clase de **120 minutos**.
- Repo: `mohamedkhale647-tech/spanish-with-mo` (visibilidad disputada: registrada privada y reportada pública el 2026-12-29; verificar owner-aware, no cambiarla sin Mohamed). Trabajo en rama Preview; `main` es producción. Hosting nuevo: **Cloudflare** proyecto `spanish-with-mo-site` → https://spanish-with-mo-site.mohamedkhale647.workers.dev/ , conectado a ese repo (ojo: no al repo `mohamedkhale647-tech/mohamedkhale647-tech`, ese fue el error). `wrangler.jsonc` en la raíz: name `spanish-with-mo-site`, main `src/worker.js`, compatibility_date `2026-12-22`, assets.directory `./`, `run_worker_first ["/*"]`. Build command vacío/None, deploy `npx wrangler deploy`, root `/`.
- Sitio vivo antiguo en Surge (`spanishwithmo.surge.sh`) no se toca sin «sí».
- **Sin las 94 sesiones viejas** (creadas por Instinct, cuenta bloqueada el 2026-12-22, no esperar nada de él): en GitHub/Cloudflare va el **esqueleto del sitio tal cual** (portada, páginas generales, código, diseño) + solo las **8 sesiones nuevas B1.1**. El resto se construye con Mohamed poco a poco, uno por uno.
- Sesiones B1.1 nuevas en `es/clase/`: `b11-s01-anecdotas` Anécdotas: ¡qué me pasó! · `b11-s02-antes-y-ahora` Antes y ahora · `b11-s03-metas-y-suenos` Metas y sueños · `b11-s04-harias-tu` ¿Qué harías tú? · `b11-s05-oportunidad` Una oportunidad inesperada · `b11-s06-quiero-que` Quiero que… (modelo) · `b11-s07-te-recomiendo-que` Te recomiendo que… · `b11-s08-evaluacion` Mi evaluación B1.1.
- **Navegación Sesiones:** cuadrados de niveles **A1 · A2 · B1 · B2** → tocar B1 muestra **B1.1 · B1.2 · B1.3** → tocar B1.1 muestra las **8 sesiones**. Mismo patrón en todos; 12 subniveles A1.1–B2.3, sin C1/C2; subniveles sin sesiones = «Próximamente», sin inventar. La app/panel del alumno muestra solo B1.1 (catálogo viejo de 94 eliminado).
- **Login Firebase** proyecto `spanish-with-mo`: cada dominio nuevo debe añadirse en Authentication → Settings → Authorized domains → Add domain (no Add provider). Ya añadido `spanish-with-mo-site.mohamedkhale647.workers.dev`. Error «No pudimos entrar ahora» = `auth/unauthorized-domain`.
- Medios: `assets/logo-mo.png` SÍ existe hoy y es el logo original único (D59: servido también vía `src/media-data.js` en producción; verificar la ruta binaria en la URL viva, Preview con base64 no prueba producción). Prohibido sustituirlo por globo/burbuja/icono genérico. `/assets/fonts/*.woff2` no existe como archivo. Audio «rollo» de expresiones no existe en ninguna copia: pendiente de Mohamed.
- Números reales: 12 subniveles A1.1–B2.3 («12 niveles · A1.1 a B2.3»), 94 sesiones en el sitio viejo (8 por subnivel salvo A2.2 con 6). Contenido hasta B2.3, pero marketing público hasta B1 los primeros seis meses; B2 no se anuncia en portada. Conversación = paso integrado y también producto independiente.

## 2. Identidad y diseño
- Marca: **«Spanish with Mo»** únicamente. Pie: «© 2026 Spanish with Mo». Nunca «Aprende español hablando». «Build Your Future» RECHAZADA/SUPERSEDED (ver D57 al final): no restaurarla.
- Colores por superficie, nunca mezclados al azar: sesiones `#0E3A6E`/`#1A5FA0`/`#F8F6EF`/`#C9A227`/`#8A6A1F`/texto `#33404F`; chrome del sitio `#0F2744`/`#FAF8F3`/`#C99A2E`. Nada de turquesa. Detalle: docs/DESIGN_SYSTEM.md.
- **Logo original, nunca redibujado ni recortado**: mostrarlo completo (`object-contain`, sin círculo que lo corte) en cabeceras de portada, páginas generales, app/login y sesiones. Archivo original conocido `favicon-mo.png` 64×64; si hace falta mayor, pedirlo a Mohamed.
- Pantallas simples, limpias, bonitas y llamativas, no solo ordenadas: mínimo texto pegado, título + una línea cuando baste, mucho espacio, jerarquía clara, dorado en un punto, contraste fuerte. Nada de bloques de texto duplicados o amontonados.
- Portada: hero con título grande + dos botones + espacio; sin foto de Mohamed; sin árabe en ES/EN, árabe solo al elegir AR.
- Barra superior limpia sin desbordes; «Vocabulario y lectura» y «Conversación» sin partirse feo, escritorio y móvil 390. Verificar móvil a 390 reales (el iframe de compartir mide 1280 dentro).
- Forma aprobada (Escucha S06, 2026-12-21): cartas limpias con aire, borde sutil, jerarquía tipográfica unificada, consigna corta fuera, foto real única con crédito, ayuda/respuesta oculta tras botón, pizarra colapsada, árabe tras «بالعربي», sin inglés.

## 3. Reglas de página de sesión
- 7 pasos fijos: **01 Escucha → 02 Gramática → 03 Vídeo → 04 Vocabulario y lectura → 05 Conversación → 06 Práctica → 07 Cierre**. Temporizador integrado de 120 min (reparto integrado: 15/30/15/20/25/10/5; existe reparto anterior 15/25/20/15/25/15/5 sin confirmar cuál manda).
- **Cada sección es página/ruta aparte** con su entrada de menú, entrada actual marcada, «← Anterior» / «Siguiente →», cabecera y menú completo de 7. Nada de página larga con scroll ni anclas `#s1…#s7`. En vista previa: un artefacto con rutas hash `#/01-escucha…#/07-cierre`; los HTML sueltos solo para el sitio publicado. Verificar pulsando en la vista previa real.
- **Árabe siempre detrás del botón «بالعربي»**, también en cabecera. Única excepción: el reto «¿Cómo lo dirías…?» va primero en árabe con botón «Convertirlo a español →» (y nunca en 04).
- **Nada de inglés visible** dentro de la sesión, salvo la marca. «Dashboard» = «Panel». Etiqueta de respuesta: **«Ver respuesta esperada»**, sin «Mohamed».
- **Nada de imágenes generadas**, sin caras humanas generadas. Foto real con licencia y crédito visible «Foto: Nombre · Pexels» (autor cierto o se cambia la foto; nunca «Foto: Pexels» a secas), que haga match con el texto, junto a cada pregunta. Unicidad estricta: cero fotos repetidas en la página. Sin foto real verificada y distinta: solo texto, sin placeholders.
- Separación estricta alumno/profesor: guía de Mohamed, notas y tiempos nunca en pantalla/enlace del alumno; documento aparte para él. Estado inicial limpio: desplegables cerrados, respuestas ocultas, pizarra colapsada «Pizarra ▾» sin huecos (acceso discreto a Ziteboard sin iframe).
- Respuestas ocultas concluyentes: consigna visible pide lo mismo que el modelo oculto; dentro: «Imita y activa» → «Actúa / Empieza así: …» en una línea → modelo exacto → «Por qué» en 1 línea → apoyo «¿No puedes responder? Intenta esta pregunta guía» → árabe solo dentro de «بالعربي». Preguntas y respuestas en pasos cortos con highlight dorado, sin texto pegado.
- Nivel real del subnivel: colocaciones y expresiones del nivel, no vocabulario suelto del nivel anterior. Lenguaje del sitio/explicaciones A1–A2, lo más simple posible.
- Cada parte abre con bloques grandes numerados de qué hacer en orden (tocar bloque lleva a esa parte), salvo 04. Descanso activo tras cada actividad: reto «¿Cómo lo dirías en español?» 4 por sección en 01/02/03/05/06/07 y 0 en 04.
- Sesiones enlazadas: cada clase termina con un reto y la siguiente empieza recuperándolo; repaso de 2 minutos de la sesión anterior (paso 0) y usar su estructura dentro del habla nueva.
- Fecha/hora reales que se actualizan al empezar la clase, nunca «pendiente».

## 4. Secciones
- **01 Escucha:** vocabulario/colocaciones clave antes → primera escucha sin leer con fotos por frase y pausas → pizarra en vivo → segunda escucha leer+escuchar con huecos → mínimo 6 preguntas para hablar con respuesta esperada. Audio grabado real obligatorio; si no existe, decirlo y marcar pendiente. La letra escrita debe coincidir palabra por palabra con la voz oída (verificar transcribiendo el audio real). Tarjeta fijada S06 intacta: «¿Y tú? ¿Te has mudado alguna vez? ¿Cómo fue ese día: fácil o un caos?» y gancho «Imagina que te mudas tú: ¿qué le preguntarías a un amigo?».
- **02 Gramática:** contraste nuclear visible primero; cada uso en su carta: foto real única con crédito, regla en 1 línea, ejemplo del nivel, pregunta del profesor, comparación árabe tras botón, «Ahora tú», tres preguntas y respuesta plegadas. Tabla resumen e irregulares plegados al final, no enterrar la gramática bajo la tabla. Cierre «AHORA HABLA TÚ · 30 SEGUNDOS» plegado.
- **03 Vídeo:** solo **entrevistas/conversaciones reales** en español (AprendemosJuntos/BBVA, universidades, medios, TED en español, documentales) donde alguien cuenta su anécdota y usa la gramática de la sesión. Nada de canales de enseñanza, títulos en inglés ni explicaciones de gramática. Cada URL verificada (oEmbed) antes de ponerla; minuto exacto y frase literal solo si verificados, si no «DESDE EL INICIO»/pendiente sin inventar. Cabecera: etiqueta pequeña «Clip N · tema», título real del vídeo grande, entrevistado y canal en pequeño. Sin fotos de cabecera sobre los vídeos. Botón **«↺ Repetir el fragmento» nunca se quita** (30 s/1 min desde el minuto exacto, dentro del sitio). Minutos visibles, no segundos. Brief previo sin revelar la frase, motivo del subjuntivo entre paréntesis, imitación, «Habla un minuto» con «¿Cómo hablo y cómo respondo?» oculto. Dos preguntas por tarjeta (intención + réplica oral), 3 opciones en español cercanas a lo correcto, clave A. Métrica de habla: «Tu habla: X/2 · Preguntas: X/2», total 0/8. Enlace directo a YouTube en el minuto exacto + ficha oral/dictado de respaldo si hay bloqueo (Concentrix). Respuestas tras botones ocultos: hablar primero, comprobar después. Sin duplicar preguntas/información. Meta 8 clips.
- **04 Vocabulario y lectura — solo tres cosas, siempre:** 1) texto íntegro del libro en un bloque como libro, bien organizado, con highlight/focos y la gramática de la sesión aplicada dentro; 2) preguntas; 3) banco de palabras al final (48 entradas en B1.1 nuevas). Nada más: sin bloques de instrucciones, sin «¿Cómo lo dirías…?», sin foto de cabecera. No resumir ni sustituir el texto del libro.
- **05 Conversación — método exacto, tres destrezas y nada más:** preguntar · escuchar y resumir · responder. Primero modelo de 30 segundos; después el alumno escribe 3 frases propias antes de hablar; dos turnos de 2 minutos, el que escucha hace dos preguntas y resume; corrección después del turno, nunca dentro, **3 errores sin nombrarlos** con la forma correcta; salida: 3 frases escritas y corregidas + grabación de 1 minuto. Sin teatro ni role-play decorativo: entrevista real sobre el tema propio. Cada alumno habla mínimo 5 veces.
- **06 Práctica:** completar con comprobación y porqué, ejercicios personales, 3 dictados (audio real o leídos por el profesor, sin inventar audio), pizarra de errores.
- **07 Cierre:** métrica de preguntas/turnos hablados, palabras útiles con «En simple» y traducción tras botón, tarea, reto de la semana enlazado a la sesión siguiente, enlace a la siguiente.
- **Libro · Repaso / PDF:** guía de repaso real para Mohamed y alumnos: meta, vocabulario con frase, frases clave con highlight, preguntas con respuesta esperada, tarea y autoevaluación. Cápsula PDF A4 descargable por sesión cuando Mohamed la pida.

## 5. Contenido y fuentes
- El contenido no se inventa: gramática desde *Gramática de uso* como base simplificada al máximo, **sin copiar** texto/tablas/ejercicios; vocabulario/lectura B1 desde libros (Viva el Vocabulario, Uso interactivo, Vocabulario ELE B1); PCIC/Instituto Cervantes para verificar nivel y progresión. Árabe solo del libro/Mohamed y tras botón.
- Contenido completo y competitivo con los libros: tras la sesión el alumno puede estudiar solo con lo que hay. Diseño bonito y fácil, no solo ordenado.
- Transcripciones automáticas se marcan «transcripción automática — pendiente de revisión», sin corregir inventando.
- Pendientes conocidos sin inventar: minuto/frase literal de clips B1.1 nuevos; vídeos 5–8 de S06; clip «José Mate» sin identificar (¿José Mota?); audio extendido de Escucha S06 (actual real 0:28); enlace Vocabulario ELE B1; cálculo Cervantes por subnivel; audio «rollo».

## 6. Checklist antes de entregar
1. Comparado con modelo S06 y sesión aprobada anterior, con números por sección.
2. Comentarios de Mohamed revisados punto por punto.
3. Fotos reales únicas con autor, 0 rotas; nada generado.
4. Árabe solo tras «بالعربي» (salvo reto), sin inglés visible, logo completo sin recortar.
5. Desplegables cerrados al cargar, sin fugas de respuestas ni guía del profesor.
6. Rutas por sección navegables pulsando de verdad; móvil 390 sin scroll horizontal.
7. Voz = letra; clips verificados o marcados pendientes.
8. Verificado en el enlace/archivos reales antes de decir «hecho».

## Development protocol (D40)
Canonical workflow: `docs/DEVELOPMENT-PROTOCOL.md` + REGRESSION-TEST-MATRIX
+ CHANGE-LEDGER (derived) + LESSONS + DEFECT. Read before every task;
update all registers same batch; NOT RUN ≠ PASS.

## Core product expansion (2026-12-28, documentation only)
Governing expansion: MISSING in repo (CORE-PRODUCT-SKILL/CAPABILITY-MATRIX/PROFESSIONAL-SPEC do not exist, D40) — do not cite until created+approved; workflow authority is docs/DEVELOPMENT-PROTOCOL.md. Authority: Phase 0 precedence at top of this file. Skill copies: edit `.agents/skills/**` only, regenerate `.github/skills/**` mirror with tools/sync-skills.mjs. No feature implementation, prices/trial/recording/cancellation terms, tracker Section 16, framework/paid service without owner approval.

## Brief execution learning (2026-12-29, PROVISIONAL until Mohamed accepts)
- Authoritative brief matrix: `docs/BRIEF-EXECUTION-TRACKER.md`; update every batch, never claim complete from docs/intention, no 95% without ≥95% independently verifiable evidence + safety/isolation pass.
- Homepage journey order: Cómo funciona → Método → Qué recibes → Conversación → Niveles → B1.1 → Acceso → Reserva → FAQ, with journey nav + text-only teacher strip (no invented credentials/photo). Regression `html.brief-journey-visible`.
- Root token lesson: legacy homepage `:root` navy/cream differed from canonical `#0F2744/#FAF8F3/#C99A2E`; fix source token, do not add override sheet. D17 remains OPEN until layer audit complete.
- Research: adopt concepts only; Open edX AGPL/Moodle GPL study-only, shadcn/Radix patterns without React/Tailwind, Lucide inline ISC, Playwright/axe/Lighthouse dev-only approval, mobile-agent-testers rejected for Muse (Claude Code plugin + secrets/cost) — persona matrix only.

## Permanent OSS/external catalog (2026-12-30, PROVISIONAL)
Single catalog: `docs/RECURSOS-GITHUB.md` §Catálogo permanente. Pre-task: review applicable categories, select/reject with evidence, update in place; never force, never promising=adopted, N/A with reason. Discord external proprietary — no create/invite/message/bot/connect without Mohamed approval. Seven-section mapping and game/speaking/audio rules live in the catalog; no migration, no production dependency without approval.

## E2E UX learning (2026-12-30, PROVISIONAL)
- Served homepage must be generated by `tools/sync-preview-public.mjs`
  from canonical root (embedded media only for local src/href); a QA
  guard without a generator is drift waiting to happen. D25.
- Typography specificity: a global `*` font rule silently beats
  `:where(h1)`; heading families need real element specificity.
  Latin Newsreader/Archivo, Arabic Tajawal display + IBM Plex text.
- Desktop sidebar collapses to icons (persisted, aria-expanded, titles);
  mobile drawer/bottom nav unchanged. Regression `html.e2e-ux-20261230`.

## Mandatory execution learning (2026-12-30, PROVISIONAL)
- public/ generado por sync incluye es/clase/ 8 sesiones; verificar las
  8, no asumir S06=todo. Sesiones 1.8-4.5MB: subir en lotes <16MiB.
- Drawer cerrado exige inert/visibility/scrim/scroll-lock/foco (D26).
- Catálogo §M: decisión por recurso ausente; SUPERSEDED explícito.

## Critical lesson sections (2026-12-30, PROVISIONAL)
- Hash-hiding 7 sections in one document is NOT independent pages.
  Preview Worker serves overview + per-section real URLs, extracting
  only that section server-side from the single es/clase/ source.
- Extracted section is hidden by legacy CSS and shell/theme scripts
  inject duplicate chrome: force visible, strip those scripts. D27.

## Critical continuation (2026-12-30, PROVISIONAL)
- Teacher pages must be generated into public/ by sync or Preview
  shows 404 while reports claim a rebuilt dashboard (D28). Synthetic
  teacher data is labelled "de prueba", writes saved:false.
- aria-current and .on are one state: exact > longest prefix.

## Production port (2026-12-30, PROVISIONAL)
- Never replace prod src/worker.js/wrangler with Preview synthetic worker.
  Port lesson extraction only, gate routes in protectedKind before ASSETS,
  exclude public/ from prod assets. D29.

## D30 candidate rule (2026-12-30, PROVISIONAL)
Gate must classify canonicalPath (decode, collapse //, index.html),
never raw path; owner provider password|google.com only; assistant
page gate = assigned groups, never pagos. Teacher Zoom editable in
acceso only; local search #q is never hijacked as global. Candidate
on main base is NOT deployed until Mohamed confirms final deployment.

## D31 product batch (2026-12-30, PROVISIONAL)
Phone headings 23-28px, body 15-16; lesson goal strip = production task
before content; reading 68ch measure inside 04 without adding blocks;
repaso self-rating native SM-2-lite device-only until D1 schema approved.

## Lessons learned (2026-12-30, PROVISIONAL)
Canonical: `docs/LESSONS-LEARNED.md`. Read it before every task; record new defects/lessons there + DEFECT-REGISTER + skill + guard same batch.

## Restructure order (2026-12-30, PROVISIONAL)
- Mohamed confirmed: design/structure first, then B1.1 sessions
  (overview + 7 independent routes), then content vs Sesión 6/sources.
  SUPERSEDED (D59/D61): main→production deploy authorized after gates, no Preview for D61; see AGENTS.md precedence. Server lesson
  catalog/step-nav generated by tools/sync-lesson-shell.mjs into both
  workers (D56); never hand-edit the generated block.

## Pending approvals (Mohamed, 2026-12-30, APPROVED)
- Any pending approval/decision that blocks work is surfaced to Mohamed
  on WhatsApp immediately, with the exact one-line authorization he can
  give; never stall silently and never let it stop independent work.

## D57 corrections (2026-12-30, newest governs)
- «Build Your Future» is REJECTED/SUPERSEDED; do not restore it.
- Two palettes by surface: site chrome #0F2744/#FAF8F3/#C99A2E;
  session #0E3A6E/#F8F6EF/#C9A227. Never mix randomly.
- Independent section routes are canonical; hash routing is preview-only.
- Answer-key balance vs S06 clave-A modelo remains Mohamed decision;
  do not silently rebalance S06. Assessment S08 keys/models are
  stripped from student HTML server-side (D57).
- Canonical skill template: docs/SKILL-TEMPLATE.md. Future session
  generation must read it plus AGENTS/protocol/defects/lessons/matrix.
- Production per D59 (2026-12-30): deploy authorized after gates
  (regression+QA, diff, rollback, served-version check); data/DNS/
  payments/auth-weakening/schema/Firebase/secrets need separate explicit
  approval. Reconcile file-by-file, never blind-merge Preview/synthetic.

## Premium interactions (D79, 2027-01-01)
Estándar permanente y obligatorio: `.agents/skills/swm-premium-ui-interactions/SKILL.md`
(10 interacciones, motor único `assets/swm-interactions.js`, tokens en
`assets/swm-design-system.css`). Aplica a lecciones/sesiones A1/A2/B1,
paneles profesor/alumno, catálogo, navegación, formularios, ejercicios,
evaluación y pizarra. Sin duplicar búsqueda/tema/menú/tabs, sin éxito falso,
sin datos fabricados, RTL + reduced-motion + teclado siempre. Espejo
`.github/skills/` generado, nunca editado a mano; `--check` drift=0.

## Design system D80 (2027-01-02)
Botones: dueño único `assets/swm-design-system.css`; variantes
primary/navy/gold/secondary/ghost/success/danger/sm/icon-btn, 48/44px,
contraste verificado claro+oscuro. Iconos Lucide inline 24/stroke2/
currentColor 16/20/24, sin emoji-icono. Nada de redefinir `.btn` fuera
del dueño ni repintado nocturno global. Detalle: `docs/DESIGN_SYSTEM.md`.

## Design system D80.1 (2027-01-02)
Dueño único de botones reforzado con tests que parsean CSS real:
ninguna hoja secundaria redefine `.btn` compartido ni repinta de
noche; variantes primary/gold/secondary/ghost/success/danger/
sm/small/lg/wide/icon-btn, estados completos, AA ≥4.5 claro+oscuro.
`[data-theme=]` muerto prohibido; solo `data-swm-theme`. Detalle y
evidencia: `docs/DESIGN_SYSTEM.md` §D80.1 + `docs/evidence/d80.1/`.
