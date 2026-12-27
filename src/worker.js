// Spanish with Mo · API mínima D1 (spanish-dp).
// Solo intercepta /api/*; el resto lo sirven los assets estáticos.
// Firebase sigue siendo el login: los datos exigen token Firebase válido
// y, para listas completas, email de profesor (var TEACHER_EMAILS).
const PROJECT = "spanish-with-mo";
const JWKS_URL =
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
let jwksCache = null;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}
const b64url = (s) => {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
};

async function verifyFirebaseToken(request) {
  const auth = request.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  let header, payload;
  try {
    header = JSON.parse(new TextDecoder().decode(b64url(parts[0])));
    payload = JSON.parse(new TextDecoder().decode(b64url(parts[1])));
  } catch { return null; }
  const now = Math.floor(Date.now() / 1000);
  if (header.alg !== "RS256" || !header.kid) return null;
  if (payload.aud !== PROJECT) return null;
  if (payload.iss !== `https://securetoken.google.com/${PROJECT}`) return null;
  if (!payload.exp || payload.exp <= now || !payload.sub) return null;
  if (!jwksCache || jwksCache.exp < now) {
    const r = await fetch(JWKS_URL);
    if (!r.ok) return null;
    jwksCache = { keys: (await r.json()).keys || [], exp: now + 3600 };
  }
  const jwk = jwksCache.keys.find((k) => k.kid === header.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey(
    "jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const ok = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5", key, b64url(parts[2]),
    new TextEncoder().encode(parts[0] + "." + parts[1]));
  return ok ? payload : null;
}

const isTeacher = (env, payload) =>
  (env.TEACHER_EMAILS || "").split(",").map((e) => e.trim().toLowerCase())
    .includes((payload.email || "").toLowerCase());


// Reserva de plaza: columnas de perfil en students, creadas solas si faltan
// (sin paso manual en Cloudflare). Si D1 no permite DDL, devuelve false y
// el endpoint avisa con el SQL exacto para la consola D1.
async function ensureReservaSchema(env) {
  let ok = true;
  for (const col of ["phone TEXT", "age INTEGER", "program TEXT",
    "spanish_level TEXT", "assessment_level TEXT", "assessment_score INTEGER",
    "assessment_total INTEGER", "assessment_detail TEXT",
    "request_source TEXT", "requested_at TEXT"]) {
    try { await env.DB.prepare("ALTER TABLE students ADD COLUMN " + col).run(); }
    catch (e) { if (!/duplicate column/i.test(String(e && e.message || e))) ok = false; }
  }
  return ok;
}

async function api(request, env, url) {
  if (!env.DB) return json({ ok: false, error: "D1 no conectada (falta binding DB)" }, 503);
  if (url.pathname === "/api/health") {
    const tables = ["groups", "students", "class_sessions", "attendance",
      "tasks", "task_submissions", "progress_evaluations"];
    const counts = {};
    for (const t of tables) {
      const row = await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${t}`).first();
      counts[t] = row ? row.n : 0;
    }
    return json({ ok: true, db: "spanish-dp", counts });
  }
  if (url.pathname === "/api/levels") {
    // Estructura de todo el sitio: 12 subniveles A1.1–B2.3, sin C1/C2.
    // Solo B1.1 está activo; el resto sigue Próximamente hasta construirlo
    // uno a uno con recursos y medición contra la Sesión 6. Marketing hasta B1.
    const subs = ["A1.1","A1.2","A1.3","A2.1","A2.2","A2.3",
      "B1.1","B1.2","B1.3","B2.1","B2.2","B2.3"];
    return json({ ok: true, marketing_hasta: "B1", subniveles: subs.map((s) => ({
      subnivel: s, nivel: s.slice(0, 2),
      estado: s === "B1.1" ? "activo" : "proximamente",
    })) });
  }
  if (url.pathname === "/api/access-request" && request.method === "POST") {
    // Solicitud de acceso del alumno: nombre, correo, teléfono, nivel.
    // Se guarda en D1 con estado pending; Mohamed aprueba desde el panel.
    const b = await request.json().catch(() => ({}));
    const full_name = String(b.full_name || b.name || "").trim().slice(0, 120);
    const email = String(b.email || "").trim().toLowerCase().slice(0, 160);
    const phone = String(b.phone || b.telefono || "").replace(/[^0-9+]/g, "").slice(0, 20);
    const level = String(b.level || "B1.1").trim().toUpperCase().slice(0, 10);
    const LEVELS = ["A1.1","A1.2","A1.3","A2.1","A2.2","A2.3","B1.1","B1.2","B1.3","B2.1","B2.2","B2.3"];
    if (!full_name) return json({ ok: false, error: "Falta tu nombre" }, 400);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return json({ ok: false, error: "Correo no válido" }, 400);
    if (phone.replace(/\D/g, "").length < 8)
      return json({ ok: false, error: "Teléfono no válido (mínimo 8 números)" }, 400);
    if (!LEVELS.includes(level))
      return json({ ok: false, error: "Nivel no válido (A1.1–B2.3)" }, 400);
    const cols = await env.DB.prepare("PRAGMA table_info(students)").all();
    const hasPhone = (cols.results || []).some((c) => c.name === "phone");
    const prev = await env.DB.prepare(
      "SELECT id,status FROM students WHERE lower(email)=lower(?)").bind(email).first();
    if (prev) return json({ ok: true, already: true, status: prev.status,
      message: "Ya hay una solicitud con este correo (" + prev.status + ")." });
    if (hasPhone) {
      await env.DB.prepare(
        "INSERT INTO students(full_name,email,phone,level,status) VALUES(?,?,?,?,'pending')")
        .bind(full_name, email, phone, level).run();
    } else {
      // TODO: falta columna phone en D1; Mohamed ejecuta el ALTER TABLE dado.
      await env.DB.prepare(
        "INSERT INTO students(full_name,email,level,status) VALUES(?,?,?,'pending')")
        .bind(full_name, email, level).run();
    }
    return json({ ok: true, status: "pending", phone_saved: hasPhone,
      message: "Solicitud guardada. Mo revisa tu acceso y te activa el grupo." }, 201);
  }

  if (url.pathname === "/api/reserva" && request.method === "POST") {
    // Reserva tu plaza (público): nombre, correo, WhatsApp, edad, programa,
    // español actual y evaluación rápida opcional. Queda pending en D1;
    // Mohamed aprueba y elige grupo en Alumnos. Anti-spam: honeypot +
    // máximo 3 envíos por correo en 24 h (mismo correo actualiza su perfil).
    const b = await request.json().catch(() => ({}));
    if (String(b.website || "").trim())
      return json({ ok: true, status: "pending", message: "Solicitud recibida." });
    const full_name = String(b.full_name || b.nombre || "").trim().slice(0, 120);
    const email = String(b.email || b.correo || "").trim().toLowerCase().slice(0, 160);
    const phone = String(b.whatsapp || b.phone || "").replace(/[^0-9+]/g, "").slice(0, 20);
    const age = b.age === undefined || b.age === "" || b.age === null ? null : Number(b.age);
    const PROGRAMS = { "A1 Principiante": "A1.1", "A2 Básico": "A2.1",
      "B1 Intermedio": "B1.1", "Conversación": "B1.1" };
    const program = String(b.program || b.programa || "").trim().slice(0, 40);
    const SPANISH = ["Empiezo desde cero", "Sé algunas frases", "Puedo conversar", "No estoy seguro"];
    const spanish_level = String(b.spanish_level || b.nivel || "").trim().slice(0, 40);
    const a = (b.assessment && typeof b.assessment === "object") ? b.assessment : {};
    const aLevel = ["A1", "A2", "B1"].includes(a.level) ? a.level : null;
    const aScore = aLevel && isFinite(Number(a.score)) ? Math.max(0, Math.min(24, Number(a.score))) : null;
    const aTotal = aLevel && isFinite(Number(a.total)) ? Math.max(1, Math.min(24, Number(a.total))) : null;
    const aDetail = aLevel ? String(a.detail || "").slice(0, 300) : null;
    if (!full_name) return json({ ok: false, error: "Falta tu nombre" }, 400);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return json({ ok: false, error: "Correo no válido" }, 400);
    if (phone.replace(/\D/g, "").length < 8)
      return json({ ok: false, error: "WhatsApp no válido (mínimo 8 números)" }, 400);
    if (age !== null && (!Number.isInteger(age) || age < 10 || age > 99))
      return json({ ok: false, error: "Edad no válida (10–99)" }, 400);
    if (!PROGRAMS[program]) return json({ ok: false, error: "Elige un programa" }, 400);
    if (!SPANISH.includes(spanish_level))
      return json({ ok: false, error: "Elige tu español ahora" }, 400);
    const schema = await ensureReservaSchema(env);
    if (!schema) return json({ ok: false, error: "503: faltan columnas en D1; " +
      "en Cloudflare → D1 → spanish-dp → Console ejecuta: " +
      "ALTER TABLE students ADD COLUMN age INTEGER; (y program, spanish_level, " +
      "assessment_level, assessment_score, assessment_total, assessment_detail, " +
      "request_source, requested_at, phone)" }, 503);
    const prev = await env.DB.prepare(
      "SELECT id,status,requested_at FROM students WHERE lower(email)=lower(?)")
      .bind(email).first();
    const vals = [full_name, phone, age, program, spanish_level,
      aLevel, aScore, aTotal, aDetail];
    if (prev) {
      const recent = prev.requested_at &&
        (Date.now() - Date.parse(prev.requested_at)) < 60 * 1000;
      if (recent && prev.status === "pending")
        return json({ ok: false, error: "429: espera un minuto y vuelve a enviar" }, 429);
      await env.DB.prepare(
        "UPDATE students SET full_name=?,phone=?,age=?,program=?,spanish_level=?," +
        "assessment_level=COALESCE(?,assessment_level)," +
        "assessment_score=COALESCE(?,assessment_score)," +
        "assessment_total=COALESCE(?,assessment_total)," +
        "assessment_detail=COALESCE(?,assessment_detail)," +
        "request_source='reserva',requested_at=CURRENT_TIMESTAMP," +
        "updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(...vals, prev.id).run();
      return json({ ok: true, already: true, status: prev.status,
        message: prev.status === "active"
          ? "Ya tienes acceso activo con este correo."
          : "Tu solicitud ya estaba registrada y quedó actualizada. Mo la revisa y te activa el grupo." });
    }
    await env.DB.prepare(
      "INSERT INTO students(full_name,email,phone,age,program,spanish_level," +
      "assessment_level,assessment_score,assessment_total,assessment_detail," +
      "level,title,status,request_source,requested_at) " +
      "VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,'pending','reserva',CURRENT_TIMESTAMP)")
      .bind(full_name, email, ...vals.slice(1), PROGRAMS[program], program).run();
    return json({ ok: true, status: "pending",
      message: "Solicitud enviada. Mo revisa tu perfil y te activa el acceso a tu grupo." }, 201);
  }
  const payload = await verifyFirebaseToken(request);
  if (!payload) return json({ ok: false, error: "401: falta token Firebase válido" }, 401);
  if (url.pathname === "/api/me") {
    const row = await env.DB.prepare(
      "SELECT s.id,s.full_name,s.email,s.level,s.title,s.status,g.name AS grupo " +
      "FROM students s LEFT JOIN groups g ON g.id=s.group_id WHERE lower(s.email)=lower(?)")
      .bind(payload.email || "").first();
    return json({ ok: true, student: row || null });
  }
  if (url.pathname === "/api/settings/zoom") {
    // Enlaces fijos de Zoom (Parte 1 y 2) en D1 tabla settings clave/valor.
    // Lectura: cualquier alumno/profesor con token Firebase válido.
    // Escritura: solo profesor. Los enlaces nunca van en el repo.
    const validZoom = (v) => {
      if (!v) return true;
      try { const u = new URL(v); return u.protocol === "https:" &&
        (u.hostname === "zoom.us" || u.hostname.endsWith(".zoom.us")); }
      catch { return false; }
    };
    try {
      if (request.method === "GET") {
        const { results } = await env.DB.prepare(
          "SELECT key,value FROM settings WHERE key IN ('zoom_url1','zoom_url2')").all();
        const out = { zoom_url1: "", zoom_url2: "" };
        for (const r of results) out[r.key] = r.value || "";
        return json({ ok: true, fuente: "D1", ...out });
      }
      if (request.method === "PUT" || request.method === "POST") {
        if (!isTeacher(env, payload))
          return json({ ok: false, error: "403: solo profesor (TEACHER_EMAILS)" }, 403);
        const body = await request.json().catch(() => ({}));
        const z1 = String(body.zoom_url1 || "").trim();
        const z2 = String(body.zoom_url2 || "").trim();
        if (!validZoom(z1) || !validZoom(z2))
          return json({ ok: false, error: "Enlace Zoom no válido (debe ser https://…zoom.us/…)" }, 400);
        const stmt = env.DB.prepare(
          "INSERT INTO settings(key,value,updated_at) VALUES(?,?,CURRENT_TIMESTAMP) " +
          "ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=CURRENT_TIMESTAMP");
        await env.DB.batch([stmt.bind("zoom_url1", z1), stmt.bind("zoom_url2", z2)]);
        return json({ ok: true, fuente: "D1", zoom_url1: z1, zoom_url2: z2 });
      }
      return json({ ok: false, error: "405: método no permitido" }, 405);
    } catch (e) {
      const msg = String(e && e.message || e);
      if (/no such table/i.test(msg))
        return json({ ok: false, error: "settings_no_creada: falta crear la tabla settings en D1" }, 503);
      throw e;
    }
  }
  if (!isTeacher(env, payload))
    return json({ ok: false, error: "403: solo profesor (TEACHER_EMAILS)" }, 403);

  // ---- CRUD panel del profesor. D1 es la fuente de verdad; Firebase, login.
  // TODO migración Firebase→D1: alumnos/sesiones/tareas viejos de Firebase
  // (students, ent_ClassSlot, ent_Submission, ent_Attendance, ent_Mistake)
  // aún no están migrados; el panel fusiona lectura y escribe en D1.
  const path = url.pathname, method = request.method;
  const body = async () => request.json().catch(() => ({}));
  const str = (v, max = 300) => String(v ?? "").trim().slice(0, max);
  const posInt = (v) => { const n = Number(v); return Number.isInteger(n) && n > 0 ? n : null; };
  const bad = (error) => json({ ok: false, error }, 400);
  const notFound = (what) => json({ ok: false, error: "404: " + what + " no existe" }, 404);
  const oneOf = (v, list, def) => list.includes(v) ? v : (v ? null : def);
  const LEVELS = ["A1","A2","B1","B2","A1.1","A1.2","A1.3","A2.1","A2.2","A2.3","B1.1","B1.2","B1.3","B2.1","B2.2","B2.3"];
  async function resolveGroup(b) {
    const id = posInt(b.group_id);
    if (id) {
      const g = await env.DB.prepare("SELECT id,name,level FROM groups WHERE id=?").bind(id).first();
      return g ? { id: g.id } : { error: "El grupo no existe en D1" };
    }
    const name = str(b.group || b.grupo, 80);
    if (!name) return { id: null };
    const g = await env.DB.prepare("SELECT id FROM groups WHERE name=?").bind(name).first();
    return g ? { id: g.id } : { error: "El grupo «" + name + "» no existe en D1; créalo con + Grupo" };
  }
  async function exists(table, id) {
    return !!(await env.DB.prepare(`SELECT id FROM ${table} WHERE id=?`).bind(id).first());
  }
  try {
    // Grupos
    if (path === "/api/groups" && method === "GET") {
      const { results } = await env.DB.prepare(
        "SELECT g.id,g.name,g.level,g.created_at,COUNT(s.id) AS alumnos " +
        "FROM groups g LEFT JOIN students s ON s.group_id=g.id " +
        "GROUP BY g.id ORDER BY g.name").all();
      return json({ ok: true, items: results });
    }
    if (path === "/api/groups" && method === "POST") {
      const b = await body(), name = str(b.name || b.nombre, 80), level = str(b.level || b.nivel, 10).toUpperCase();
      if (!name) return bad("Falta el nombre del grupo");
      if (!LEVELS.includes(level)) return bad("Nivel no válido (A1.1–B2.3, sin C1/C2)");
      const r = await env.DB.prepare("INSERT INTO groups(name,level) VALUES(?,?)").bind(name, level).run();
      const item = await env.DB.prepare("SELECT id,name,level,created_at FROM groups WHERE id=?")
        .bind(r.meta.last_row_id).first();
      return json({ ok: true, item }, 201);
    }
    // Estudiantes: buscar / crear / editar
    if (path === "/api/students" && method === "GET") {
      const q = str(url.searchParams.get("q"), 120).replace(/[%_\\]/g, "\\$&");
      const binds = [], where = ["1=1"];
      if (q) {
        where.push("(s.full_name LIKE ? ESCAPE '\\' OR s.email LIKE ? ESCAPE '\\' OR g.name LIKE ? ESCAPE '\\' OR s.level LIKE ? ESCAPE '\\')");
        binds.push("%" + q + "%", "%" + q + "%", "%" + q + "%", "%" + q + "%");
      }
      for (const [param, col] of [["level", "s.level"], ["group", "g.name"], ["status", "s.status"]]) {
        const v = url.searchParams.get(param);
        if (v) { where.push(col + "=?"); binds.push(v); }
      }
      const stuCols = (await env.DB.prepare("PRAGMA table_info(students)").all()).results.map(c=>c.name);
      const extraCols = ["phone","age","program","spanish_level","assessment_level",
        "assessment_score","assessment_total","assessment_detail","request_source","requested_at"]
        .filter(c=>stuCols.includes(c)).map(c=>",s."+c).join("");
      const { results } = await env.DB.prepare(
        "SELECT s.id,s.full_name,s.email,s.level,s.group_id,s.title,s.status,s.registered_at,g.name AS grupo" +
        extraCols+" " +
        "FROM students s LEFT JOIN groups g ON g.id=s.group_id WHERE " + where.join(" AND ") +
        " ORDER BY s.id DESC LIMIT 200").bind(...binds).all();
      return json({ ok: true, items: results });
    }
    if (path === "/api/students" && method === "POST") {
      const b = await body();
      const full_name = str(b.full_name || b.name || b.nombre, 120);
      const email = str(b.email || b.correo, 160).toLowerCase();
      const level = str(b.level || b.nivel, 10).toUpperCase();
      const status = oneOf(str(b.status, 20), ["pending","active","suspended","finished"], "pending");
      if (!full_name) return bad("Falta el nombre del estudiante");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return bad("Correo no válido");
      if (!LEVELS.includes(level)) return bad("Nivel no válido (A1.1–B2.3, sin C1/C2)");
      if (!status) return bad("Estado no válido");
      const g = await resolveGroup(b); if (g.error) return bad(g.error);
      const r = await env.DB.prepare(
        "INSERT INTO students(full_name,email,level,group_id,title,status) VALUES(?,?,?,?,?,?)")
        .bind(full_name, email, level, g.id, str(b.title || b.titulo, 80) || null, status).run();
      const item = await env.DB.prepare(
        "SELECT s.id,s.full_name,s.email,s.level,s.group_id,s.title,s.status,g.name AS grupo " +
        "FROM students s LEFT JOIN groups g ON g.id=s.group_id WHERE s.id=?").bind(r.meta.last_row_id).first();
      return json({ ok: true, item }, 201);
    }
    const stuPatch = path.match(/^\/api\/students\/(\d+)$/);
    if (stuPatch && method === "PATCH") {
      const id = Number(stuPatch[1]), b = await body();
      const cur = await env.DB.prepare("SELECT * FROM students WHERE id=?").bind(id).first();
      if (!cur) return notFound("El estudiante");
      const full_name = b.full_name ?? b.name ?? b.nombre;
      const email = b.email ?? b.correo;
      const level = b.level ?? b.nivel;
      const next = {
        full_name: full_name === undefined ? cur.full_name : str(full_name, 120),
        email: email === undefined ? cur.email : str(email, 160).toLowerCase(),
        level: level === undefined ? cur.level : str(level, 10).toUpperCase(),
        title: (b.title ?? b.titulo) === undefined ? cur.title : (str(b.title ?? b.titulo, 80) || null),
        status: b.status === undefined ? cur.status : oneOf(str(b.status, 20), ["pending","active","suspended","finished"], null),
        group_id: cur.group_id,
      };
      if (!next.full_name) return bad("Falta el nombre del estudiante");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email)) return bad("Correo no válido");
      if (!LEVELS.includes(next.level)) return bad("Nivel no válido (A1.1–B2.3, sin C1/C2)");
      if (!next.status) return bad("Estado no válido");
      if (b.group_id !== undefined || b.group !== undefined || b.grupo !== undefined) {
        const g = await resolveGroup(b); if (g.error) return bad(g.error);
        next.group_id = g.id;
      }
      await env.DB.prepare(
        "UPDATE students SET full_name=?,email=?,level=?,group_id=?,title=?,status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?")
        .bind(next.full_name, next.email, next.level, next.group_id, next.title, next.status, id).run();
      const item = await env.DB.prepare(
        "SELECT s.id,s.full_name,s.email,s.level,s.group_id,s.title,s.status,g.name AS grupo " +
        "FROM students s LEFT JOIN groups g ON g.id=s.group_id WHERE s.id=?").bind(id).first();
      return json({ ok: true, item });
    }
    // Sesiones: programar / iniciar (devuelve Zoom fijo según parte)
    if (path === "/api/sessions" && method === "GET") {
      const binds = [], where = ["1=1"];
      for (const [param, col] of [["group", "g.name"], ["status", "cs.status"]]) {
        const v = url.searchParams.get(param);
        if (v) { where.push(col + "=?"); binds.push(v); }
      }
      const { results } = await env.DB.prepare(
        "SELECT cs.id,cs.group_id,cs.starts_at,cs.ends_at,cs.topic,cs.zoom_url,cs.status,g.name AS grupo " +
        "FROM class_sessions cs LEFT JOIN groups g ON g.id=cs.group_id WHERE " + where.join(" AND ") +
        " ORDER BY cs.starts_at DESC LIMIT 200").bind(...binds).all();
      return json({ ok: true, items: results });
    }
    if (path === "/api/sessions" && method === "POST") {
      const b = await body();
      const topic = str(b.topic || b.title || b.tema, 200);
      const starts_at = str(b.starts_at || b.date || b.fecha, 40);
      const status = oneOf(str(b.status, 20), ["scheduled","live","done","cancelled","postponed"], "scheduled");
      if (!topic) return bad("Falta el tema de la clase");
      if (!starts_at || isNaN(Date.parse(starts_at))) return bad("Fecha y hora no válidas");
      if (!status) return bad("Estado no válido");
      const g = await resolveGroup(b); if (g.error) return bad(g.error);
      const r = await env.DB.prepare(
        "INSERT INTO class_sessions(group_id,starts_at,ends_at,topic,zoom_url,status) VALUES(?,?,?,?,?,?)")
        .bind(g.id, starts_at, str(b.ends_at, 40) || null, topic, str(b.zoom_url, 500) || null, status).run();
      const item = await env.DB.prepare(
        "SELECT cs.id,cs.group_id,cs.starts_at,cs.ends_at,cs.topic,cs.zoom_url,cs.status,g.name AS grupo " +
        "FROM class_sessions cs LEFT JOIN groups g ON g.id=cs.group_id WHERE cs.id=?").bind(r.meta.last_row_id).first();
      return json({ ok: true, item }, 201);
    }
    const startMatch = path.match(/^\/api\/sessions\/(\d+)\/start$/);
    if (startMatch && method === "PATCH") {
      const id = Number(startMatch[1]), b = await body();
      const part = Number(b.part || b.parte || 1) === 2 ? 2 : 1;
      const ses = await env.DB.prepare("SELECT * FROM class_sessions WHERE id=?").bind(id).first();
      if (!ses) return notFound("La sesión");
      if (ses.status === "cancelled") return json({ ok: false, error: "409: la sesión está cancelada" }, 409);
      let zoom = "";
      try {
        const row = await env.DB.prepare("SELECT value FROM settings WHERE key=?")
          .bind("zoom_url" + part).first();
        zoom = row && row.value ? row.value : "";
      } catch (e) { if (!/no such table/i.test(String(e && e.message || e))) throw e; }
      zoom = zoom || ses.zoom_url || "";
      if (!zoom) return json({ ok: false, error: "409: no hay enlace Zoom fijo guardado (Acceso y Zoom)" }, 409);
      await env.DB.prepare("UPDATE class_sessions SET status='live',zoom_url=? WHERE id=?").bind(zoom, id).run();
      const item = await env.DB.prepare(
        "SELECT cs.id,cs.group_id,cs.starts_at,cs.topic,cs.zoom_url,cs.status,g.name AS grupo " +
        "FROM class_sessions cs LEFT JOIN groups g ON g.id=cs.group_id WHERE cs.id=?").bind(id).first();
      return json({ ok: true, item, zoom_url: zoom, part });
    }
    // Tareas: publicar / ver entregas
    if (path === "/api/tasks" && method === "GET") {
      const binds = [], where = ["1=1"];
      for (const [param, col] of [["group", "g.name"], ["status", "t.status"]]) {
        const v = url.searchParams.get(param);
        if (v) { where.push(col + "=?"); binds.push(v); }
      }
      const { results } = await env.DB.prepare(
        "SELECT t.id,t.group_id,t.session_id,t.title,t.description,t.due_at,t.status,t.published_at,g.name AS grupo " +
        "FROM tasks t LEFT JOIN groups g ON g.id=t.group_id WHERE " + where.join(" AND ") +
        " ORDER BY t.id DESC LIMIT 200").bind(...binds).all();
      return json({ ok: true, items: results });
    }
    if (path === "/api/tasks" && method === "POST") {
      const b = await body();
      const title = str(b.title || b.titulo, 200);
      const status = oneOf(str(b.status, 20), ["draft","published","closed"], "published");
      const session_id = b.session_id ? posInt(b.session_id) : null;
      if (!title) return bad("Falta el título de la tarea");
      if (!status) return bad("Estado no válido");
      if (b.session_id && !session_id) return bad("Sesión no válida");
      if (session_id && !(await exists("class_sessions", session_id))) return bad("La sesión no existe en D1");
      const g = await resolveGroup(b); if (g.error) return bad(g.error);
      const r = await env.DB.prepare(
        "INSERT INTO tasks(group_id,session_id,title,description,due_at,status,published_at) " +
        "VALUES(?,?,?,?,?,?,CASE WHEN ?='published' THEN CURRENT_TIMESTAMP END)")
        .bind(g.id, session_id, title, str(b.description || b.instructions || b.descripcion, 2000) || null,
          str(b.due_at || b.due, 40) || null, status, status).run();
      const item = await env.DB.prepare(
        "SELECT t.id,t.group_id,t.session_id,t.title,t.description,t.due_at,t.status,t.published_at,g.name AS grupo " +
        "FROM tasks t LEFT JOIN groups g ON g.id=t.group_id WHERE t.id=?").bind(r.meta.last_row_id).first();
      return json({ ok: true, item }, 201);
    }
    const subsMatch = path.match(/^\/api\/tasks\/(\d+)\/submissions$/);
    if (subsMatch && method === "GET") {
      const id = Number(subsMatch[1]);
      if (!(await exists("tasks", id))) return notFound("La tarea");
      const { results } = await env.DB.prepare(
        "SELECT ts.id,ts.task_id,ts.student_id,ts.answer_text,ts.file_url,ts.audio_url,ts.status," +
        "ts.score,ts.feedback,ts.submitted_at,ts.reviewed_at,s.full_name,s.email " +
        "FROM task_submissions ts JOIN students s ON s.id=ts.student_id WHERE ts.task_id=? " +
        "ORDER BY ts.submitted_at DESC LIMIT 200").bind(id).all();
      return json({ ok: true, items: results });
    }
    // Asistencia y evaluación oral
    if (path === "/api/attendance" && method === "GET") {
      const { results } = await env.DB.prepare(
        "SELECT a.id,a.session_id,a.student_id,a.status,a.notes,a.created_at," +
        "s.full_name,cs.topic FROM attendance a JOIN students s ON s.id=a.student_id " +
        "LEFT JOIN class_sessions cs ON cs.id=a.session_id " +
        "ORDER BY a.created_at DESC LIMIT 500").all();
      return json({ ok: true, items: results });
    }
    if (path === "/api/evaluations" && method === "GET") {
      const { results } = await env.DB.prepare(
        "SELECT pe.id,pe.student_id,pe.session_id,pe.type,pe.score,pe.max_score,pe.notes," +
        "pe.evaluated_at,s.full_name FROM progress_evaluations pe " +
        "JOIN students s ON s.id=pe.student_id ORDER BY pe.evaluated_at DESC LIMIT 500").all();
      return json({ ok: true, items: results });
    }
    // Entregas en D1: lectura completa, importación idempotente desde
    // Firebase (sin borrar el original), corrección y borrado del profesor.
    // Columnas extra y tabla de tumbas se crean solas si faltan; si D1 no
    // permite DDL, se sigue con las columnas base y se avisa en la respuesta.
    async function ensureSubmissionSchema() {
      let extra = true;
      for (const col of ["source_id TEXT", "task_title TEXT", "session TEXT",
        "type TEXT", "auto_feedback TEXT", "teacher_audio TEXT"]) {
        try { await env.DB.prepare(
          "ALTER TABLE task_submissions ADD COLUMN " + col).run(); }
        catch (e) { if (!/duplicate column/i.test(String(e && e.message || e))) extra = false; }
      }
      try {
        await env.DB.prepare("CREATE TABLE IF NOT EXISTS submission_tombstones(" +
          "source_id TEXT PRIMARY KEY, deleted_at TEXT DEFAULT CURRENT_TIMESTAMP)").run();
        await env.DB.prepare("CREATE UNIQUE INDEX IF NOT EXISTS idx_submissions_source " +
          "ON task_submissions(source_id)").run();
      } catch (e) { extra = false; }
      return extra;
    }
    if (path === "/api/submissions" && method === "GET") {
      const extra = await ensureSubmissionSchema();
      const cols = extra
        ? "ts.source_id,ts.task_title,ts.session,ts.type,ts.auto_feedback,ts.teacher_audio,"
        : "NULL AS source_id,NULL AS task_title,NULL AS session,NULL AS type," +
          "NULL AS auto_feedback,NULL AS teacher_audio,";
      const { results } = await env.DB.prepare(
        "SELECT ts.id,ts.task_id,ts.student_id,ts.answer_text,ts.file_url,ts.audio_url," +
        "ts.status,ts.score,ts.feedback,ts.submitted_at,ts.reviewed_at," + cols +
        "s.full_name,s.email,s.level,g.name AS grupo,t.title AS tarea " +
        "FROM task_submissions ts JOIN students s ON s.id=ts.student_id " +
        "LEFT JOIN groups g ON g.id=s.group_id LEFT JOIN tasks t ON t.id=ts.task_id " +
        "ORDER BY ts.submitted_at DESC LIMIT 500").all();
      return json({ ok: true, fuente: "D1", schema_extra: extra, items: results });
    }
    if (path === "/api/submissions/import" && method === "POST") {
      const extra = await ensureSubmissionSchema();
      const b = await body();
      const items = Array.isArray(b.items) ? b.items.slice(0, 200) : null;
      if (!items) return bad("Falta la lista de entregas (items)");
      let imported = 0, updated = 0, skipped = 0;
      for (const it of items) {
        const source_id = str(it.source_id || it.id, 120);
        const email = str(it.student_email || it.email, 160).toLowerCase();
        if (!source_id || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { skipped++; continue; }
        if (extra) {
          const tomb = await env.DB.prepare(
            "SELECT source_id FROM submission_tombstones WHERE source_id=?").bind(source_id).first();
          if (tomb) { skipped++; continue; }
        }
        // Alumno: buscar por correo; si no existe, crear pendiente (no se
        // inventan datos: nombre/nivel vienen de la entrega o quedan vacíos).
        let stu = await env.DB.prepare("SELECT id FROM students WHERE lower(email)=lower(?)")
          .bind(email).first();
        if (!stu) {
          const lvl = LEVELS.includes(str(it.level, 10).toUpperCase())
            ? str(it.level, 10).toUpperCase() : "B1.1";
          const r = await env.DB.prepare(
            "INSERT INTO students(full_name,email,level,status) VALUES(?,?,?,'pending')")
            .bind(str(it.student_name, 120) || email.split("@")[0], email, lvl).run();
          stu = { id: r.meta.last_row_id };
        }
        // Tarea: buscar por título (+sesión); si no existe, crear publicada.
        const title = str(it.task_title || it.title, 200) || "Tarea sin título";
        const session = str(it.session, 20) || null;
        const taskKey = session ? title + " · Sesión " + session : title;
        let task = await env.DB.prepare("SELECT id FROM tasks WHERE title=?").bind(taskKey).first();
        if (!task) {
          const r = await env.DB.prepare(
            "INSERT INTO tasks(title,status,published_at) VALUES(?,'published',CURRENT_TIMESTAMP)")
            .bind(taskKey).run();
          task = { id: r.meta.last_row_id };
        }
        const status = it.reviewed ? "reviewed" : "pending";
        const score = it.score === undefined || it.score === null || it.score === ""
          ? null : Number(it.score);
        const vals = [task.id, stu.id, str(it.answer_text, 8000) || null,
          str(it.audio_url, 2000) || null, status,
          isFinite(score) ? score : null, str(it.feedback, 4000) || null,
          str(it.submitted_at, 40) || null];
        let existing = null;
        if (extra) existing = await env.DB.prepare(
          "SELECT id FROM task_submissions WHERE source_id=?").bind(source_id).first();
        if (!existing) existing = await env.DB.prepare(
          "SELECT id FROM task_submissions WHERE task_id=? AND student_id=?")
          .bind(task.id, stu.id).first();
        if (existing) {
          // No pisar corrección del profesor hecha en D1 con datos viejos.
          await env.DB.prepare(
            "UPDATE task_submissions SET answer_text=COALESCE(answer_text,?), " +
            "audio_url=COALESCE(audio_url,?), submitted_at=COALESCE(submitted_at,?) WHERE id=?")
            .bind(vals[2], vals[3], vals[7], existing.id).run();
          updated++;
        } else if (extra) {
          await env.DB.prepare(
            "INSERT INTO task_submissions(task_id,student_id,answer_text,audio_url,status," +
            "score,feedback,submitted_at,source_id,task_title,session,type,auto_feedback,teacher_audio) " +
            "VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)")
            .bind(...vals, source_id, title, session, str(it.type, 20) || null,
              str(it.auto_feedback, 4000) || null, str(it.teacher_audio, 2000) || null).run();
          imported++;
        } else {
          await env.DB.prepare(
            "INSERT INTO task_submissions(task_id,student_id,answer_text,audio_url,status," +
            "score,feedback,submitted_at) VALUES(?,?,?,?,?,?,?,?)").bind(...vals).run();
          imported++;
        }
      }
      return json({ ok: true, fuente: "D1", schema_extra: extra,
        imported, updated, skipped,
        aviso: extra ? null : "Faltan columnas extra en D1; se importó con columnas base" });
    }
    const subMatch = path.match(/^\/api\/submissions\/(\d+)$/);
    if (subMatch && method === "PATCH") {
      const id = Number(subMatch[1]), b = await body();
      const cur = await env.DB.prepare("SELECT * FROM task_submissions WHERE id=?").bind(id).first();
      if (!cur) return notFound("La entrega");
      const status = b.status === undefined ? cur.status
        : oneOf(str(b.status, 20), ["pending", "reviewed"], null);
      if (!status) return bad("Estado no válido (pending/reviewed)");
      const score = b.score === undefined ? cur.score
        : (b.score === null || b.score === "" ? null : Number(b.score));
      if (score !== null && (!isFinite(score) || score < 0 || score > 10))
        return bad("Nota no válida (0–10)");
      const feedback = b.feedback === undefined ? cur.feedback
        : (str(b.feedback, 4000) || null);
      await env.DB.prepare(
        "UPDATE task_submissions SET status=?,score=?,feedback=?," +
        "reviewed_at=CASE WHEN ?='reviewed' THEN CURRENT_TIMESTAMP ELSE reviewed_at END " +
        "WHERE id=?").bind(status, score, feedback, status, id).run();
      const item = await env.DB.prepare(
        "SELECT id,task_id,student_id,status,score,feedback,reviewed_at " +
        "FROM task_submissions WHERE id=?").bind(id).first();
      return json({ ok: true, item });
    }
    if (subMatch && method === "DELETE") {
      const id = Number(subMatch[1]);
      const extra = await ensureSubmissionSchema();
      const cur = await env.DB.prepare("SELECT * FROM task_submissions WHERE id=?").bind(id).first();
      if (!cur) return notFound("La entrega");
      if (extra && cur.source_id) await env.DB.prepare(
        "INSERT OR IGNORE INTO submission_tombstones(source_id) VALUES(?)")
        .bind(cur.source_id).run();
      await env.DB.prepare("DELETE FROM task_submissions WHERE id=?").bind(id).run();
      return json({ ok: true, deleted: id, source_id: cur.source_id || null,
        tombstone: !!(extra && cur.source_id) });
    }
    if (path === "/api/attendance" && method === "POST") {
      const b = await body();
      const session_id = posInt(b.session_id), student_id = posInt(b.student_id);
      const status = oneOf(str(b.status, 20), ["present","absent","late","excused"], "present");
      if (!session_id || !student_id) return bad("Faltan sesión o estudiante");
      if (!status) return bad("Estado de asistencia no válido");
      if (!(await exists("class_sessions", session_id))) return bad("La sesión no existe en D1");
      if (!(await exists("students", student_id))) return bad("El estudiante no existe en D1");
      await env.DB.prepare(
        "INSERT INTO attendance(session_id,student_id,status,notes) VALUES(?,?,?,?) " +
        "ON CONFLICT(session_id,student_id) DO UPDATE SET status=excluded.status,notes=excluded.notes")
        .bind(session_id, student_id, status, str(b.notes || b.notas, 1000) || null).run();
      const item = await env.DB.prepare(
        "SELECT id,session_id,student_id,status,notes,created_at FROM attendance WHERE session_id=? AND student_id=?")
        .bind(session_id, student_id).first();
      return json({ ok: true, item }, 201);
    }
    if (path === "/api/evaluations" && method === "POST") {
      const b = await body();
      const student_id = posInt(b.student_id);
      const session_id = b.session_id ? posInt(b.session_id) : null;
      const type = oneOf(str(b.type || b.tipo, 20), ["oral","quiz","exam","homework","note"], "oral");
      const score = b.score === undefined || b.score === "" ? null : Number(b.score);
      const max_score = b.max_score === undefined || b.max_score === "" ? 10 : Number(b.max_score);
      if (!student_id) return bad("Falta el estudiante");
      if (!type) return bad("Tipo de evaluación no válido");
      if (score !== null && (!isFinite(score) || score < 0)) return bad("Nota no válida");
      if (!isFinite(max_score) || max_score <= 0) return bad("Nota máxima no válida");
      if (score !== null && score > max_score) return bad("La nota no puede superar la máxima");
      if (!(await exists("students", student_id))) return bad("El estudiante no existe en D1");
      if (session_id && !(await exists("class_sessions", session_id))) return bad("La sesión no existe en D1");
      const r = await env.DB.prepare(
        "INSERT INTO progress_evaluations(student_id,session_id,type,score,max_score,notes,audio_url) VALUES(?,?,?,?,?,?,?)")
        .bind(student_id, session_id, type, score, max_score,
          str(b.notes || b.notas, 2000) || null, str(b.audio_url, 500) || null).run();
      const item = await env.DB.prepare(
        "SELECT id,student_id,session_id,type,score,max_score,notes,audio_url,evaluated_at " +
        "FROM progress_evaluations WHERE id=?").bind(r.meta.last_row_id).first();
      return json({ ok: true, item }, 201);
    }
    return json({ ok: false, error: "404: ruta API no existe" }, 404);
  } catch (e) {
    const msg = String(e && e.message || e);
    if (/UNIQUE constraint failed/i.test(msg))
      return json({ ok: false, error: "409: ya existe (correo o grupo duplicado)" }, 409);
    if (/no such table/i.test(msg))
      return json({ ok: false, error: "503: falta una tabla en D1: " + msg }, 503);
    throw e;
  }

}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      try { return await api(request, env, url); }
      catch (e) { return json({ ok: false, error: String(e && e.message || e) }, 500); }
    }
    return env.ASSETS.fetch(request);
  },
};
