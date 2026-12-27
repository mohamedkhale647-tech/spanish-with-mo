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
