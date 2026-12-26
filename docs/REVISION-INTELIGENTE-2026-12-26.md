# Revisión inteligente — contenido, diseño y funciones (26/12/2026)

## Alcance
Auditoría automática de bajo consumo sobre 112 archivos / 75 páginas HTML del repositorio, sin leer el bundle antiguo completo en contexto. Sesión 6 (modelo) no tocada.

## Limpio
- 0 «certificable», 0 `alert`, 0 imágenes sin `alt` en páginas pequeñas, 0 IDs duplicados en páginas pequeñas.
- 0 enlaces internos rotos reales (solo plantillas `${slug}` y CSS con query string).
- Vídeos de sesiones verificados antes por oEmbed; reproductor oficial ya aplicado.
- Contenido: Documento Maestro + modalidad de Gramática de uso / Viva sin copiar textos + CEFR/PCIC; Perplexity no es fuente.

## Corregido en esta pasada
- Accesibilidad en todo el sitio desde el archivo compartido: enlace «Saltar al contenido», destino principal enfocable, `aria-current="page"` en la navegación, títulos en iframes.
- Rendimiento: imágenes e iframes con carga diferida (excepto la primera imagen), `decoding="async"`, enlaces externos con `rel="noopener noreferrer"`.
- Impresión: se ocultan barra lateral y botón de tema; selección de texto en marine.
- `es/clase/`: fuera el dorado y los emojis; blanco + marine como el resto.
- Tareas: «Feedback enviado» → «Comentarios enviados» y cabecera CSV «Comentarios» (los campos de la base no se tocan).
- Versión de caché nueva (`20261226-review`) en 64 páginas pequeñas para que el cambio llegue sin hard refresh.

## Pendiente con decisión de Mohamed
- Sesión 6: fecha fija 21/12/2026, árabe visible en el encabezado, 7 fotos «Foto: Pexels» sin autor, sin 7 rutas, clips 5–8.
- Minuto y frase literal de cada clip («DESDE EL INICIO»), sin inventar.
- Bundle antiguo de 1,6 MB con código inalcanzable: borrarlo exige reconstruir la app.
- Reglas de Firestore para escrituras (alumno/profesor) y `visitas_pagina`.
- Las sesiones grandes (3,2–4,4 MB) no recibieron el bump de caché en esta pasada para no gastar crédito en subidas enormes; reciben el archivo compartido cuando su referencia se actualice.
- No verificado: clic con la cuenta de Mohamed, micrófono real, escucha de cada audio.
