# Escala de errores de Mohamed · 2026-12-27

Reglas vinculantes sacadas de TODOS los errores que Mohamed señaló el
2026-12-27 (chat, WhatsApp, capturas y revisiones). Antes de construir
cualquier sesión nueva se lee esta escala entera; después de construir se
comprueba punto por punto y se dice qué coincide y qué no. Ninguna regla
vieja correcta se borra: esta escala se suma a `AGENTS.md`, a
`ESCALA-SESIONES.md` y a la skill `live_lesson_pages`.

**Total: 32 reglas nuevas (E1–E32).**

## Checklist ANTES de construir

- [ ] E1. Nada pegado: módulos separados, aire generoso, jerarquía clara,
  título + una línea y el resto fuera; sin bloques de texto acumulados.
- [ ] E2. Colores y fondos de escritura de la identidad (blanco, azul
  marino, Base44); contraste ≥4.5:1 medido, no a ojo.
- [ ] E3. Noche negra de verdad comprobada en pantalla: prohibido blanco
  sobre blanco en pasos, temporizador, tarjetas y botones (error S6
  2026-12-27: pasos 02–07 invisibles en modo noche).
- [ ] E4. Ninguna barra fija/sticky tapa contenido; la barra Repaso va al
  final, nunca encima de tarjetas ni de texto.
- [ ] E5. Ningún botón vacío o invisible: texto visible en día y noche
  (error: botón WhatsApp blanco sobre blanco en la barra Repaso).
- [ ] E6. Repaso descarga PDF real (`.pdf`, A4, imprimible), nunca `.txt`
  disfrazado; se comprueba la cabecera `%PDF` del archivo generado.
- [ ] E7. Sin bloque «Créditos de las fotos» al final: el crédito va
  pequeño bajo cada foto, «Foto: Nombre · Pexels», autor verdadero.
- [ ] E8. Toda tarea de lectura del test de nivel lleva botón de grabar,
  detección de lectura, botón «Ya leí · Siguiente» sin esperar el
  temporizador, y el audio se guarda en D1 ligado al alumno para que Mo
  lo escuche en Gestión de Alumnos.
- [ ] E9. Logo original encajado junto a «Spanish with Mo», sin recorte,
  sin deformación y sin padding que lo encoja, en header y test.
- [ ] E10. Sin recorte a la derecha ni scroll horizontal en 390px, 768px
  y escritorio; título y texto completos siempre.
- [ ] E11. Vídeos variados de verdad: entrevistas/conversaciones reales de
  canales distintos, nunca un solo canal ni canales de enseñanza, URL
  verificada por oEmbed antes de ponerla.
- [ ] E12. Contenido distinto por sesión: nada de clips, bancos ni textos
  repetidos entre sesiones (error: clips 5–8 de S4/S5/S7 eran repetición
  de S1/S2; banco S8 copiado de S7; fotos idénticas S3/S4/S5/S8).
- [ ] E13. Gramática en contexto: vídeos reales del tema del día (p. ej.
  consejo), botón Fragmento que aísla el fragmento, «↺ Repetir el
  fragmento» nunca se quita, preguntas de comprensión desde el contexto
  y ejercicio de formar frases con el vocabulario del día, todo enlazado
  en una experiencia clara (ver → entender → formar tu frase).
- [ ] E14. Cada sección su página/ruta con menú claro y Anterior/Siguiente;
  nada de orden aleatorio ni página larga con scroll entre secciones.
- [ ] E15. Escucha por escenas con foto y diálogo que se vive (modelo S7:
  en el médico «Te aconsejo que no fumes» → en casa, madre en la cocina
  «¿Qué te dijo el médico?» → estilo indirecto graduado correcto para
  B1.1, sin enseñar una regla falsa).
- [ ] E16. Zoom integrado en su cuadrado dentro de la sesión: pulsar
  agranda, sin salir a la página de Zoom; controles del profesor
  (activar/desactivar, compartir sesión y pizarra, zoom in/out) nunca
  visibles para el alumno. Honestidad: el Zoom incrustado real exige app
  Meeting/Video SDK de la cuenta de Mo; sin eso no se finge.
- [ ] E17. 04 solo tres cosas: texto íntegro del libro en un bloque como
  libro, preguntas y banco de palabras. Highlight legible (azul claro con
  línea dorada) que muestra la gramática dentro del texto y vocabulario
  útil para participar y trabajar (call center), no decoración.
- [ ] E18. Árabe tras «بالعربي» que sí aparece al abrir el botón también
  en modo ES/EN (error: desaparecía); sin árabe visible en ES/EN salvo
  dentro del botón y en «¿Cómo lo dirías…?».
- [ ] E19. Sin capas inyectadas duplicadas encima de la sesión (menú,
  banco o lectura repetidos): reemplazar, nunca old+new juntos.
- [ ] E20. Notas/guía del profesor nunca en pantalla del alumno; documento
  aparte para Mo. En pantalla: «Ver respuesta esperada», sin su nombre.
- [ ] E21. Minuto exacto y frase literal de cada clip: si no están
  verificados en subtítulos, se marca «DESDE EL INICIO»/pendiente; nunca
  se inventan minutos ni frases.
- [ ] E22. Traducción completa ES/EN/AR de la interfaz, árabe RTL solo al
  elegir AR; el español educativo de la sesión se queda en español.
- [ ] E23. Cero placeholders visibles (`__REMOVE_SOL__` y similares) en
  ninguna pantalla; guardia que los retira y revisión antes de publicar.
- [ ] E24. Login vivo y directo: formulario con IDs y botones conectados
  desde el primer instante, error claro si algo no carga; nunca página
  muerta ni en blanco.
- [ ] E25. Privacidad del alumno: cada cuenta ve solo lo suyo, también en
  modo alumno del profesor; sin grupo no se lee el grupo entero; la API
  rechaza, no solo se esconde en pantalla.
- [ ] E26. Botones del test de nivel conectados uno a uno (ratón y
  tacto), selección visible, validación que enfoca el campo que falta.
- [ ] E27. Validación real de contacto: teléfono egipcio `01` + 0/1/2/5 +
  8 dígitos o internacional con `+`; Gmail solo `@gmail.com`/
  `@googlemail.com`; misma validación en servidor, dato malo no entra
  en D1.
- [ ] E28. Contenido solo de fuentes documentadas (Gramática de uso como
  modelo sin copiar texto protegido, CEFR/PCIC, libros de Mo); Perplexity
  y repos de GitHub como referencia de verificación, sin claves en chat.
- [ ] E29. Herramientas obligatorias en cada sesión: ui-ux-pro-max dentro
  de la identidad de Mo y plugins internos `assets/swm-plugins.js`
  (timer, recorder, adaptive, dashboard, i18n) en vez de reescribir lógica.
- [ ] E30. Comparar contra Sesión 6 como suelo antes de entregar: ninguna
  sección terminada si falta algo respecto al modelo; lo que no existe en
  S6 cuenta como pendiente, no se salta ni se inventa.
- [ ] E31. Crédito: avisar antes de cualquier etapa estimada en más de 5
  puntos del límite semanal, sin cifras exactas inventadas; un ítem
  definido cada vez, nada exploratorio que no se use.
- [ ] E32. Informe con evidencia: qué cambió, archivos exactos, commit,
  enlace que abre en el teléfono, comprobado / no comprobado. Nunca
  «hecho» desde el commit solo: clic en vivo + móvil, y la pantalla de
  Mohamed es el juez. Publicar sin pedir permiso otra vez dentro de la
  autorización permanente GitHub/Cloudflare; Surge y cuentas de fuera
  quedan fuera.

## Checklist DESPUÉS de construir

- [ ] Día y noche en pantalla real: pasos, temporizador, tarjetas,
  barra Repaso y botones legibles en los dos modos.
- [ ] 390px sin recorte ni scroll horizontal; logo encajado.
- [ ] Repaso descarga PDF real y WhatsApp visible y funcionando.
- [ ] Vídeos: canales distintos, oEmbed verificado, Fragmento y repetir
  presentes, minutos/frases pendientes marcados sin inventar.
- [ ] Árabe tras botón abre en ES/EN/AR; sin placeholders; sin notas del
  profesor en pantalla del alumno; sin capas duplicadas.
- [ ] `node tools/check-site.mjs` sin errores duros y salida real en el
  informe; versión nueva vista en vivo o decir «publicación retrasada».

## Libro · Repaso Paso 4 (2026-12-27)
Checklist permanente A1/A2/B1+: contenedor 1200px centrado con
`padding:0 24px`; dos columnas 65/35 `gap:24px` → 1 columna en móvil;
expresiones `repeat(3,1fr)` `gap:16px`; auditiva 16:9 sin desbordar;
«Ahora habla tú» + reto 07 a la derecha; sin panel de profesor ni
cronómetro en modo libro; `padding-bottom:80px`; colores
`#0F2744`/`#FAF8F3`/`#C99A2E`. Detalle en
`docs/ORGANIZACION-REFERENCIA-SESIONES.md`.

## Libro Digital todas las sesiones (2026-12-27)
Checklist permanente: sin temporizador/panel/barras en vista alumno; cabecera Ver Índice · Modo noche · idioma · Libro Repaso; Meta de hoy; 1200px y 65/35 en escritorio; móvil una columna sin overflow ni recorte, 16:9, botones táctiles; padding-bottom amplio; colores #0F2744/#FAF8F3/#C99A2E. Detalle en docs/ORGANIZACION-REFERENCIA-SESIONES.md.
