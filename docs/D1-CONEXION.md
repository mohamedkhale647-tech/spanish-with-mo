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
