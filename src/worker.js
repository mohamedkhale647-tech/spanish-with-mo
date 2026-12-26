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
  const queries = {
    "/api/students":
      "SELECT s.id,s.full_name,s.email,s.level,s.title,s.status,s.registered_at,g.name AS grupo " +
      "FROM students s LEFT JOIN groups g ON g.id=s.group_id WHERE 1=1 ORDER BY s.id DESC LIMIT 200",
    "/api/sessions":
      "SELECT cs.id,cs.starts_at,cs.ends_at,cs.topic,cs.zoom_url,cs.status,g.name AS grupo " +
      "FROM class_sessions cs LEFT JOIN groups g ON g.id=cs.group_id WHERE 1=1 ORDER BY cs.starts_at DESC LIMIT 200",
    "/api/tasks":
      "SELECT t.id,t.title,t.description,t.due_at,t.status,t.published_at,g.name AS grupo " +
      "FROM tasks t LEFT JOIN groups g ON g.id=t.group_id WHERE 1=1 ORDER BY t.id DESC LIMIT 200",
  };
  let q = queries[url.pathname];
  if (!q) return json({ ok: false, error: "404: ruta API no existe" }, 404);
  // Filtros genéricos para todo el sitio/niveles: ?level=B1 &group=B1.1 &status=published
  const binds = [];
  const addFilter = (column, param) => {
    const v = url.searchParams.get(param);
    if (v) { q = q.replace(" ORDER BY", ` AND ${column}=? ORDER BY`); binds.push(v); }
  };
  if (url.pathname === "/api/students") { addFilter("s.level", "level"); addFilter("g.name", "group"); }
  if (url.pathname === "/api/sessions") { addFilter("g.name", "group"); addFilter("cs.status", "status"); }
  if (url.pathname === "/api/tasks") { addFilter("g.name", "group"); addFilter("t.status", "status"); }
  const { results } = await env.DB.prepare(q).bind(...binds).all();
  return json({ ok: true, items: results });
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
