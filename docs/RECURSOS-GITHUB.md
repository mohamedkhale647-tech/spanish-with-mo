# Recursos gratuitos de GitHub — cómo se usan en Spanish with Mo

Regla general: **ningún repositorio externo se copia ni se instala entero dentro
de este proyecto** (nada de carpetas `.claude`). Cada recurso se usa de una de
tres formas: **referencia** de reglas/diseño, **herramienta de comprobación**
que se ejecuta fuera del deploy, o **fuente de verificación** de contenido con
su licencia respetada. El sitio sigue siendo HTML/CSS/JS estático en
Cloudflare + Firebase; ningún recurso cambia el build ni el deploy.

Estados: **Aplicado ahora** = ya rige en el proyecto · **Comprobación** =
herramienta para ejecutar antes de publicar · **Verificación** = fuente para
contrastar contenido, sin copiarlo en bloque.

| # | Recurso | Licencia | Para qué sirve aquí | Cómo se usa sin copiar el repo | Estado |
|---|---------|----------|---------------------|--------------------------------|--------|
| 1 | nextlevelbuilder/ui-ux-pro-max-skill | MIT | Reglas UI/UX obligatorias en sitio y en cada sesión: contraste ≥4.5:1, foco visible, alt, targets ≥44×44px con ≥8px de separación, texto móvil ≥16px, línea 1.5–1.75, sin scroll horizontal/recorte en 390/768/escritorio, rejillas que envuelven, un CTA principal por bloque, iconos SVG, reduced-motion, noche negra legible | Referencia permanente dentro de la identidad blanco/marine/Base44 de Mohamed; checklist en `AGENTS.md` regla 18b y capa de sesiones en `assets/swm-theme.css`; no se instala ni se copia el repo | Aplicado ahora (sitio + sesiones B1.1 S1–S8, 2026-12-27) |
| 2 | Lucide | ISC | Iconos lineales consistentes en menús y KPIs, sin emoji | Solo los SVG concretos que se necesiten, con su aviso de licencia; no la librería entera | Referencia / adopción por icono |
| 3 | Playwright (microsoft/playwright) | Apache-2.0 | Clic real, móvil 390px, capturas y regresión visual antes de decir «hecho» | Se ejecuta en el entorno del agent/CI, no en el sitio; no se añade al deploy | Comprobación |
| 4 | axe-core (dequelabs/axe-core) | MPL-2.0 | Accesibilidad y contraste día/noche | Auditoría externa sobre las páginas publicadas | Comprobación |
| 5 | Lighthouse (GoogleChrome/lighthouse) | Apache-2.0 | Velocidad, SEO y buenas prácticas antes del lanzamiento | Auditoría externa; los arreglos entran como commits normales | Comprobación |
| 6 | Paged.js (pagedjs/pagedjs) | MIT | E-book imprimible: paginación A4 de HTML/CSS para el repaso PDF de cada sesión | Referencia de CSS de impresión (`@page`, saltos, highlight) ya reforzado en `assets/swm-theme.css`; la librería solo si un PDF lo exige | CSS de impresión propio aplicado; librería Paged.js NO usada |
| 7 | WeasyPrint (Kozea/WeasyPrint) | BSD-3-Clause | Alternativa para generar PDF de sesión desde HTML/CSS fuera del sitio | Herramienta de generación local/CI; el PDF resultante es el que se publica | Comprobación / generación |
| 8 | Tatoeba | CC BY 2.0 FR (por frase, con autor) | Frases españolas reales para verificar ejemplos y «¿Cómo lo dirías…?» | Verificación frase a frase con crédito al autor; nunca volcado masivo sin crédito | Verificación |
| 9 | Common Voice (Mozilla) | CC0 | Audio español real para contrastar escucha y pronunciación | Verificación/respaldo; el audio de las sesiones sigue siendo el de Mohamed | Verificación |
| 10 | Wiktionary / wiktextract (kaikki.org) | CC BY-SA 4.0 | Verificar palabras, género, plurales y conjugaciones | Solo verificación. Cautela: CC BY-SA es share-alike; no copiar definiciones al contenido comercial sin revisar la licencia | Verificación con cautela |
| 11 | LanguageTool | LGPL-2.1+ | Revisión de gramática/ortografía en español antes de publicar | Servicio/herramienta externa de revisión; no se incrusta en el sitio | Comprobación |
| 12 | spaCy | MIT | Nivel y frecuencia de vocabulario para que el contenido coincida con B1.1 | Análisis externo sobre el texto de las sesiones | Comprobación |
| 13 | ESLint + Prettier | MIT | Errores de JS y formato consistente del código | Herramientas dev-only en `package.json` (pinneadas, nada se despliega a alumnos) | Comprobación |
| 14 | html-validate | MIT | Etiquetas rotas (`<div>` sin cerrar) y HTML inválido | Equivalente ligero ya incluido: `node tools/check-site.mjs` (Node built-in, sin dependencias) | Aplicado ahora (versión ligera propia) |
| 15 | AGENTS.md de este repo | — | Reglas vinculantes para cualquier AI agent: modelo Sesión 6, fuentes, verificación e informe | Es el archivo `AGENTS.md` en la raíz; se lee antes de tocar nada | Aplicado ahora |

| 16 | Plugins internos Spanish with Mo (`assets/swm-plugins.js`) | Propio | Piezas reutilizables para cada sesión y test: temporizador por tarea, grabación/fluidez, preguntas adaptativas, dashboard de resultado y etiquetas ES/EN/AR con RTL/LTR | Registro único `window.SWMPlugins`; sin servicios de pago ni claves; guardar solo vía Worker/D1; regla en `AGENTS.md` 18c | Aplicado ahora (test de nivel, 2026-12-27) |

## Comprobación ligera incluida

```bash
node tools/check-site.mjs
```

check-site usa solo Node built-in; el `package.json` del repo es dev-only
(QA toolchain pinneada) y no cambia el deploy de Cloudflare. Verifica
en las sesiones B1.1: etiquetas `div`/`section`/`details` sin cerrar,
distribución de claves A/B/C por sesión, placeholders `DESDE EL INICIO` /
frase literal pendiente, y enlaces internos obvios rotos. Sale con código 1 si
hay errores duros (etiquetas sin cerrar, enlaces rotos, clave siempre en la
misma letra); los pendientes conocidos se reportan como avisos.

## Registro de evaluación Open Source (obligatorio desde 2026-12-28)

Toda adición, sustitución o cambio material de librería, framework,
herramienta de desarrollo o dependencia externa se registra aquí antes de
implementarse, según la puerta obligatoria de `AGENTS.md` §Límites. Los
recursos 1–16 de la tabla anterior se conservan tal cual; sus campos nuevos
quedan **pendientes de comprobación** hasta verificarlos contra la
documentación y el repositorio oficiales — no se inventan fechas, versiones,
afirmaciones de seguridad ni aprobaciones.

Campos obligatorios por evaluación:

- Nombre del recurso/herramienta y categoría.
- URL del repositorio oficial.
- URL de la documentación oficial.
- Licencia.
- Versión o release comprobado.
- Fecha de comprobación.
- Estado de mantenimiento y actividad relevante más reciente.
- Consideraciones de seguridad.
- Compatibilidad con la arquitectura actual del proyecto.
- Impacto en rendimiento/bundle, cuando aplique.
- Alternativas consideradas (al menos dos candidatos viables cuando existan;
  preferir capacidad nativa si es suficiente).
- Decisión y justificación técnica, incluida por qué la opción elegida es
  preferible a las alternativas. Si no hace falta dependencia externa,
  registrar que la solución nativa o existente es suficiente.
- Clasificación: dependencia de producción o solo desarrollo. Lo de solo
  desarrollo no se convierte silenciosamente en dependencia de producción.
- Estado de aprobación del propietario, cuando se requiera: obligatoria antes
  de nueva dependencia de producción, sustitución de una existente, cambio de
  framework/build/elección tecnológica mayor, o servicio con coste recurrente
  o por uso.

Hechos verificados vs. pendientes: cada campo se marca como verificado (con
fuente oficial y fecha) o **pendiente de comprobación**. Nada se da por
verificado sin evidencia.

### Evaluación de patrones — 2026-12-29 (Task 1, sin dependencia de producción nueva)
- Open edX (AGPL-3.0 núcleo; libs API Apache-2.0 según repo): SOLO estudio de
  patrones LMS abstractos. Rechazado como plataforma/código: copyleft de red,
  Python/Django incompatible con HTML estático + Worker/D1. Cero código copiado.
- Moodle (GPL-3.0-or-later): SOLO estudio de patrones (gradebook, finalización,
  feedback, roles). Rechazado como plataforma/código: copyleft GPL, PHP/MySQL
  incompatible con el stack. Cero código copiado.
- shadcn/ui (MIT): SOLO patrón (tokens CSS variables, variantes/estados) en CSS
  propio. Rechazado su código React+Tailwind: exigiría framework/build nuevo y
  aprobación del propietario; AGENTS 51 prohíbe Tailwind por CDN.
- Radix Primitives (MIT): patrón ya adaptado con `<dialog>` nativo (foco, Escape,
  `::backdrop`, ARIA), AGENTS 51/53. Sin librería ni CDN. Se registra aquí para
  cerrar el hueco: estaba en AGENTS/panel-contract, no en este archivo.
- Lucide (ISC): se mantiene la fila existente — SVG inline subset con aviso de
  licencia, sin paquete/CDN/fuente. Versión/fecha de comprobación: pendientes.
- Playwright (Apache-2.0): dev-only. Instalación local verificada 2026-12-29:
  `/tmp/pw-venv` Playwright 1.57.0 + Chromium Headless Shell 143.0.7499.4
  (build v1200) en `~/.cache/ms-playwright`; efímera, fuera del repo/deploy,
  sin `package.json`. Difiere de la 1.66.1 aprobada para Task 1.2; fijar
  versión antes de CI reproducible.
- axe-core (MPL-2.0): dev-only previsto, NO instalado ni ejecutado a
  2026-12-29 (`tools/qa.mjs` lo detecta como ausente). Requiere instalación
  fijada aprobada antes de cualquier afirmación de auditoría axe.
- Alternativas consideradas: capacidad nativa existente (tokens propios,
  `<dialog>`, `tools/qa.mjs` + `check-site.mjs`) suficiente para UI/a11y
  básica; Open edX vs Moodle comparados y ambos rechazados como plataforma.
- Aprobación del propietario: no requerida para estudio/patrón; sí antes de
  cualquier dependencia de producción, framework/build o instalación dev fijada.

### Brief OSS register 2026-12-29 (verificado por investigación, sin dependencia nueva)
| Repo | Licencia | Decisión | Patrón / razón | Código/dep | Prueba |
|---|---|---|---|---|---|
| Open edX | AGPL-3.0 core | Study-only | completion/resume concepts; Django/copyleft incompatible | none | future D1 completion tests |
| Moodle | GPL-3.0-or-later | Study-only | explicit completion criteria; PHP/copyleft incompatible | none | future criterion tests |
| shadcn/ui | MIT | Adapt pattern | tokens/composition; reject React/Tailwind | none | keyboard/RTL/shell |
| Radix | MIT | Adapt behavior | dialog/tabs focus/ARIA native | none | keyboard/axe pending |
| Lucide | ISC (+Feather MIT subset) | Adapted, provenance UNVERIFIED | iconos inline tipo Lucide/Heroicons sin aviso ISC/MIT en código; no afirmar subset aprobado hasta procedencia por icono + avisos | inline only | names/render |
| Playwright | Apache-2.0 | Dev-only, paquete NO disponible 2026-12-30 | browser/screenshots; synthetic auth only; QA lo reporta SKIPPED; reinstalación fijada necesita aprobación | none now | Chromium headless shell vía CDP (no paquete Playwright) |
| axe-core | MPL-2.0 | Dev-only pending approval/install | a11y scans, incomplete manual | none | NOT RUN |
| Lighthouse | Apache-2.0 | Dev-only pending approval/install | perf/a11y/SEO raw reports | none | NOT RUN |
| mobile-agent-testers | MIT | Reject now | Claude Code /plugin, secrets/model cost, native-app fit poor; persona matrix only | none | Playwright personas |

## Catálogo permanente OSS/externo (Mohamed, 2026-12-30) — único catálogo

Reglas: revisar categorías aplicables antes de cada tarea; elegir/descartar con
motivo+evidencia; no forzar; N/A con razón; «prometedor» ≠ adoptado; estados:
adopted-approved / adapt / study / experimental / rejected / deprecated /
review / external. Sin migración de plataforma, sin dependencia de producción,
framework, pago, claves, infraestructura ni datos de alumnos sin aprobación de
Mohamed. Evidencia 2026-12-30 (docs/repos oficiales; lo no verificado = review).

Campos por entrada: nombre · URL · categoría · propósito · OSS/propietario ·
licencia · mantenimiento · compatibilidad vanilla+Cloudflare · móvil/a11y ·
seguridad/privacidad · coste · uso concreto · limitaciones · evidencia/fecha ·
estado.

### A. UX/UI (evaluación 2026-12-30, sin dependencia nueva)
| Nombre | URL | Licencia | Decisión | Uso/limitación |
|---|---|---|---|---|
| Web Awesome (sucesor Shoelace) | webawesome.com | MIT core / Pro comercial | study/adapt patrón | Contrato drawer/dialog/tabs con `<dialog>`/`<details>` nativos; no CDN autoloader ni Pro |
| Adobe Spectrum SWC | github.com/adobe/spectrum-web-components | Apache-2.0 | rejected código, study tokens | Identidad Adobe, grafo pesado; solo matriz de estados/foco |
| USWDS | designsystem.digital.gov | CC0 (código; fuentes/iconos OFL/Apache/MIT) | adapt patrón | Skip link, error summary, accordion, step indicator en CSS propio; sin identidad/assets del gobierno EE. UU. |
| Preline | preline.co | MIT + Preline UI Fair Use; Pro de pago | rejected código | Exige Tailwind; solo ideas de layout reescritas semánticas |
| Radix | radix-ui.com | MIT | rejected código, study conducta | React-only; checklist foco/Esc/flechas nativo |
| shadcn/ui | ui.shadcn.com | MIT | rejected código, adapt modelo | React+Tailwind; snippets propios button/card/field/alert |
| Lucide | github.com/lucide-icons/lucide | ISC (+MIT Feather) | adapt, procedencia sin verificar | SVG inline con etiqueta visible; aviso de licencia NO encontrado en código 2026-12-30 — pendiente procedencia por icono |
| Storybook | storybook.js.org | MIT | study/deferred | Catálogo estático de estados en preview basta hoy |
| Playwright | playwright.dev | Apache-2.0 | dev-only, no instalado ahora | QA SKIPPED 2026-12-30; evidencia actual = Chromium headless shell/CDP; reinstalar fijado = aprobación Mohamed |
| axe-core | github.com/dequelabs/axe-core | MPL-2.0 | review dev-only | NOT RUN: falta instalación fijada aprobada |
| Lighthouse | github.com/GoogleChrome/lighthouse | Apache-2.0 | review dev-only | NOT RUN: falta instalación fijada aprobada |
| Tajawal + IBM Plex Sans Arabic | fonts.google.com | OFL-1.1 | adapt, usado 2026-12-30 | Titulares AR Tajawal, texto IBM; Latin Newsreader/Archivo; fallback system-ui, display=swap |
| Notion (patrón sidebar) | notion.so | propietario | study patrón | Sidebar colapsable a iconos persistente reimplementado vanilla; sin código/assets Notion |

Referencias públicas (no copiar): Watazawwado — adopt jerarquía
políticas/soporte numerada y «qué pasa si falto/cancelo»; reject modelo
1-a-1/paquetes/pago. Megos/Spanish with Ahmed — adopt journey numerado y rama
«no sé mi nivel»; reject precios/pruebas no aprobadas y página única.

### B. Educación español / LMS / ejercicios
| Nombre | URL | Licencia | Estado | Patrón / limitación |
|---|---|---|---|---|
| LibreLingo | github.com/kantord/LibreLingo | AGPL-3.0 (contenido aparte) | deprecated/study | Repo original archivado 2026-06-19; solo ideas curso→habilidad→ejercicio/SRS, no depender |
| Openwords | openwords.com | sin licencia/repo canónico verificado | review/unused | Aparentemente dormido 2026-12-30; no usar ni copiar contenido |
| Open edX | openedx.org | AGPL-3.0 core | study | IA curso→nivel→sesión→sección, «continúa donde ibas»; plataforma rechazada |
| Moodle | moodle.org | GPL-3.0+ | study | Finalización explícita, gradebook/tareas/calendario; plataforma rechazada |
| H5P | h5p.org | mixta por artefacto: core/editor PHP GPL-3.0, plugin WordPress MIT, cada content type su licencia (a menudo MIT), H5P.com SaaS de pago | adapt patrón/experimental, unused | Tipos abajo reimplementados en vanilla con alternativa teclado + «por qué»; respuestas visibles en cliente; sin copiar contenido |
| Lumi | lumi.education | desktop AGPL-3.0; @lumieducation/h5p-server GPL-3.0-or-later | experimental/unused | Autoría H5P, export HTML/SCORM; probar peso/a11y antes de usar |

### C. Pedagogía (validar, no inventar)
CEFR/MCER (coe.int) + Plan Curricular Cervantes/PCIC (cvc.cervantes.es):
enfoque orientado a la acción, TBLT, input comprensible, focus on form,
práctica guiada→producción, cuatro hebras (input con foco en significado,
output con foco en significado, aprendizaje con foco en la lengua, desarrollo
de fluidez), recuperación espaciada, comunicativo, pronunciación/escucha/
speaking con material auténtico. Español peninsular; árabe egipcio solo tras
«بالعربي» y solo de Mohamed/libro. Progresión A1.1–B2.3 sin inventar niveles,
horas ni resultados. Estado: adapt (marco), contenido siempre de fuentes
documentadas de Mohamed.

### D. Juegos/actividades (patrón H5P, implementación vanilla futura)
Cada actividad: objetivo CEFR+skill visible, instrucción corta, mecánica,
feedback inmediato con «por qué», accesible teclado/lector, 390px, puntuación
solo si mide el objetivo, sin respuestas decorativas ni temporizador que
castigue sin objetivo.
| Tipo | Objetivo típico | Feedback/puntuación | Riesgo |
|---|---|---|---|
| Flashcards | vocabulario/recuperación | autoevaluación + SRS | memorizar sin uso |
| Matching | vocabulario/forma-significado | acierto/error con explicación | adivinar por descarte |
| Drag (con alternativa teclado) | orden/frase | posición + por qué | inaccesible si solo drag |
| Sentence/word fill | gramática en contexto | respuesta esperada + por qué | forma sin significado |
| Listening | comprensión oral | transcripción tras responder | audio no verificado |
| Audio/video | escucha auténtica | preguntas por fragmento | derechos/minuto exacto |
| Timed vocab/grammar | fluidez de recuperación | tiempo solo como dato | ansiedad, no competencia |
| Branching | decisiones comunicativas | consecuencia + reformulación | ramas inventadas |
| Roleplay | speaking situado | rúbrica profesor | sin pareja/feedback real |
| Team review | recuperación grupal | corrección entre pares guiada | exposición/nombres |

### E. Speaking / comunidad en vivo
Patrones: parejas, profesor, grupo; turnos preguntar·escuchar/resumir·
responder; prompts, escenario, brecha de información, problema, diálogo,
grabación, pronunciación, escucha, feedback con rúbrica (tarea, fluidez,
precisión, pronunciación, interacción) — borrador IA siempre revisado por
Mohamed. Zoom actual se mantiene; nada se sustituye sin decisión.
| Nombre | URL | Licencia | Estado | Nota |
|---|---|---|---|---|
| Jitsi Meet | jitsi.org | Apache-2.0 | study | Autoalojar = servidor/coste/privacidad; meet.jit.si externo |
| LiveKit | livekit.io | Apache-2.0 | study | SFU propio o cloud de pago; no en Worker |
| Discord | discord.com | propietario | external | Ver §G |

### F. Audio / STT / pronunciación
Separar siempre: transcripción ≠ pronunciación ≠ fluidez ≠ gramática ≠
competencia. Ninguna grabación sale a servicio externo sin aprobación y
política de Mohamed. Accesible: transcripción, velocidad, repetición,
segmentos, hablante identificado, bajo ancho de banda.
| Nombre | URL | Licencia | Estado | Nota |
|---|---|---|---|---|
| Whisper (OpenAI) | github.com/openai/whisper | MIT (repo) ≠ términos del servicio alojado | IMPLEMENTED vía Cloudflare Workers AI `@cf/openai/whisper` en src/worker.js | El audio del alumno sale a Cloudflare AI (cuota/coste por llamada, transcripción cacheada); transcripción ≠ puntuación de pronunciación/fluidez; aprobación/política de Mohamed para este flujo = ABIERTA, registrar antes de ampliar |
| faster-whisper | github.com/SYSTRAN/faster-whisper | MIT | study | Más rápido, sigue servidor |
| whisper.cpp | github.com/ggml-org/whisper.cpp | MIT | experimental | Posible local/navegador según modelo; tamaño/móvil a medir |
| WhisperLiveKit | github.com/QuentinFuxa/WhisperLiveKit | licencia SIN VERIFICAR (reclamos secundarios en conflicto) | experimental/unused | ASR streaming servidor propio; verificar repo antes de cualquier uso; no en Worker |
Interferencia árabe egipcio→español: tratar con ejemplos de Mohamed, no
inventar diagnósticos ASR. Coste/privacidad/latencia se miden antes de aprobar.

### G. Discord (externo propietario)
Usos posibles solo con aprobación: canales por grupo, anuncios, actividades,
bots/webhooks de recordatorio. Prohibido sin aprobación explícita: crear
servidor, invitar, mensajear, bot, permisos, conectar, publicar, mover datos.
Riesgos: privacidad, edad mínima, moderación, fricción de cuenta, dependencia
externa. La comunidad central del sitio funciona sin Discord; D15 sigue
decisión de Mohamed y la mensajería alumno-alumno sigue desactivada.

### H. UX de actividad
Objetivo primero; instrucción 1 línea; tipografía ≥16px móvil; contraste
≥4.5:1; progreso visible; feedback distingue correcto/incorrecto/esperado;
teclado y lector de pantalla; animación con reduced-motion; scroll sin
trampas; estados loading/empty/error/success/disabled; matching/timed/
sentence/listening/roleplay/group/retrieval sin copiar diseño ajeno.

### I. Mapa a las siete secciones (sin rediseñar la lección)
01 Escucha: listening auténtico+fragmento. 02 Gramática: focus on form,
sentence fill con por qué. 03 Vídeo: entrevista real+preguntas. 04 Vocabulario
y lectura: solo texto del libro+preguntas+banco (regla permanente). 05
Conversación: roleplay/parejas/rúbrica. 06 Práctica: matching/flashcards/
retrieval. 07 Cierre: reto+recuperación próxima sesión.

### J. Experimentos no implementados
Catálogo estático de estados (en vez de Storybook); whisper.cpp local con
audio sintético; actividad matching accesible en preview; axe/Lighthouse
dev-only tras aprobación de instalación. Ninguno es feature ni adopción.

### K. Changelog / descubribilidad
2026-12-30: catálogo permanente creado sobre este archivo (sin competidor);
punteros en AGENTS.md §Límites, docs/SKILL.md y skills UX (.agents/.github
idénticas). Mención ≠ catálogo; existencia ≠ descubribilidad: verificar
punteros y categorías en cada tarea.


### L. Correcciones fix-all 2026-12-30 (presencia en catálogo ≠ uso)
- Stack real: HTML/CSS/JS vanilla para trabajo nuevo + Worker + D1 + KV +
  Workers AI + Firebase Auth; existe bundle React legacy en `app/assets/`.
  «Vanilla» es la regla de trabajo nuevo, no descripción de todo el árbol.
- Zoom (propietario, externo): IMPLEMENTED vía enlaces guardados en D1
  `settings` y endpoint con puerta en el Worker; sin SDK en el sitio;
  cuenta/plan de Mohamed. Jitsi (Apache-2.0) y LiveKit (Apache-2.0
  servidor/SDK, Cloud comercial): study/unused; media no corre en Worker;
  autoalojar = servidor/coste/privacidad aparte, decisión de Mohamed.
- Discord (propietario): unused. Sin servidor/invitación/mensaje/bot/
  webhook/conexión sin decisión explícita de Mohamed (D15 abierto).
- UI/UX Pro Max: repo MIT gratuito, Premium de pago aparte; adaptado como
  checklist/reglas, repo no instalado ni copiado.
- shadcn/ui (MIT) y Radix (MIT): patrón/conducta adaptados en vanilla
  (`<dialog>` nativo), código React/Tailwind rechazado. Web Awesome: MIT
  core/Pro comercial, patrón estudiado, sin `wa-`/CDN. Spectrum SWC
  (Apache-2.0): dependencia rechazada, tokens/estados estudiados.
  Storybook (MIT): study/deferred; sustituto = catálogo estático de estados.
- axe-core (MPL-2.0), Lighthouse (Apache-2.0), html-validate (MIT),
  ESLint/Prettier (MIT): unused/NOT RUN 2026-12-30; checks propios no
  equivalen. Vitest + Workers pool (MIT): study/deferred (superficie de
  build). mobile-agent-testers: rejected (plugin/secrets/coste); solo
  matriz de personas.
- Open edX (AGPL-3.0 core, Apache-2.0 libs) y Moodle (GPL-3.0-or-later):
  study; plataforma rechazada para Worker/D1. LibreLingo (AGPL-3.0,
  contenido aparte, archivado 2026): deprecated/study, nunca depender.
- faster-whisper (MIT) study/unused (servidor); whisper.cpp (MIT)
  experimental/unused (WASM local posible, tamaño/latencia móvil sin medir;
  prueba sintética antes de prometer). WeasyPrint/Tatoeba/Common Voice/
  Wiktionary-wiktextract/LanguageTool/spaCy: study/unused; no copiar
  contenido ni enviar texto de alumnos fuera sin decisión.
- Interno implementado: `assets/swm-plugins.js`, `tools/check-site.mjs`,
  `tools/qa.mjs` (código propio/dev).
- Las filas son resúmenes: faltan campos del esquema prometido (URL,
  mantenimiento, privacidad, coste, fecha de evidencia, uso concreto) en
  varias entradas; completar antes de adoptar cualquiera. Estado:
  PROVISIONAL (solo Mohamed aprueba = APPROVED).

### M. Cierre mandatory-20261230 (filas que faltaban; presencia ≠ uso)
Estados: ADOPT/ADAPT/STUDY/EXPERIMENTAL/DEFER/REJECT. Sin instalación nueva;
licencias verificadas 2026-12-30 en fuente oficial donde se indica, resto
pendiente de reverificar antes de adoptar. Nativo primero (AGENTS puerta OSS).
| Nombre | Licencia | Decisión | Razón / disparador |
|---|---|---|---|
| Heroicons | MIT | DEFER | Sin fila propia antes; un solo set de iconos (Lucide adaptado), procedencia por icono pendiente igual que Lucide |
| Tabler Icons | MIT | DEFER | Alternativa de comparación si falla la procedencia Lucide; stroke 2 vs 1.8–1.9 actual |
| Open Props | MIT | ADAPT patrón | Tokens ya citados en AGENTS 53 sin fila; escala propia, sin CDN |
| Headless UI | MIT | REJECT código / ADAPT patrón | React/Vue; `<dialog>` nativo ya cubre foco/Escape |
| pa11y | LGPL-3.0-only (verificado github.com/pa11y/pa11y) | REJECT ahora | Segundo Chromium duplicando axe-vía-Playwright |
| Vitest | MIT (verificado) | DEFER | Añade package.json/build; alternativa nativa primero: `node:test` (sin dependencia) |
| Testing Library (DOM) | MIT (verificado) | DEFER/REJECT | Solo con Vitest+jsdom; Playwright locators por rol cubren |
| Chromatic | propietario SaaS | REJECT ahora | Sin Storybook; subida externa + coste recurrente |
| BackstopJS | MIT | REJECT | Playwright screenshots es superconjunto mantenido |
| WebPageTest | NO OSS: Polyform Shield 1.0.0 (verificado LICENSE_FAQ) | DEFER/EXPERIMENTAL | Solo URLs públicas manuales; nunca autenticadas al servicio alojado |
| MDN | prosa CC BY-SA 2.5+, código CC0 (verificado) | ADOPT referencia | dialog/foco/RTL/forms; copiar prosa = atribución+share-alike |
| web.dev | contenido CC BY 4.0, código Apache-2.0 (verificado) | ADOPT referencia | CWV/perf/a11y tras Lighthouse; citar si se copia |
| OWASP Cheat Sheets/ASVS | CC BY-SA 4.0 (por proyecto) | ADOPT referencia / ADAPT | Auth/sesión/headers Worker+D1+Firebase; D18 oracle |
| ZAP (Checkmarx, ex-OWASP 2023) | Apache-2.0 | EXPERIMENTAL/DEFER | DAST solo local/preview sintético, nunca producción |
| Socket | propietario SaaS | REJECT ahora | Sin package.json/lockfile no hay nada que escanear |
| Renovate | AGPL-3.0-only | DEFER | Disparador: primer lockfile; comparar antes Dependabot (nativo GitHub) |
| Dependabot | nativo GitHub | DEFER | Alternativa nativa a Renovate cuando exista lockfile |
| Conventional Commits | spec CC BY 3.0 | ADAPT convención | type(scope): en mensajes; sin commitlint/hooks |
| Keep a Changelog | formato, licencia sin verificar | ADAPT con fuente única | Solo derivado de defect register + brief tracker, nunca tercer log competidor |
| Mermaid | MIT | ADAPT solo docs | Diagramas en Markdown (GitHub renderiza); ningún JS a alumnos |
| Markdownlint | MIT | DEFER dev-only | Docs bilingües enormes = ruido; reglas estrechas + pin si se adopta |
| node:test | nativo Node | ADOPT dev | Alternativa nativa a Vitest sin dependencia |
Correcciones: filas 1–16 y registros 2026-12-29 quedan SUPERSEDED por
§A–M donde choquen (axe/Lighthouse NOT RUN, Lucide procedencia sin
verificar, Playwright no instalado). Whisper IMPLEMENTED vía Workers AI
con política de datos de Mohamed ABIERTA: no ampliar sin su decisión.

### §N D31 educational retrieval (2026-12-30, PROVISIONAL)
| Resource | License | Decision | Actual use |
|---|---|---|---|
| Anki | AGPL-3.0 | REJECT code / ADAPT UX | 4-grade self-rating in Repaso, native |
| FSRS | open algorithm, MIT impls | STUDY/ADAPT concept | intervals 0/1/3/7d now; DSR later with review log |
| ts-fsrs | MIT | STUDY dev-oracle / REJECT prod dep | no dependency added |
| SM-2/Leitner | published algorithm | ADAPT native | device-only scheduler v1 in app/student.js |
| H5P | mixed GPL/MIT per type | REJECT runtime / ADAPT patterns | tap/keyboard interactions planned 06/Repaso, not 04 |

### §O D32 toolchain dev-only (2026-12-30, PROVISIONAL)
Installed pinned devDependencies only; .assetsignore excludes node_modules/package/tests/configs; zero student bundle. Evidence docs/evidence/toolchain-20261230/.
| Tool | Repo | License | Status | Integration / command | Limitations |
|---|---|---|---|---|---|
| @playwright/test 1.66.1 | github.com/microsoft/playwright | Apache-2.0 | INSTALLED | tests/journeys.spec.mjs, playwright.config.mjs, `npx playwright test` | browser download heavy; local synthetic only |
| @axe-core/playwright 4.14.1 | github.com/dequelabs/axe-core-npm | MPL-2.0 | INSTALLED | AxeBuilder in journeys.spec, wcag2a/aa | serious/critical reported, not auto-fixed |
| ESLint 10.17.0 | github.com/eslint/eslint | MIT | TESTED | eslint.config.mjs, 42 files | 3 errors: dupe keys x2, redeclare x1 (defect D32) |
| Prettier 3.10.3 | github.com/prettier/prettier | MIT | TESTED | .prettierrc, --check JS only, never lesson HTML | 37 files unformatted; no bulk format (diff/RTL risk) |
| Stylelint 18.3.0 + config-standard 41.1.0 | github.com/stylelint/stylelint | MIT | TESTED | stylelint.config.mjs, 16 CSS | cosmetic rules off; 6 meaningful findings |
| html-validate 11.30.0 | gitlab.com/html-validate/html-validate | MIT | TESTED | tools/toolchain-html-validate.mjs, 146 HTML | 88 errors/30 warnings triage pending |
| ts-fsrs 6.0.1 | github.com/open-spaced-repetition/ts-fsrs | MIT | TESTED prototype | tests/fsrs-prototype.test.mjs deterministic | NOT prod dep; D1 review log needs schema approval |
| Lighthouse 13.9.1 | github.com/GoogleChrome/lighthouse | Apache-2.0 | EVALUATED | not installed: needs Chrome, heavy, duplicates perf.static interim | NOT RUN, no invented scores |
| Pa11y | github.com/pa11y/pa11y | LGPL-3.0 | REJECTED | duplicates axe-via-Playwright, second Chromium | — |
| Lucide 1.96.0 | github.com/lucide-icons/lucide | ISC | REFERENCE | inline SVG pattern already in site; package not installed | per-icon provenance still unverified |
| H5P | h5p.org / github.com/h5p | mixed GPL/MIT per type | REFERENCE | patterns only, no runtime | licensing per content type |
| Learning with Texts | github.com/jzohrab/lwt (successor) | Unlicense/public domain (verify before use) | REFERENCE | reading/vocab UX reference only | PHP app, no migration |

## §P D39 scheduling/admin patterns (2026-12-30, specialist-evaluated)
| FullCalendar Standard | MIT, Premium $480+ | study/adapt pattern | agenda-first; no resource timeline need; prod dep = owner approval |
| Schedule-X | MIT core + premium plugins | study | lighter, smaller community |
| TOAST UI Calendar | MIT archived 2022 | rejected | no security fixes |
| Cal.com/Cal.diy | prod closed 2026-04, diy MIT non-prod | rejected platform | booking patterns only |
| Easy!Appointments | GPL PHP/MySQL | rejected platform | working-plan patterns only |
| Tabler/AdminLTE | MIT (ApexCharts caveat) | study pattern/reject code | Bootstrap conflicts identity |
| GOV.UK Design System | MIT code | adapt pattern | error summary/check answers |
| Kolibri | MIT | study | offline-first pattern |
| Canvas LMS | AGPL, public code stalled | study cautiously | SpeedGrader/To Do patterns |

## §R D73 UI/animation candidates (2026-12-31, official docs, no install/copy)
| Candidate | License | Compatibility | Decision | Native/smallest |
|---|---|---|---|---|
| Affect/affectUI | MIT free, Pro paid | React19 TSX | STUDY patterns | HTML status cards + aria-live |
| NumberFlow | MIT | Vanilla custom element; no RTL/non-Latin numerals | ADAPT conditional KPI Latin only | Intl.NumberFormat + WAAPI/instant reduced |
| Magic UI | MIT free, Pro paid | React/Tailwind/Motion | ADAPT idea only | CSS transform/opacity keyframes |
| Liquid Glass React | MIT | React, Safari/Firefox partial, backdrop cost/contrast | REJECT | solid cream/navy surfaces |
| dnd kit | MIT | @dnd-kit/dom vanilla conditional | STUDY only real ordering exercise | buttons up/down + HTML5 DnD |
| bezier-easing | MIT | vanilla micro | REJECT dependency | CSS cubic-bezier/WAAPI easing |
| Motion | MIT core, Motion+ paid | vanilla mini/full, bundler/self-host | STUDY if WAAPI insufficient | element.animate + CSS transitions |
| React Bits | MIT+Commons Clause | React, some WebGL/canvas | STUDY pattern | one native micro-interaction |
| Animate UI | MIT+Commons Clause | React/Tailwind/Motion/Radix | STUDY timing | details/tabs/dialog native ARIA |
No ADOPT now. Any production dependency needs Mohamed approval, bundle measure, 390/keyboard/reduced/RTL tests and notices. Commons Clause components must not be sold/redistributed as components; Pro/Motion+ excluded.

## Premium interactions — recursos evaluados (D79, 2027-01-01)
Restricción: vanilla HTML/CSS/JS en Cloudflare, sin React/Tailwind. Ninguna
dependencia de producción nueva fue aprobada ni instalada en D79; nativo
primero. Estados exactos: Consulted ≠ Recommended ≠ Approved ≠ Installed ≠
Implemented ≠ Rejected.

| Recurso | Fuente oficial | Licencia | Mantenimiento | Bundle | Accesibilidad | ¿Necesario? / uso exacto | Estado |
|---|---|---|---|---|---|---|---|
| AutoAnimate | github.com/formkit/auto-animate | MIT | v0.11.0 (2026-11-23), activo | ~3.2–4 kB gzip (terceros; oficial no verificable) | Docs no garantizan reduced-motion: gate manual obligatorio | Solo listas que mutan (resultados/filtros); el motor nativo cubre D79 | Consulted — NOT installed, NOT approved (scoped option only if Mohamed approves) |
| Floating UI | github.com/floating-ui/floating-ui | MIT | @floating-ui/dom 1.8.1 (2026-12-18), activo | módulos ~0.1–2.5 kB; tree-shaking exige bundler | Solo posicionamiento en vanilla; foco/ARIA siguen siendo código propio | Solo si un menú necesita flip/shift que CSS no resuelva | Consulted — NOT adopted |
| Motion | github.com/motiondivision/motion | MIT (core; Motion+ es licencia de pago aparte) | Activo, cadencia mayor rápida (15.x) | mini ~3.2 kB, completo ~22 kB | Sin garantía reduced-motion verificada en vanilla | Ninguna feature lo necesita; WAAPI/CSS cubren | Rejected |
| Lucide | github.com/lucide-icons/lucide | ISC (subset Feather: MIT) | Muy activo, miles de iconos | SVG inline = 0 JS; paquete JS nunca entero | Icono decorativo aria-hidden; el control lleva el nombre | Sí: iconos únicos nav/acciones como SVG inline (patrón ya usado) | Recommended (inline SVG only) — JS package Rejected |
| Playwright | github.com/microsoft/playwright | Apache-2.0 | Microsoft, activo | 0 bytes producción (dev-only) | Emula teclado/foco/reduced-motion | Tests D79 + regresión | Installed (dev-only, @playwright/test 1.66.1) + Implemented en tests |
| axe-core | github.com/dequelabs/axe-core | MPL-2.0 | Activo | 0 bytes producción (dev-only) | Reglas WCAG automáticas; no sustituye teclado/SR manual | Auditoría superficies tocadas | Installed (dev-only, @axe-core/playwright 4.14.1) + Implemented en tests |

Nativo (0 kB, sin licencia): CSS transitions/transforms, `:has()`,
`requestAnimationFrame`, `matchMedia` y `prefers-reduced-motion` son lo
que D79 realmente implementa: **Implemented (native)**. WAAPI
`Element.animate`, Popover API y View Transitions fueron solo
**Consulted** (grep en el motor: 0 usos); no describirlos como
implementados. axe-core es MPL-2.0 y se usa sin modificar, dev-only.

## §S Auditoría D80.1 (2027-01-02) — clasificación y verificación

Método: lectura completa de este catálogo + grep de uso real en el repo
(fuera de `docs/`) + verificación web de licencia/URL oficial para los
seis recursos nombrados. Nada se instaló en D80.1. Presencia en el
catálogo ≠ uso (regla §L vigente).

### Clasificación de entradas
- **Proyectos open source reales (código)**: ui-ux-pro-max-skill, Lucide,
  Playwright, axe-core, Lighthouse, Paged.js, WeasyPrint, LanguageTool,
  spaCy, ESLint, Prettier, html-validate, Stylelint, ts-fsrs, Pa11y,
  Open edX, Moodle, shadcn/ui, Radix, H5P, FullCalendar, Schedule-X,
  TOAST UI Calendar, Easy!Appointments, Tabler/AdminLTE, Kolibri,
  Canvas LMS, AutoAnimate, Floating UI, Motion (core), NumberFlow,
  Magic UI, dnd kit, bezier-easing, Affect, Learning with Texts.
  De todos ellos, **instalados de verdad solo dev-only** (package.json):
  @playwright/test 1.66.1, @axe-core/playwright 4.14.1, eslint, prettier,
  stylelint(+config), html-validate, ts-fsrs (prototipo). Ninguna
  dependencia de producción; el sitio sigue vanilla sin bundle.
- **Estándares / especificaciones (no son proyectos OSS)**: WCAG, CEFR/PCIC,
  SM-2/Leitner (algoritmo publicado), CSS/WAAPI/Popover/View Transitions
  (plataforma web nativa, sin licencia de terceros).
- **Documentación / patrones de diseño (adaptar idea, no código)**:
  GOV.UK Design System (código MIT, uso como patrón), USWDS, Open Props
  (MIT, idea de escala), Babbel/Busuu/Khan/Coursera (productos
  comerciales, solo referencia UX), Base44 (referencia visual del owner).
- **Contenido con licencia propia (no código)**: Tatoeba (CC BY 2.0 FR
  por frase), Common Voice (CC0), Wiktionary/wiktextract (CC BY-SA 4.0,
  share-alike: no copiar definiciones al contenido comercial sin revisión).
- **Comercial / hosted / de pago**: Discord (propietario, §G), Motion+
  (licencia de pago aparte del core MIT), FullCalendar Premium,
  Schedule-X premium plugins, Cal.com (prod cerrado; Cal.diy MIT no-prod),
  Magic UI Pro, Affect Pro, React Bits / Animate UI (MIT + Commons
  Clause: no vender/redistribuir como componentes).
- **Rechazados (registrados, no usar)**: Pa11y (duplica axe), Liquid Glass
  React, bezier-easing como dependencia, TOAST UI Calendar (archivado
  2022), Easy!Appointments/Cal.com como plataforma, Open edX/Moodle/Canvas
  como plataforma/código (copyleft + stack incompatible), Motion como
  dependencia, paquete JS de Lucide, mobile-agent-testers.
- **Propio (no externo)**: AGENTS.md, assets/swm-plugins.js.

### Seis verificados (2027-01-02, fuentes oficiales)
| Recurso | URL oficial | Licencia verificada | Uso real en repo | Estado |
|---|---|---|---|---|
| AutoAnimate | github.com/formkit/auto-animate | MIT | 0 imports; no está en package.json | Consulted, NOT installed/approved |
| Floating UI | github.com/floating-ui/floating-ui | MIT | 0 imports; no está en package.json | Consulted, NOT adopted |
| Motion | github.com/motiondivision/motion | MIT core; Motion+ pago aparte | 0 imports (solo menciones en comentarios CSS) | Rejected |
| Lucide | github.com/lucide-icons/lucide | ISC; iconos derivados de Feather: MIT (Cole Bemis) | SVG inline tipo Lucide en todo el sitio; paquete JS no instalado | Recommended inline-only |
| Playwright | github.com/microsoft/playwright | Apache-2.0 | devDependency @playwright/test 1.66.1; tests/*.spec.mjs + QA D80.1 | Installed dev-only |
| axe-core | github.com/dequelabs/axe-core | MPL-2.0 (sin modificar, dev-only) | devDependency @axe-core/playwright 4.14.1; journeys + QA D80.1 | Installed dev-only |

### Cuestiones de licencia/atribución SIN resolver (explícitas)
1. **Lucide/Feather procedencia por icono**: los SVG inline del sitio no
   llevan aviso ISC/MIT en código y la procedencia exacta por icono sigue
   SIN VERIFICAR (ya registrado en Brief register). Antes de afirmar
   subset aprobado: inventario por icono + avisos ISC (Lucide) y MIT
   (Feather/Cole Bemis) donde aplique. No resuelto en D80.1.
2. **Fuentes Google** (Newsreader/Archivo/Tajawal/IBM Plex Sans Arabic vía
   fonts.googleapis.com): licencias OFL de cada familia no registradas
   en este catálogo; verificar y registrar antes de self-hosting.
3. **Fotos Pexels**: crédito «Foto: Autor · Pexels» por página (regla
   AGENTS); inventario completo de créditos no auditado en D80.1.
4. **Wiktionary CC BY-SA**: cualquier copia de definiciones al contenido
   comercial exige revisión share-alike previa; hoy solo verificación.
5. **H5P**: licencia mixta GPL/MIT por tipo de contenido; solo patrones,
   runtime rechazado; no reutilizar código sin revisar el tipo concreto.
6. **Commons Clause** (React Bits/Animate UI): estudio de patrón sí;
   redistribuir/vender componentes no.

### §S.1 Hallazgos adicionales de la auditoría independiente (2027-01-02)
Verificados por grep en el repo (fuera de docs/):
- **Bundle legacy** `app/assets/app.20261208T0332-dash.js` (1.6 MB):
  contiene código real de React + Lucide y referencia a Google Tag
  Manager; ninguna página lo referencia, pero `.assetsignore` no
  excluye `app/assets/`, así que se sirve como asset público. Sin
  avisos de licencia. Mayor hueco de atribución del árbol: decidir
  borrado (con aprobación) o avisos completos.
- **Modelos Workers AI en `src/worker.js`**: además de
  `@cf/openai/whisper`, se llaman `@cf/meta/llama-3.1-8b-instruct`,
  `@cf/baai/bge-m3` y `@cf/myshell-ai/melotts` sin fila en este
  catálogo; cada uno tiene licencia/términos propios y flujo de datos
  de alumnos con política del propietario aún abierta (igual que
  Whisper). Registrar filas antes de cualquier afirmación de cierre.
- **Fuentes autoalojadas** en `assets/fonts.css` (base64 @font-face:
  IBM Plex Sans Arabic, Inter, Literata, Spectral, Noto Naskh Arabic)
  sin texto de licencia en el árbol; si son OFL, la redistribución
  exige acompañar la licencia. Newsreader/Archivo vía Google Fonts
  tampoco tienen fila de licencia; el @import en runtime es una
  dependencia de servicio alojado (privacidad/rendimiento).
- **Servicios alojados/propietarios usados sin fila**: Firebase
  Auth/Firestore, Cloudflare Workers/D1/KV/Workers AI, Google Fonts,
  YouTube, Pexels/Unsplash/Wikimedia (créditos en es/creditos/),
  WhatsApp wa.me, Ziteboard. Deben entrar como externos/propietarios.
- **Filas obsoletas**: tabla inicial 1–16 y registro 2026-12-29
  contradicen el estado instalado actual (Playwright/axe
  «no instalado», html-validate, Lucide «con aviso»); §O/D79/§S
  mandan. Renovate/Dependabot: el disparador «primer lockfile» ya
  ocurrió (package-lock.json, 128 paquetes). ts-fsrs es devDependency
  fijada, no solo «study». Stylelint falta en la tabla inicial.
- Licencias transitivas del lockfile (MIT×86, Apache-2.0×16, ISC×8,
  BSD×9, MPL-2.0×2, otras) no catalogadas; dev-only, aceptable, pero
  MPL-2.0 debe permanecer sin modificar.
