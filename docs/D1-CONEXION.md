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
| `GET /api/students?level=B1&group=B1.1` | token + profesor | alumnos con filtros por nivel/grupo |
| `GET /api/sessions?group=B1.1&status=scheduled` | token + profesor | sesiones con filtros por grupo/estado |
| `GET /api/tasks?group=B1.1&status=published` | token + profesor | tareas con filtros por grupo/estado |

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
- Panel web leyendo de D1: siguiente paso; hoy el panel sigue en Firebase.
