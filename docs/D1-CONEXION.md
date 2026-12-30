# D1 `spanish-dp` conectada al sitio

- Binding en `wrangler.jsonc`: `DB` → base `spanish-dp`. Worker
  `spanish-with-mo-site`, script `src/worker.js` solo intercepta `/api/*`;
  el resto del sitio lo sirven los assets estáticos igual que antes.
- Firebase sigue siendo el login. D1 convive; no se migró ni se borró nada
  de Firebase.

## API

| Ruta | Acceso | Qué devuelve |
|---|---|---|
| `GET /api/health` | público | `ok` y conteos por tabla, sin datos personales |
| `GET /api/levels` | público | 12 subniveles A1.1–B2.3; solo B1.1 activo, resto Próximamente; marketing hasta B1 |
| `GET /api/me` | token Firebase | la fila del propio alumno por su email |
| `GET /api/groups` | token + profesor | grupos con conteo de alumnos |
| `POST /api/groups` | token + profesor | crear grupo `{name, level}` (A1.1–B2.3) |
| `GET /api/students?q=&level=&group=&status=` | token + profesor | buscar por nombre/correo/grupo/nivel |
| `POST /api/students` | token + profesor | agregar alumno `{full_name,email,level,group_id,title,status}` |
| `PATCH /api/students/:id` | token + profesor | editar alumno (parcial) |
| `GET /api/sessions?group=&status=` | token + profesor | sesiones con filtros |
| `POST /api/sessions` | token + profesor | programar clase `{group_id,starts_at,topic}` |
| `PATCH /api/sessions/:id/start` | token + profesor | iniciar clase `{part:1\|2}`; marca `live` y devuelve `zoom_url` fijo de `settings` |
| `GET /api/tasks?group=&status=` | token + profesor | tareas con filtros |
| `POST /api/tasks` | token + profesor | publicar tarea `{group_id,session_id?,title,description,due_at}` |
| `GET /api/tasks/:id/submissions` | token + profesor | entregas con nombre/correo del alumno |
| `GET /api/submissions` | token + profesor | todas las entregas de D1 con alumno, grupo, tarea, nota y comentarios |
| `POST /api/submissions/import` | token + profesor | importar/sincronizar entregas de Firebase a D1, idempotente por `source_id`, sin borrar el original |
| `PATCH /api/submissions/:id` | token + profesor | corregir entrega `{status,score,feedback}` |
| `DELETE /api/submissions/:id` | token + profesor | borrar entrega de D1 y dejar tumba para que no vuelva al sincronizar |
| `POST /api/attendance` | token + profesor | asistencia `{session_id,student_id,status,notes}` (upsert) |
| `POST /api/evaluations` | token + profesor | evaluación `{student_id,session_id?,type,score,max_score,notes,audio_url?}` |
| `GET/PUT /api/settings/zoom` | token / token + profesor | enlaces Zoom fijos Parte 1 y 2, editables en Acceso y Zoom |

- Token: `Authorization: Bearer <Firebase ID token>`, verificado en el
  Worker (firma JWKS de Google, `aud`/`iss`/`exp` del proyecto
  `spanish-with-mo`). Sin token válido → 401.
- Profesor: email del token dentro de la var `TEACHER_EMAILS`
  (`wrangler.jsonc`). Si Mohamed entra con otro email, se cambia ahí o en
  Cloudflare → Workers & Pages → `spanish-with-mo-site` → Settings →
  Variables and Secrets → `TEACHER_EMAILS`.

## Siembra de niveles (ejecutar Mohamed en D1 Console, un solo comando)

Crea los 12 subniveles como grupos. No crea sesiones ni contenido: los
niveles sin contenido documentado siguen Próximamente hasta construirlos
uno a uno con recursos y medición contra la Sesión 6. Sin C1/C2.

```sql
INSERT OR IGNORE INTO groups (name, level) VALUES ('A1.1','A1'),('A1.2','A1'),('A1.3','A1'),('A2.1','A2'),('A2.2','A2'),('A2.3','A2'),('B1.1','B1'),('B1.2','B1'),('B1.3','B1'),('B2.1','B2'),('B2.2','B2'),('B2.3','B2');
```

## Pendiente por nivel

- B1.1: activo (8 sesiones). Datos reales de alumnos/grupos por cargar.
- A1.1–A1.3, A2.1–A2.3, B1.2, B1.3, B2.1–B2.3: estructura lista en D1 y
  API; contenido Próximamente, sin sesiones hasta construirlas una a una.
- Panel del profesor conectado a D1: Buscar, agregar/editar estudiante,
  + Grupo, Programar clase, Iniciar clase Parte 1/2, Publicar tarea,
  Ver entregas y Asistencia/Oral escriben en D1 con token Firebase.

## TODO pendientes

- Entregas (`ent_Submission`) integradas en D1: Tareas importa/sincroniza
  sin borrar el original, lee D1 primero con fallback Firebase anunciado,
  y el profesor corrige, pone nota y borra con confirmación. Las columnas
  extra y la tabla de tumbas se crean solas desde el Worker; sin SQL manual.
- // TODO migración Firebase→D1: alumnos, sesiones, asistencia y
  errores viejos de Firebase (`students`, `ent_ClassSlot`,
  `ent_Attendance`, `ent_Mistake`) aún no están migrados ni borrados. El
  panel fusiona lectura; el aviso al alumno y `group_content` siguen en
  Firebase hasta que el panel del alumno lea de D1.
- // TODO frontend: WhatsApp del alumno no es columna de `students` en D1.
- // TODO frontend/D1: tipo de tarea (Oral/Escrita) y subnivel/sesión no son
  columnas de `tasks`; van en título/descripción hasta decidir campos.
- // TODO: lista de asistencia de todo el grupo de una vez (hoy alumno a
  alumno en Asistencia/Oral).

## Reserva + evaluación por nivel (guía simple para Mohamed)

No hay que crear otra base de datos: `spanish-dp` ya existe y el Worker
`spanish-with-mo-site` ya está conectado a ella con el binding `DB`.
En el plan gratuito de Cloudflare usamos dos piezas: el Worker sirve el
sitio y la API `/api/*`, y D1 guarda los datos en tablas. Hay límites
gratuitos de uso; para una escuela pequeña el uso normal cabe, y si algún
día se supera un límite Cloudflare avisa en el panel antes de cobrar nada
(no hay cargos sorpresa sin activar un plan de pago).

Flujo del alumno:
1. En «Reserva tu plaza» elige programa/nivel: A1, A2, B1 o Conversación.
2. El botón de evaluación cambia solo: «Evaluación rápida A1/A2/B1 · 5
   minutos» y abre preguntas de ese nivel (Conversación usa el nivel B1).
3. Al terminar, el resultado vuelve a la reserva y se envía con ella.
4. «Enviar mi solicitud» guarda en D1, tabla `students`, estado `pending`:
   nombre, correo, WhatsApp (`phone`), edad, programa, nivel elegido
   (`level`/`program`), español actual y resultado de la evaluación
   (`assessment_level`, `assessment_score`, `assessment_total`,
   `assessment_detail`). Anti-spam: campo trampa invisible y espera de
   1 minuto entre reenvíos del mismo correo; reenviar actualiza su perfil,
   no duplica.
5. Mohamed ve el perfil en el sitio: Panel del profesor → Gestión de
   Alumnos → Solicitudes de acceso pendientes. Ahí acepta eligiendo grupo
   (queda `active` con acceso) o rechaza.

Ver los datos directamente en Cloudflare (solo mirar, sin tocar):
Cloudflare → Workers & Pages → D1 SQL Database → `spanish-dp` →
Console (o Explore) → tabla `students`. Para ver solo solicitudes
pendientes, pegar en Console y pulsar Execute:

```sql
SELECT full_name, email, phone, age, program, level, assessment_level,
assessment_score, assessment_total, status, requested_at
FROM students WHERE status='pending' ORDER BY requested_at DESC;
```

Las columnas de la reserva se crean solas desde el Worker la primera vez;
Mohamed no tiene que ejecutar SQL para que funcione.

## Avisos, nivel sugerido, pago demo en 2 cuotas por confirmar, registro manual y comunidad

- **Avisos del profesor** (`notifications` en D1): cada reserva, solicitud
  o evaluación rápida crea un aviso. Se ven con contador en Gestión de
  Alumnos (botón Avisos y bloque «Avisos nuevos») y en el panel
  («Solicitudes nuevas (N por aprobar · M aviso(s) nuevo(s))»).
  Endpoints solo profesor: `GET /api/notifications`,
  `POST /api/notifications/read-all`, `PATCH /api/notifications/:id/read`.
- **Nivel sugerido** (`students.suggested_level`): si la evaluación rápida
  es menor del 60%, baja un escalón (B1.1→A2.3, A2.1→A1.3, A1.1 se queda).
  Mohamed lo ve antes de aprobar y puede cambiar el nivel al aprobar.
- **Pago demo en 2 cuotas, por confirmar** (sin pago online, sin precios
  inventados ni proveedor): Mohamed decidió el 2026-12-29 **no aprobar
  todavía** que cada cuota sea la mitad del total; queda demo hasta que
  él decida y no debe presentarse como política aprobada. Mohamed escribe
  el total y la moneda al aprobar o al registrar manualmente; quedan
  `payment_total`, `payment_currency`, `payment_plan`
  («Demo por confirmar: 2 cuotas, mitad ahora y mitad al final del
  curso») y estado de cada cuota (`pendiente`/`parcial`/`pagado`). El
  alumno lo ve etiquetado demo/por confirmar en Resumen de Pagos vía
  `GET /api/my-payments` (allowlist, solo su propia identidad verificada).
- **Registro manual**: botón «+ Registrar alumno» en Gestión de Alumnos →
  `POST /api/students` con grupo existente, estado y plan de pago.
  Correo duplicado devuelve 409 claro.
- **Comunidad en D1** (`community_posts`, `community_comments`): publicar
  y comentar solo profesor o alumno `active`; borrar solo autor o
  profesor. Endpoints: `GET/POST /api/community/posts`,
  `POST /api/community/posts/:id/comments`,
  `DELETE /api/community/posts/:id`.

### Cloudflare gratis: qué más se puede integrar después (sin exagerar)

- **Workers + D1** (ya en uso): sitio, API y base de datos con límites
  gratuitos amplios para una escuela pequeña.
- **R2** (almacenamiento de archivos): audios de alumnos y PDFs sin
  llenar la base; tiene capa gratuita.
- **KV**: ajustes simples y caché ligera.
- **Cron Triggers**: tareas programadas, p. ej. recordatorio semanal de
  solicitudes pendientes o limpieza de entregas a los 40 días.
- **Queues**: procesar avisos en segundo plano si crece el volumen.
- **Turnstile**: anti-spam en formularios públicos, gratis.
- **Web Analytics**: visitas sin cookies.
- **Access / Zero Trust**: proteger páginas internas extra.
- Correo transaccional y WhatsApp automático NO son gratis de Cloudflare:
  necesitan un servicio externo; hoy el aviso es dentro del panel.

## Salas de chat en vivo por grupo (Durable Objects)

- Una sala por grupo (`GroupChatRoom`, binding `CHAT_ROOMS`, migración SQLite `v1` en `wrangler.jsonc`).
- `GET /api/chat/rooms`: profesor ve todos los grupos; alumno activo solo su grupo.
- `POST /api/chat/ticket`: entrada de un solo uso (90 s) tras token Firebase; el WebSocket `/api/chat/ws?ticket=…` la canjea y se borra.
- Presencia en vivo, últimos 50 mensajes en el almacenamiento de la sala, máximo 500 letras y 10 mensajes/minuto por persona.
- La sala está en `/comunidad/`; reconecta sola si se corta la conexión.

## Actividad de sesiones en vivo (D1)

- Tabla `session_activity`: alumno, grupo, sesión, paso, tipo
  (`answer`/`writing`/`recording`/`section_open`/`section_complete`/
  `session_complete`/`reveal`/`speaking`), acierto, nota y hora. No se
  guarda el texto escrito ni la respuesta correcta; de la escritura solo
  la longitud.
- `POST /api/activity`: alumno activo (o profesor probando), lote de 20,
  límite 120/minuto, `event_id` único contra duplicados. Sesión completada
  o grabación avisa al profesor (máximo 1 aviso/alumno/tipo/hora).
- `GET /api/my-activity`: solo lo propio — hoy, preguntas, aciertos,
  avance por sesión y errores repetidos. Lo usa Mi panel y Progreso.
- `GET /api/activity?group=&session=` (solo profesor): actividad reciente
  con filtro; el panel la refresca cada 15 s.
- Captura: `assets/swm-activity.js`, montado desde `swm-theme.js` en las
  sesiones B1.1 sin tocar su contenido. Sin cuenta, queda en cola local.

## Perfil, errores y feedback (2026-12-27)
- `GET /api/students/:id/profile` (profesor): alumno, grupo, pagos,
  actividad, errores clasificados, feedback, entregas, evaluaciones,
  asistencia y tareas Grammar/Vocab del grupo.
- `POST /api/mistakes` + `PATCH /api/mistakes/:id`: error rápido en clase
  (categoría, sesión, nota, ejemplo mal→bien) en `student_mistakes`.
- `POST /api/feedback`: borrador o envío aprobado por Mo en
  `student_feedback`; nunca automático.
- `POST /api/ai/feedback-draft`, `/api/ai/audio-feedback` y
  `/api/ai/submission-feedback`: Workers AI (binding `AI`, Whisper + Llama)
  propone transcripción/borrador/errores; si AI no responde, borrador por
  reglas desde errores guardados. Mo escucha, edita/añade errores uno por
  línea y aprueba: envío en el sitio = campana del alumno; WhatsApp abre el
  mensaje listo y Mo pulsa enviar. Nada automático. Igual en Perfil
  completo y en Tareas.
- Tareas con `category` (grammar/vocab/…), `session_num` y `task_type`.

## Notificaciones a alumnos (campana) — 2026-12-27
- Tablas `student_notifications` (audiencia alumno/grupo/todos, título, texto,
  enlace, `dedupe_key`) y `student_notification_reads` (lectura por alumno),
  creadas solas por el Worker. No hay que activar nada en Cloudflare:
  D1 + Worker bastan para la campana dentro del sitio.
- Alumno activo: `GET /api/my-notifications`, `POST /api/my-notifications/read-all`,
  `PATCH /api/my-notifications/:id/read`. Solo ve lo suyo, su grupo y todos.
- Profesor: `POST /api/student-notifications` desde Gestión de Alumnos →
  «Enviar notificación» (plantillas: recordatorio, aplazada, cancelada, tarea).
- Automáticas sin duplicar (`dedupe_key`): tarea publicada, clase programada,
  clase en vivo, y aplazar/cancelar/reprogramar con `PATCH /api/sessions/:id`.
- Límite: es aviso dentro del sitio. Push con el sitio cerrado = otra etapa
  (permiso del alumno + servicio de push); correo = dominio propio.

## Workers AI · herramientas (plan gratuito)
- Alumno activo en Recursos: voz española temporal (`/api/ai/tts`, MeloTTS),
  práctica de habla con transcripción y comparación de palabras sin nota
  (`/api/ai/speak-check`, Whisper), traducción corta es↔ar tras botón
  (`/api/ai/translate`). La voz automática no sustituye la voz de Mo y el
  contenido de clase lo revisa Mo.
- Profesor en su panel: borradores de ejemplos/ejercicio/feedback
  (`/api/ai/draft`) y consumo del día (`/api/ai/usage?all=1`). Nada se
  publica ni se envía solo; sin imágenes generadas.
- Límites estrictos por alumno/día en D1 `ai_usage` (incremento atómico):
  búsqueda 60, preguntas 20, voz 30, habla 20, traducción 40 y feedback IA
  30 por alumno; profesor: borradores 30 y agente 20. Contador visible en
  Recursos y en el panel; al agotarse, 429 claro con usado/límite/restante.
- Caché de respuestas repetidas en D1 privada `ai_response_cache`, clave
  SHA-256 de audio/texto/consulta exacta (KV sigue solo para datos
  públicos). Acierto de caché no llama a Workers AI ni consume cuota.
  TTL: búsqueda/preguntas 1 día, borradores 7, voz/traducción 30,
  transcripción/feedback 40. Métricas en `/api/ai/usage?all=1`: uso por
  herramienta, búsqueda del día, entradas/aciertos de caché, AI Search del
  mes y audios activos/MB.
- Antes de Whisper se valida audio no vacío, firma real del formato,
  tamaño acotado y duración 1–60 s; vacío/corrupto/>60 s = 400 sin consumir
  cuota.

## Búsqueda semántica · Vectorize
- En Recursos el alumno busca en árabe o español («نصيحة», «quiero que»)
  y llega a la sesión/expresión adecuada: `GET /api/search?q=`.
- Catálogo seguro en D1 `search_catalog`: títulos y temas de sesiones,
  expresiones y recursos. Sin respuestas ocultas, sin datos de alumnos,
  sin textos de libros. Límite 60 búsquedas/día por persona (`search_usage`).
- Estado: el índice Vectorize aún no existe en la cuenta, así que el
  binding no va en `wrangler.jsonc` todavía (enlazar un índice inexistente
  rompe el despliegue). La búsqueda ya funciona por significado con
  embeddings bge-m3 guardados en D1 `search_embeddings` y coseno en el
  Worker; si la cuota IA se agota, cae a palabras en D1 con aviso.
- Paso de Mo para activar Vectorize real: Cloudflare → AI → Vectorize →
  Create index → nombre `spanish-with-mo-search`, dimensions `1024`,
  metric `cosine` (o CLI: `npx wrangler vectorize create
  spanish-with-mo-search --dimensions=1024 --metric=cosine`). Después se
  añade el binding `VECTORIZE` en `wrangler.jsonc`, se redespliega y el
  Worker llena el índice solo en la primera búsqueda. `/api/health`
  muestra `vectorize: true` cuando quede enlazado.

## AI Search · Pregunta a Spanish with Mo
- En Recursos, alumno activo pregunta en árabe o español (`POST /api/ai/ask`)
  por sesión, expresión o regla general. Respuesta solo desde el catálogo
  seguro (títulos/temas/enlaces), con fuentes; sin respuestas ocultas, sin
  datos de alumnos, sin inventar contenido de sesiones.
- Binding `ai_search_namespaces` → `AI_SEARCH`, namespace `spanish-with-mo`
  creado por Mo en el panel; instancia `broken-art-8512`. El binding no
  necesita clave ni Public endpoint: el Worker busca directo en la instancia.
- Indexación automática: el Worker sube las 22 entradas seguras
  (8 sesiones B1.1, expresiones y recursos) a la instancia con la Items API
  (`items.upload`) en `/api/health`, en la primera pregunta o desde el botón
  **Indexar catálogo ahora** del panel. Mo no tiene que descargar ni subir
  ningún archivo ni pegar ninguna clave. Mientras AI Search procesa, la
  respuesta cae a búsqueda semántica D1/Vectorize y a palabras con aviso.
  Estado: `/api/health` → `ai_search_catalog` o `GET /api/ai/search/index`
  (profesor). `docs/ai-search-catalogo-seguro.md` queda solo como referencia.
- Cuota gratuita de la foto del panel: 1k consultas semánticas/mes. Tope del
  sitio 900/mes y 20 preguntas/día por alumno (`ai_usage` tool `ask`); al
  agotarse o si AI Search no responde, cae a la búsqueda del sitio.
  Consumo en `/api/ai/usage?all=1`.
- `/api/health` muestra `ai_search: true`, `ai_search_namespace` y
  `ai_search_instance` cuando el binding queda enlazado.

## Agente de Mo (Cloudflare Agents, limitado)
- En el panel del profesor, tarjeta **Agente de Mo**: lee D1 en varios
  pasos (alumnos, asistencia, entregas, errores, actividad), clasifica
  quién necesita seguimiento y redacta borradores: informe semanal,
  seguimiento con motivos, mensajes de ausencia/tareas y errores por grupo.
  `POST /api/ai/agent` y `GET /api/ai/agent/runs`, solo profesor.
- Nada se envía ni se modifica solo: Mo revisa, edita y copia el borrador.
  Los nombres no van al modelo IA (solo cifras agregadas para el resumen)
  ni salen del panel.
- Trazado: Agent tracing de Cloudflare exige una app construida con
  Agents SDK instrumentada; este Worker no lo es. El trazado vive en D1
  `agent_runs` (tarea, pasos, uso IA, estado, hora, sin datos de alumnos)
  y se muestra en la tarjeta. No hay paso obligatorio de Mo en el panel
  de Cloudflare para esto.
- Límite gratuito: 20 ejecuciones/día del profesor (`ai_usage` tool
  `agent`); al agotarse, 429 claro. Si Workers AI no responde, el
  borrador sale por reglas desde D1 y se dice en los pasos.
- `/api/health` muestra `agent: true`, `agent_tracing: "d1"` y el conteo
  de `agent_runs`.

## Grabaciones de tareas sin R2 — 2026-12-27
- Mo crea la tarea en Gestión de Alumnos → «Enviar tarea grupal» con
  Entrega = «Grabación de audio · 1 minuto» (`tasks.task_type='audio'`,
  categoría Grammar/Vocab/etc. y sesión opcionales).
- El alumno activo graba en Mis tareas (máx. 60 s, 24 kbps, 512 KB,
  5 grabaciones/día, 30 activas y 8 MB por alumno). El audio comprimido
  se guarda en trozos base64 en la tabla privada D1
  `submission_audio_chunks`; `task_submissions` guarda alumno, tarea,
  sesión, duración, tamaño, vencimiento, nota y comentarios. No hay URL
  pública ni tarjeta: R2 no se activa.
- Endpoints: `GET /api/my-tasks`,
  `POST /api/my-tasks/:id/audio-submission`,
  `GET /api/submissions/:id/audio` (solo alumno dueño o profesor, con
  token Firebase), `DELETE /api/my-submissions/:id`.
- La grabación aparece en Mis tareas y Mi perfil del alumno, en el
  Perfil completo de Gestión de Alumnos y en Tareas, donde Mo la escucha,
  comenta y pone nota.
- Borrado: cron diario `17 3 * * *` UTC + limpieza al abrir endpoints;
  a los 40 días se borran los trozos de audio y quedan nota/comentarios.
  Al eliminar la entrega se borra también el audio al momento.
- R2 queda como etapa posterior si el volumen crece; el límite total
  interno actual es 500 MB de audios activos para proteger el plan gratis.


## Workers KV — caché público (2026-12-27)
- Binding `kv_namespaces` → `PUBLIC_CACHE`, **sin id**: Cloudflare
  aprovisiona el namespace automáticamente al desplegar desde GitHub
  (automatic provisioning). Mo no tiene que pulsar **Create a KV
  namespace** ni pegar ninguna clave; el id no vuelve al repo, se ve en
  el panel si hace falta.
- Qué guarda, solo datos públicos: catálogo seguro de sesiones B1.1,
  expresiones y recursos (`GET /api/public/catalog`, clave con hash del
  catálogo, TTL 24 h), estructura pública de niveles (`GET /api/levels`,
  TTL 24 h) y número WhatsApp Business público
  (`GET /api/settings/contact`, TTL 1 h; al guardarlo el profesor se
  actualiza KV en el mismo momento).
- Qué **nunca** guarda: datos de alumnos, secretos, enlaces Zoom,
  plantillas WhatsApp, respuestas ocultas ni consultas de búsqueda.
  D1 sigue siendo la fuente de verdad; KV es solo caché.
- Respaldo: memoria del Worker (60 s) y después D1/código. Cada respuesta
  declara su origen (`cache: "kv" | "memoria" | "d1"`) y `/api/health`
  muestra `workers_kv` y `public_cache` con aviso si KV aún no responde.
  Si tras el despliegue `workers_kv` saliera `false`, el paso de Mo sería:
  Cloudflare → **Workers KV** → **Create a KV namespace** → nombre
  `spanish-with-mo-site-PUBLIC_CACHE` y avisar; mientras tanto el sitio
  funciona igual con memoria + D1.

## Analytics Engine y métricas de cuota

- Binding `ANALYTICS`, dataset `spanish_with_mo_events`. El dataset se
  crea solo en la primera escritura al desplegar; Mo no tiene que pulsar
  **Create Dataset** ni pegar claves. Plan gratuito: 100 000 puntos/día,
  retención de 3 meses en Analytics Engine.
- Eventos agregados sin datos personales: `pageview` (ruta pública desde
  `assets/visitas.js`, sin visitante_id), `search`, `ai` y `ai_cache` por
  herramienta, `ai_quota`/`search_quota` al llegar al límite, `audio`
  (nº y bytes), `notification` por tipo y `error` por ruta API. Nunca
  nombres, correos ni textos de alumnos.
- D1 guarda el agregado diario en `analytics_daily` (fuente del panel);
  `GET /api/analytics/summary` es solo profesor y devuelve hoy/mes,
  cupos (AI Search 900/mes, Analytics Engine 100k/día estimado,
  audios 500 MB) y aviso al 80%. `/api/health` muestra
  `analytics_engine` y `analytics_dataset`.
- Si tras el despliegue `analytics_engine` saliera `false`, el paso de
  Mo sería: Cloudflare → **Analytics Engine** → **Create Dataset** →
  nombre `spanish_with_mo_events` y avisar; mientras tanto las métricas
  del panel siguen saliendo de D1.

## Images Transformations (sin dominio)

- Activado a nivel Worker en `wrangler.jsonc` (`images.url_transformations`)
  para servir `/cdn-cgi/image/...` desde `workers.dev`; no hace falta zona ni
  dominio propio para esta interfaz. Plan gratuito: 5.000 transformaciones
  únicas/mes.
- Origen externo permitido: solo `i.ytimg.com` (miniaturas de Vídeos, con
  `srcset` 320/480, `format=auto`, `quality=75`, lazy y dimensiones).
- Las fotos de sesiones ya viajan WebP incrustadas con su crédito visible;
  no pasan por Transformations. Inicio y Sesión 6 llevan dimensiones,
  `decoding="async"` y lazy salvo el logo.
- Si Mo compra dominio: conectar el dominio al Worker y, si quiere, activar
  también Transformations en la zona; las URLs actuales seguirán valiendo.
