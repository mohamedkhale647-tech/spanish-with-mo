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
| 6 | Paged.js (pagedjs/pagedjs) | MIT | E-book imprimible: paginación A4 de HTML/CSS para el repaso PDF de cada sesión | Referencia de CSS de impresión (`@page`, saltos, highlight) ya reforzado en `assets/swm-theme.css`; la librería solo si un PDF lo exige | Aplicado ahora (CSS de impresión) |
| 7 | WeasyPrint (Kozea/WeasyPrint) | BSD-3-Clause | Alternativa para generar PDF de sesión desde HTML/CSS fuera del sitio | Herramienta de generación local/CI; el PDF resultante es el que se publica | Comprobación / generación |
| 8 | Tatoeba | CC BY 2.0 FR (por frase, con autor) | Frases españolas reales para verificar ejemplos y «¿Cómo lo dirías…?» | Verificación frase a frase con crédito al autor; nunca volcado masivo sin crédito | Verificación |
| 9 | Common Voice (Mozilla) | CC0 | Audio español real para contrastar escucha y pronunciación | Verificación/respaldo; el audio de las sesiones sigue siendo el de Mohamed | Verificación |
| 10 | Wiktionary / wiktextract (kaikki.org) | CC BY-SA 4.0 | Verificar palabras, género, plurales y conjugaciones | Solo verificación. Cautela: CC BY-SA es share-alike; no copiar definiciones al contenido comercial sin revisar la licencia | Verificación con cautela |
| 11 | LanguageTool | LGPL-2.1+ | Revisión de gramática/ortografía en español antes de publicar | Servicio/herramienta externa de revisión; no se incrusta en el sitio | Comprobación |
| 12 | spaCy | MIT | Nivel y frecuencia de vocabulario para que el contenido coincida con B1.1 | Análisis externo sobre el texto de las sesiones | Comprobación |
| 13 | ESLint + Prettier | MIT | Errores de JS y formato consistente del código | Herramientas de desarrollo; sin `package.json` en el repo para no tocar el deploy de Cloudflare | Comprobación |
| 14 | html-validate | MIT | Etiquetas rotas (`<div>` sin cerrar) y HTML inválido | Equivalente ligero ya incluido: `node tools/check-site.mjs` (Node built-in, sin dependencias) | Aplicado ahora (versión ligera propia) |
| 15 | AGENTS.md de este repo | — | Reglas vinculantes para cualquier AI agent: modelo Sesión 6, fuentes, verificación e informe | Es el archivo `AGENTS.md` en la raíz; se lee antes de tocar nada | Aplicado ahora |

| 16 | Plugins internos Spanish with Mo (`assets/swm-plugins.js`) | Propio | Piezas reutilizables para cada sesión y test: temporizador por tarea, grabación/fluidez, preguntas adaptativas, dashboard de resultado y etiquetas ES/EN/AR con RTL/LTR | Registro único `window.SWMPlugins`; sin servicios de pago ni claves; guardar solo vía Worker/D1; regla en `AGENTS.md` 18c | Aplicado ahora (test de nivel, 2026-12-27) |

## Comprobación ligera incluida

```bash
node tools/check-site.mjs
```

Sin dependencias ni `package.json`: usa solo Node built-in, así que no cambia
el build (`None`) ni el deploy (`npx wrangler deploy`) de Cloudflare. Verifica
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
| Lucide | ISC (+Feather MIT subset) | Adopt inline selective | consistent SVG, notices | inline only | names/render |
| Playwright | Apache-2.0 | Dev-only | browser/screenshots; synthetic auth only | local existing | Batch1 browser |
| axe-core | MPL-2.0 | Dev-only pending approval/install | a11y scans, incomplete manual | none | NOT RUN |
| Lighthouse | Apache-2.0 | Dev-only pending approval/install | perf/a11y/SEO raw reports | none | NOT RUN |
| mobile-agent-testers | MIT | Reject now | Claude Code /plugin, secrets/model cost, native-app fit poor; persona matrix only | none | Playwright personas |
