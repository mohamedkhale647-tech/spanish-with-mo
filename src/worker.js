import { swmMediaResponse } from "./media-data.js";
// Spanish with Mo · API mínima D1 (spanish-dp).
// Solo intercepta /api/*; el resto lo sirven los assets estáticos.
// Firebase sigue siendo el login: los datos exigen token Firebase válido
// Roles fijos: OWNER = Spanish with Mo + cuenta 93; cuenta 647 = STUDENT.
const PROJECT = "spanish-with-mo";
const JWKS_URL =
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
let jwksCache = null;
const authModeHits = new Map(); // swm-task1-closure-20261229 D18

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
  return verifyFirebaseTokenValue(auth.startsWith("Bearer ") ? auth.slice(7) : "");
}
async function verifyFirebaseTokenValue(token) {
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
  if (payload.iat && payload.iat > now + 300) return null;
  // D81: fallo de infraestructura (JWKS/red/cripto) NO es token invalido.
  // Antes lanzaba y el cliente recibia un 500 sin codigo -> dest null y
  // la frase ambigua. Ahora: infra = throw auth_unavailable (503 con
  // codigo, reintentable); token malo = null (401 credenciales).
  const loadJwks = async () => {
    let r;
    try { r = await fetch(JWKS_URL); }
    catch (e) { throw Object.assign(new Error("jwks"), { code: "auth_unavailable" }); }
    if (!r.ok) throw Object.assign(new Error("jwks"), { code: "auth_unavailable" });
    const keys = (await r.json().catch(() => ({}))).keys || [];
    if (!keys.length) throw Object.assign(new Error("jwks"), { code: "auth_unavailable" });
    jwksCache = { keys, exp: now + 3600 };
  };
  if (!jwksCache || jwksCache.exp < now) await loadJwks();
  let jwk = jwksCache.keys.find((k) => k.kid === header.kid);
  if (!jwk) { // rotación de claves: refrescar una vez antes de rechazar
    await loadJwks();
    jwk = jwksCache.keys.find((k) => k.kid === header.kid);
  }
  if (!jwk) return null;
  let ok;
  try {
    const key = await crypto.subtle.importKey(
      "jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    ok = await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5", key, b64url(parts[2]),
      new TextEncoder().encode(parts[0] + "." + parts[1]));
  } catch (e) {
    throw Object.assign(new Error("crypto"), { code: "auth_unavailable" });
  }
  return ok ? payload : null;
}

const OWNER_EMAILS = ["mohammed.kh01093@gmail.com",
  "spanishwithmo.egy@gmail.com"];
const STUDENT_ONLY_EMAILS = ["mohamedkhale647@gmail.com"];
const normEmail = (v) => String(v || "").trim().toLowerCase()
  .replace(/@googlemail\.com$/, "@gmail.com");
const normPhone = (v) => {
  let x = String(v || "").replace(/[\s\-()]/g, "");
  if (x.startsWith("00")) x = "+" + x.slice(2);
  if (/^01[0125]\d{8}$/.test(x)) x = "+20" + x.slice(1);
  return /^\+[1-9]\d{7,14}$/.test(x) ? x : "";
};
// Identidad probada: correo verificado, Google, o teléfono con código SMS
// (Firebase phone). El teléfono nunca da owner: isOwner exige el correo.
const providerOf = (payload) => payload && payload.firebase &&
  payload.firebase.sign_in_provider;
const emailProven = (payload) => !!payload && !!normEmail(payload.email) &&
  (payload.email_verified === true || providerOf(payload) === "google.com");
const phoneProven = (payload) => providerOf(payload) === "phone" &&
  !!normPhone(payload && payload.phone_number);
const identityVerified = (payload) => emailProven(payload) || phoneProven(payload);
// Ni una variable de entorno puede convertir al STUDENT 647 en owner.
// D30: owner solo con contraseña o Google verificado (reglas 35-38);
// un enlace de correo de alumno nunca da owner aunque el correo coincida.
const isOwner = (env, payload) => identityVerified(payload) &&
  ["password", "google.com"].includes(providerOf(payload)) &&
  !STUDENT_ONLY_EMAILS.includes(normEmail(payload && payload.email)) &&
  OWNER_EMAILS.includes(normEmail(payload && payload.email));
const isTeacher = isOwner; // compatibilidad interna: teacher == owner
// RBAC dinámico (regla 36): D1 staff_roles manda para teacher/assistant.
// Owners fijos nunca bajan; 647 es student salvo asignación explícita en panel.
const STAFF_ROLES = ["owner","teacher","assistant","student"];
async function ensureStaffRoles(env){
  if (!env.DB) return;
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS staff_roles("+
    "email TEXT PRIMARY KEY, role TEXT NOT NULL, allowed_groups TEXT NOT NULL DEFAULT '[]',"+
    "active INTEGER NOT NULL DEFAULT 1, updated_at TEXT DEFAULT CURRENT_TIMESTAMP)").run();
  const seed=env.DB.prepare("INSERT OR IGNORE INTO staff_roles(email,role,allowed_groups,active) VALUES(?,?,?,1)");
  await env.DB.batch([
    seed.bind(OWNER_EMAILS[0],"owner","[]"), seed.bind(OWNER_EMAILS[1],"owner","[]"),
    seed.bind(STUDENT_ONLY_EMAILS[0],"student","[]")]);
}
const parseGroups=(v)=>{try{const a=JSON.parse(v||"[]");return Array.isArray(a)?[...new Set(a.map(Number).filter(n=>Number.isInteger(n)&&n>0))]:[]}catch{return[]}};
async function roleFor(env,payload){
  const email=normEmail(payload&&payload.email);
  if(isOwner(env,payload)) return {role:"owner",allowedGroups:[],staff:true,owner:true};
  if(!emailProven(payload)||!email) return {role:"student",allowedGroups:[],staff:false,owner:false};
  await ensureStaffRoles(env).catch(()=>{});
  if(!env.DB) return {role:"student",allowedGroups:[],staff:false,owner:false};
  const row=await env.DB.prepare("SELECT email,role,allowed_groups,active FROM staff_roles WHERE email=?")
    .bind(email).first().catch(()=>null);
  if(!row||!row.active||!STAFF_ROLES.includes(row.role)||row.role==="owner")
    return {role:"student",allowedGroups:[],staff:false,owner:false};
  const staff=row.role==="teacher"||row.role==="assistant";
  // Staff entra con contraseña; Google verificado también prueba identidad
  // y el rol se verifica en servidor (D1), nunca en el cliente.
  const provider=payload.firebase&&payload.firebase.sign_in_provider;
  if(staff&&provider!=="password"&&provider!=="google.com")
    return {role:"student",allowedGroups:[],staff:false,owner:false,staffNeedsPassword:true};
  return {role:row.role,allowedGroups:parseGroups(row.allowed_groups),staff,owner:false};
}
const canGroup=(acc,gid)=>!!acc&&(acc.role==="owner"||acc.role==="teacher"||
  (acc.role==="assistant"&&Array.isArray(acc.allowedGroups)&&acc.allowedGroups.includes(Number(gid))));
// D68-P0: student messaging/community writes stay disabled server-side
// until Mohamed's explicit policy decision (D15). Reads of existing
// content remain; no post/comment/message/ticket/ws can be created.
const messagingDisabled=()=>json({ok:false,disabled:true,
  error:"403: mensajes entre alumnos desactivados por ahora; Mo decide la política"},403);
const stripPayments=(rows)=> (rows||[]).map(r=>{const x={...r};
  for(const k of Object.keys(x)) if(/payment|pago|cuota/i.test(k)) delete x[k]; return x;});
// swm-my-payments-allowlist-20261229 + swm-pagos-demo-visible-20261229:
// vista del alumno con allowlist explícita. Nunca se devuelve la fila
// students completa ni notas internas. La cuota mitad/mitad es demo por
// confirmar: Mohamed decidió el 2026-12-29 no aprobarla todavía.
const PAY_VIEW_STATUSES=["pendiente","parcial","pagado"];
function paymentView(row){
  if(!row) return null;
  const total=typeof row.payment_total==="number"&&isFinite(row.payment_total)&&
    row.payment_total>=0&&row.payment_total<=10000000?row.payment_total:null;
  const text=(v,max)=>typeof v==="string"&&v.trim()?v.trim().slice(0,max):null;
  const status=(v)=>PAY_VIEW_STATUSES.includes(v)?v:null;
  const plan=text(row.payment_plan,120);
  return { payment_total:total,
    payment_currency:text(row.payment_currency,8)?.toUpperCase()||null,
    payment_plan:total===null?null:(plan&&/demo/i.test(plan)&&/por confirmar/i.test(plan)
      ?plan:`Demo por confirmar: ${plan||"2 cuotas, mitad ahora y mitad al final del curso"}`.slice(0,160)),
    payment_first_status:status(row.payment_first_status),
    payment_second_status:status(row.payment_second_status),
    cuota:total===null?null:Math.floor(total*50)/100 };
}
// B1 sin subnivel = B1.1 (único B1 activo). El grupo manda: si el grupo
// es B1.1, el alumno queda B1.1 aunque el formulario trajera otro nivel.
const normLevel = (v) => {
  const x = String(v || "").trim().toUpperCase();
  return { A1: "A1.1", A2: "A2.1", B1: "B1.1", B2: "B2.1" }[x] || x;
};
// Acceso determinista: Firebase identifica; D1 decide rol, estado, grupo y
// nivel. El nivel efectivo es el del grupo asignado, nunca un nivel suelto.
const emailVariants = (email) => {
  const e = normEmail(email);
  return e.endsWith("@gmail.com")
    ? [e, e.replace(/@gmail\.com$/, "@googlemail.com")] : [e, e];
};
async function studentByEmail(env, email) {
  if (!env.DB) return null;
  const [a, b] = emailVariants(email);
  return env.DB.prepare(
    "SELECT s.id,s.full_name,s.email,s.phone,s.level,s.title,s.status,s.group_id," +
    "s.suggested_level,s.payment_total,s.payment_currency,s.payment_plan," +
    "s.payment_first_status,s.payment_second_status,g.name AS grupo," +
    "g.level AS group_level FROM students s " +
    "LEFT JOIN groups g ON g.id=s.group_id " +
    "WHERE lower(s.email) IN (?,?) ORDER BY s.id DESC")
    .bind(a, b).first().catch(() => null);
}
async function studentByPhone(env, phone) {
  if (!env.DB) return null;
  const p = normPhone(phone);
  if (!p) return null;
  const variants = [p, p.replace(/^\+20/, "0"), p.replace(/^\+/, "00"), p.slice(1)];
  return env.DB.prepare(
    "SELECT s.id,s.full_name,s.email,s.phone,s.level,s.title,s.status,s.group_id," +
    "s.suggested_level,s.payment_total,s.payment_currency,s.payment_plan," +
    "s.payment_first_status,s.payment_second_status,g.name AS grupo," +
    "g.level AS group_level FROM students s " +
    "LEFT JOIN groups g ON g.id=s.group_id " +
    "WHERE replace(replace(replace(replace(COALESCE(s.phone,''),' ',''),'-',''),'(',''),')','') IN (?,?,?,?) " +
    "ORDER BY s.id DESC")
    .bind(...variants).first().catch(() => null);
}
async function accessFor(env, payload) {
  const verified = identityVerified(payload);
  const rbac = await roleFor(env, payload);
  const teacher = verified && rbac.staff;
  // Alumno por correo o por teléfono verificado con SMS: D1 decide igual.
  const student = teacher ? null
    : (emailProven(payload) ? await studentByEmail(env, payload.email) : null) ||
      (phoneProven(payload) ? await studentByPhone(env, payload.phone_number) : null);
  const level = student ? normLevel(student.group_id ? student.group_level : student.level) : null;
  const activeB11 = !!(verified && student && student.status === "active" &&
    student.group_id && level === "B1.1");
  const state = teacher ? rbac.role : !verified ? "unverified"
    : activeB11 ? "active_b11"
    : student && student.status === "active" ? "active_other"
    : student ? String(student.status || "pending") : "unassigned";
  // D30: assistant solo abre sesiones B1.1 si uno de SUS grupos es B1.1
  // (D1 manda; sin grupo B1.1 asignado, la puerta de página deniega).
  let assistantB11 = false;
  if (teacher && rbac.role === "assistant" && rbac.allowedGroups.length) {
    const ph = rbac.allowedGroups.map(() => "?").join(",");
    const rows = await env.DB.prepare(
      `SELECT id,level FROM groups WHERE id IN (${ph})`)
      .bind(...rbac.allowedGroups).all().catch(() => ({ results: [] }));
    assistantB11 = (rows.results || [])
      .some((g) => normLevel(g.level) === "B1.1");
  }
  return { teacher, staff: teacher, owner: rbac.owner, role: rbac.role,
    allowedGroups: rbac.allowedGroups, verified, student, level, activeB11,
    assistantB11, state,
    destination: rbac.owner ? "/app/profesor/" : teacher ? "/app/alumnos/" : "/panel/",
    access: teacher ? { level: null, role: rbac.role, allowed_groups: rbac.allowedGroups,
      sessions: rbac.role==="assistant" ? "groups" : "all",
      tasks: rbac.role==="assistant" ? "groups" : "all", state }
      : activeB11 ? { level: "B1.1", group_id: student.group_id,
          group: student.grupo, sessions: "b1-1", tasks: "group", state }
      : { level, group_id: student ? student.group_id : null,
          group: student ? student.grupo : null, sessions: null, tasks: null, state } };
}
const ACCESS_COOKIE = "swm_access";
function cookieValue(request, name) {
  const raw = request.headers.get("cookie") || "";
  for (const part of raw.split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name)
      return decodeURIComponent(part.slice(i + 1).trim());
  }
  return "";
}


// Reserva de plaza: columnas de perfil en students, creadas solas si faltan
// (sin paso manual en Cloudflare). Si D1 no permite DDL, devuelve false y
// el endpoint avisa con el SQL exacto para la consola D1.
async function ensureReservaSchema(env) {
  let ok = true;
  for (const col of ["phone TEXT", "age INTEGER", "program TEXT",
    "spanish_level TEXT", "assessment_level TEXT", "assessment_score INTEGER",
    "assessment_total INTEGER", "assessment_detail TEXT",
    "request_source TEXT", "requested_at TEXT", "access_message TEXT"]) {
    try { await env.DB.prepare("ALTER TABLE students ADD COLUMN " + col).run(); }
    catch (e) { if (!/duplicate column/i.test(String(e && e.message || e))) ok = false; }
  }
  return ok;
}

// Features D1: notificaciones del profesor, nivel sugerido, plan demo de
// pago en 2 cuotas por confirmar (sin pago online) y comunidad.
async function ensureFeatureSchema(env) {
  await ensureReservaSchema(env);
  for (const col of ["suggested_level TEXT", "payment_total REAL",
    "payment_currency TEXT", "payment_plan TEXT",
    "payment_first_status TEXT", "payment_second_status TEXT",
    "payment_notes TEXT"]) {
    try { await env.DB.prepare("ALTER TABLE students ADD COLUMN " + col).run(); }
    catch (e) { if (!/duplicate column/i.test(String(e && e.message || e))) throw e; }
  }
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS notifications(" +
    "id INTEGER PRIMARY KEY AUTOINCREMENT, type TEXT, title TEXT, body TEXT," +
    "student_id INTEGER, read_at TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP)").run();
  for (const col of ["link TEXT", "submission_id INTEGER"]) {
    try { await env.DB.prepare("ALTER TABLE notifications ADD COLUMN " + col).run(); }
    catch (e) { if (!/duplicate column/i.test(String(e && e.message || e))) throw e; }
  }
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS community_posts(" +
    "id INTEGER PRIMARY KEY AUTOINCREMENT, student_id INTEGER, author_name TEXT," +
    "author_email TEXT, body TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP," +
    "deleted_at TEXT)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS community_comments(" +
    "id INTEGER PRIMARY KEY AUTOINCREMENT, post_id INTEGER, student_id INTEGER," +
    "author_name TEXT, author_email TEXT, body TEXT," +
    "created_at TEXT DEFAULT CURRENT_TIMESTAMP, deleted_at TEXT)").run();
}

async function ensureProfileSchema(env) {
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS user_profiles(" +
    "email TEXT PRIMARY KEY, firebase_uid TEXT, full_name TEXT, phone TEXT," +
    "prefs_lang TEXT DEFAULT 'ar', prefs_notif TEXT DEFAULT 'si'," +
    "prefs_goal TEXT, updated_at TEXT DEFAULT CURRENT_TIMESTAMP)").run();
}

// Notificaciones a alumnos (campana dentro del sitio): audiencia alumno,
// grupo o todos; lectura por alumno. D1 + Worker bastan, sin activar nada.
async function ensureStudentNotifSchema(env) {
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS student_notifications(" +
    "id INTEGER PRIMARY KEY AUTOINCREMENT, audience_type TEXT NOT NULL," +
    "student_id INTEGER, group_id INTEGER, type TEXT, title TEXT NOT NULL," +
    "body TEXT, link TEXT, dedupe_key TEXT UNIQUE," +
    "created_at TEXT DEFAULT CURRENT_TIMESTAMP)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS student_notification_reads(" +
    "notification_id INTEGER NOT NULL, student_id INTEGER NOT NULL," +
    "read_at TEXT DEFAULT CURRENT_TIMESTAMP," +
    "PRIMARY KEY(notification_id, student_id))").run();
}
async function notifyStudents(env, n) {
  try {
    await ensureStudentNotifSchema(env);
    const r = await env.DB.prepare(
      "INSERT OR IGNORE INTO student_notifications" +
      "(audience_type,student_id,group_id,type,title,body,link,dedupe_key) " +
      "VALUES(?,?,?,?,?,?,?,?)").bind(
      n.audience_type, n.student_id || null, n.group_id || null,
      String(n.type || "aviso").slice(0, 40), String(n.title || "").slice(0, 160),
      String(n.body || "").slice(0, 1000) || null,
      String(n.link || "").slice(0, 500) || null,
      n.dedupe_key ? String(n.dedupe_key).slice(0, 120) : null).run();
    const sent=r.meta && r.meta.changes ? 1 : 0;
    if(sent) await track(env,"notification",String(n.type||"aviso"));
    return sent;
  } catch (e) { return 0; }
}

async function notifyTeacher(env, type, title, body, studentId, submissionId) {
  try {
    await ensureFeatureSchema(env);
    const link = submissionId ? "/app/tareas/?submission=" + Number(submissionId) : null;
    await env.DB.prepare("INSERT INTO notifications(type,title,body,student_id,link,submission_id) VALUES(?,?,?,?,?,?)")
      .bind(type, title, body, studentId || null, link, submissionId || null).run();
  } catch (e) { /* la solicitud del alumno no se cae por el aviso */ }
}
// Si no pasa la evaluación (<60%), baja un escalón: B1.1→A2.3, A2.1→A1.3.
function suggestedLevel(base, score, total) {
  if (score === null || !total) return base;
  if (score / total >= 0.6) return base;
  return { "B1.1": "A2.3", "A2.1": "A1.3", "A1.1": "A1.1" }[base] || base;
}
const PAY_STATUSES = ["pendiente", "pagado", "parcial"];
function paymentFields(b, cur) {
  const total = b.payment_total === undefined ? (cur ? cur.payment_total : null)
    : (b.payment_total === null || b.payment_total === "" ? null : Number(b.payment_total));
  if (total !== null && (!isFinite(total) || total < 0 || total > 10000000))
    return { error: "Monto total no válido" };
  const cur2 = String(b.payment_currency ?? (cur ? cur.payment_currency : "") ?? "")
    .trim().toUpperCase().slice(0, 8) || null;
  if (cur2 && !/^[A-Z]{3}$/.test(cur2)) return { error: "Moneda no válida (código de 3 letras)" };
  const first = b.payment_first_status === undefined
    ? (cur ? cur.payment_first_status : null) : String(b.payment_first_status || "");
  const second = b.payment_second_status === undefined
    ? (cur ? cur.payment_second_status : null) : String(b.payment_second_status || "");
  if (first && !PAY_STATUSES.includes(first)) return { error: "Estado de la primera cuota no válido" };
  if (second && !PAY_STATUSES.includes(second)) return { error: "Estado de la segunda cuota no válido" };
  if (total === null && (first || second))
    return { error: "Sin monto total no se marca estado de cuota" };
  return { payment_total: total, payment_currency: cur2,
    payment_plan: total !== null ? "Demo por confirmar: 2 cuotas, mitad ahora y mitad al final del curso" : null,
    payment_first_status: first || null, payment_second_status: second || null,
    payment_notes: b.payment_notes === undefined
      ? (cur ? cur.payment_notes : null)
      : (String(b.payment_notes || "").trim().slice(0, 500) || null) };
}

// ---- Salas de chat en vivo por grupo (Durable Objects) ----
// El navegador no puede mandar Authorization en WebSocket: se pide una
// entrada de un solo uso (90 s) con token Firebase y se canjea al conectar.
const CHAT_IMAGE_MAX_BYTES = 256 * 1024;
const CHAT_IMAGE_DAILY_LIMIT = 20;
const CHAT_IMAGE_TOTAL_BYTES = 400 * 1024 * 1024;
const CHAT_IMAGE_MIMES = ["image/jpeg", "image/png", "image/webp"];
async function ensureChatSchema(env) {
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS chat_tickets(" +
    "hash TEXT PRIMARY KEY, group_id INTEGER, group_name TEXT," +
    "display_name TEXT, is_teacher INTEGER, expires_at INTEGER)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS chat_messages(" +
    "id INTEGER PRIMARY KEY AUTOINCREMENT, group_id INTEGER NOT NULL," +
    "student_id INTEGER, author_name TEXT NOT NULL, author_email TEXT NOT NULL," +
    "is_teacher INTEGER DEFAULT 0, body TEXT, image_mime TEXT," +
    "image_size INTEGER, image_name TEXT," +
    "created_at TEXT DEFAULT CURRENT_TIMESTAMP, deleted_at TEXT)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS chat_image_chunks(" +
    "message_id INTEGER NOT NULL, chunk_index INTEGER NOT NULL," +
    "data_base64 TEXT NOT NULL, PRIMARY KEY(message_id, chunk_index))").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_chat_messages_group_time " +
    "ON chat_messages(group_id, id)").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_chat_messages_author_time " +
    "ON chat_messages(author_email, created_at)").run();
}
function decodeChatImage(value, mime) {
  const clean = String(value || "").replace(/^data:[^;]+;base64,/, "").replace(/\s/g, "");
  if (!clean || clean.length > Math.ceil(CHAT_IMAGE_MAX_BYTES * 4 / 3) + 8 ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(clean)) return null;
  let bytes;
  try { bytes = Uint8Array.from(atob(clean), (c) => c.charCodeAt(0)); }
  catch { return null; }
  if (!bytes.length || bytes.length > CHAT_IMAGE_MAX_BYTES) return null;
  const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const png = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const webp = bytes.length > 12 && String.fromCharCode(...bytes.slice(0,4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8,12)) === "WEBP";
  if ((mime === "image/jpeg" && !jpeg) || (mime === "image/png" && !png) ||
      (mime === "image/webp" && !webp)) return null;
  return { base64: clean, bytes };
}
function chatMessageView(r) {
  return { id: r.id, group_id: r.group_id, name: r.author_name,
    teacher: !!r.is_teacher,
    text: r.body || "", image_mime: r.image_mime || null,
    image_size: r.image_size || null, image_name: r.image_name || null,
    created_at: r.created_at };
}
async function sha256hex(text) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function chatAccess(env, payload) {
  const teacher = identityVerified(payload) && isTeacher(env, payload);
  if (teacher) {
    const { results } = await env.DB.prepare(
      "SELECT id,name,level FROM groups ORDER BY level,name").all();
    return { teacher, name: "Mo · Profesor", rooms: results || [] };
  }
  const acc = await accessFor(env, payload);
  const me = acc.student;
  if (!acc.activeB11)
    return { teacher, name: null, rooms: [], me };
  const g = await env.DB.prepare("SELECT id,name,level FROM groups WHERE id=?")
    .bind(me.group_id).first();
  return { teacher, name: me.full_name || payload.name || "Estudiante",
    rooms: g ? [g] : [], me };
}


// ---- Actividad de sesiones en vivo (D1) ----
// Cada respuesta/escritura/apertura se guarda sin el texto de la respuesta
// ni la respuesta correcta: solo tipo, sesión, sección, acierto y nota.
async function ensureActivitySchema(env) {
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS session_activity(" +
    "id INTEGER PRIMARY KEY AUTOINCREMENT, event_id TEXT UNIQUE," +
    "student_id INTEGER, group_id INTEGER, author_email TEXT, author_name TEXT," +
    "session_slug TEXT, session_num INTEGER, section TEXT, activity_type TEXT," +
    "item_key TEXT, correct INTEGER, score REAL, detail TEXT," +
    "created_at TEXT DEFAULT CURRENT_TIMESTAMP)").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_activity_student_time " +
    "ON session_activity(student_id, created_at)").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_activity_group_time " +
    "ON session_activity(group_id, created_at)").run();
}
const ACT_TYPES = ["answer","writing","recording","section_open",
  "section_complete","session_complete","reveal","speaking"];

// ---- Revisión, errores y comentarios (D1) ----
// Perfil del alumno, errores clasificados durante la clase y comentarios que
// Mo revisa y aprueba antes de enviar. Workers AI solo propone borrador.
async function ensureReviewSchema(env) {
  await ensureFeatureSchema(env); await ensureActivitySchema(env);
  for (const col of ["category TEXT","session_num INTEGER","task_type TEXT"]) {
    try { await env.DB.prepare("ALTER TABLE tasks ADD COLUMN "+col).run(); }
    catch(e){ if(!/duplicate column/i.test(String(e&&e.message||e))) throw e; }
  }
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS student_mistakes("+
    "id INTEGER PRIMARY KEY AUTOINCREMENT, student_id INTEGER, group_id INTEGER,"+
    "session_num INTEGER, session_slug TEXT, category TEXT, note TEXT,"+
    "example_wrong TEXT, example_right TEXT, source TEXT, status TEXT DEFAULT 'open',"+
    "created_at TEXT DEFAULT CURRENT_TIMESTAMP, resolved_at TEXT)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS student_feedback("+
    "id INTEGER PRIMARY KEY AUTOINCREMENT, student_id INTEGER, submission_id INTEGER,"+
    "session_num INTEGER, body TEXT, channel TEXT DEFAULT 'site',"+
    "status TEXT DEFAULT 'draft', ai_assisted INTEGER DEFAULT 0,"+
    "created_at TEXT DEFAULT CURRENT_TIMESTAMP, sent_at TEXT)").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_mistakes_student "+
    "ON student_mistakes(student_id, created_at)").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_feedback_student "+
    "ON student_feedback(student_id, created_at)").run();
}
const MISTAKE_CATS=["gramática","vocabulario","pronunciación","comprensión",
  "fluidez","escritura","ortografía","otro"];
function ruleDraft(name, mistakes, answer) {
  const cats=[...new Set((mistakes||[]).map(m=>m.category).filter(Boolean))];
  const lines=["Hola "+(name||"")+", buen trabajo. Revisé tu práctica."];
  if(cats.length) lines.push("Para mejorar, trabaja hoy en: "+cats.join(", ")+".");
  (mistakes||[]).slice(0,3).forEach(m=>{
    if(m.example_wrong&&m.example_right)
      lines.push("Ojo: «"+m.example_wrong+"» → «"+m.example_right+"».");
    else if(m.note) lines.push("Ojo ("+(m.category||"error")+"): "+m.note);
  });
  if(answer) lines.push("Tu respuesta tiene ideas claras; ahora repítela en voz alta corrigiendo esos puntos.");
  lines.push("Tarea corta: escribe 3 frases nuevas usando la forma correcta y grábate 1 minuto.");
  return lines.join("\n");
}
async function aiDraft(env, name, mistakes, text) {
  const fallback=ruleDraft(name,mistakes,text);
  if(!env.AI) return {draft:fallback, ai:false,
    note:"Workers AI no está enlazado: borrador por reglas desde errores guardados."};
  try{
    const prompt="Eres profesor de español B1 para alumnos egipcios. Escribe comentarios breves, claros y amables en español simple (máx. 120 palabras), sin inventar datos. Alumno: "+(name||"")+
      ". Errores registrados: "+JSON.stringify((mistakes||[]).slice(0,8))+
      ". Texto/transcripción a revisar: "+String(text||"").slice(0,3000)+
      ". Termina con una tarea corta de práctica. Devuelve solo los comentarios.";
    const r=await env.AI.run("@cf/meta/llama-3.1-8b-instruct",
      {messages:[{role:"user",content:prompt}],max_tokens:350});
    const draft=String(r&&r.response||"").trim();
    return draft?{draft,ai:true,note:"Borrador de Workers AI: revísalo antes de enviar."}
      :{draft:fallback,ai:false,note:"Workers AI no devolvió texto: borrador por reglas."};
  }catch(e){ return {draft:fallback,ai:false,
    note:"Workers AI no respondió ("+String(e&&e.message||e).slice(0,120)+"): borrador por reglas."}; }
}
function suggestedMistakes(text) {
  const t=" "+String(text||"").toLowerCase()+" ", out=[];
  const rules=[
    [/ yo es | yo tiene | yo quiere /,"gramática","Conjugación de yo (soy/tengo/quiero)"],
    [/ quiero que (tú |él |ella )?(viene|tiene|hace|puede) /,"gramática","Quiero que + subjuntivo"],
    [/ me gustaría que (tú |él |ella )?(viene|tiene) /,"gramática","Me gustaría que + subjuntivo"],
    [/ ayer (voy|vengo|tengo) /,"gramática","Pasado con ayer"],
    [/ estoy (cansado|cansada) de (hacer|estudiar) /,"vocabulario","Expresión con estar cansado de"],
  ];
  for(const [re,cat,note] of rules) if(re.test(t)) out.push({category:cat,note});
  return out;
}


// Comentarios del profesor: cuota diaria POR ALUMNO (tool feedback), caché
// por hash del contexto exacto y nunca envío automático. Si Workers AI
// no está enlazado, borrador por reglas sin consumir cuota.
async function feedbackDraftCached(env,student,name,mistakes,text){
  const identity=String(student.email||("student:"+student.id)).toLowerCase();
  if(!env.AI){
    const peek=await aiUsagePeek(env,identity,"feedback");
    return {ok:true,value:await aiDraft(env,name,mistakes,text),cached:false,
      used:peek.used,limit:peek.limit,remaining:peek.remaining};
  }
  return aiCached(env,"feedback",identity,
    [student.id,name,mistakes,text],async()=>{
      const out=await aiDraft(env,name,mistakes,text);
      return out.ai?out:{...out,__cache:false};
    });
}
function feedbackQuota(cached){
  return json({ok:false,used:cached.used,limit:cached.limit,remaining:0,
    error:"429: llegaste al límite gratuito de hoy de comentarios IA para este alumno ("+
      cached.limit+"/día). Escribe tus comentarios a mano o vuelve mañana."},429);
}

// ---- Herramientas Workers AI (plan gratuito, con límites diarios) ----
// Voz, habla, traducción y borradores. Nada se publica ni se envía solo:
// el alumno practica y Mo revisa cualquier borrador antes de usarlo.
const AI_LIMITS={tts:30,speak:20,translate:40,draft:30,ask:20,agent:20,feedback:30};
const AI_CACHE_TTL_DAYS={tts:30,speak:40,transcript:40,translate:30,draft:7,ask:1,feedback:40,search:1};
const cairoDay=()=>new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"});
async function ensureAiSchema(env){
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS ai_usage("+
    "email TEXT NOT NULL,tool TEXT NOT NULL,day TEXT NOT NULL,"+
    "count INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(email,tool,day))").run();
  // Caché privado en D1 (nunca KV: puede contener transcripciones/feedback).
  // La clave es SHA-256 de la entrada exacta; KV queda solo para lo público.
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS ai_response_cache("+
    "cache_key TEXT PRIMARY KEY,tool TEXT NOT NULL,response_json TEXT NOT NULL,"+
    "hits INTEGER NOT NULL DEFAULT 0,created_at TEXT DEFAULT CURRENT_TIMESTAMP,"+
    "expires_at TEXT NOT NULL)").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_ai_cache_expires "+
    "ON ai_response_cache(expires_at)").run();
}
async function aiUsagePeek(env,email,tool){
  await ensureAiSchema(env);
  const day=cairoDay(),limit=AI_LIMITS[tool]||20;
  const row=await env.DB.prepare("SELECT count FROM ai_usage WHERE email=? AND tool=? AND day=?")
    .bind(email,tool,day).first();
  const used=row?row.count:0;
  return {used,limit,day,remaining:Math.max(0,limit-used)};
}
async function aiGate(env,email,tool){
  await ensureAiSchema(env);
  const day=cairoDay(), limit=AI_LIMITS[tool]||20;
  // Incremento atómico condicionado: dos peticiones a la vez no pueden
  // pasar el límite diario estricto por alumno/persona.
  const row=await env.DB.prepare(
    "INSERT INTO ai_usage(email,tool,day,count) VALUES(?,?,?,1) "+
    "ON CONFLICT(email,tool,day) DO UPDATE SET count=count+1 "+
    "WHERE ai_usage.count<? RETURNING count")
    .bind(email,tool,day,limit).first();
  if(!row){
    const peek=await aiUsagePeek(env,email,tool);
    await track(env,"ai_quota",tool);
    return {ok:false,used:peek.used,limit,day,remaining:0};
  }
  await track(env,"ai",tool);
  return {ok:true,used:row.count,limit,day,remaining:limit-row.count};
}

// ---- Analytics Engine + agregados D1 (sin datos personales) ----
// Eventos agregados: visitas públicas, búsqueda, IA por herramienta,
// grabaciones (nº y bytes), notificaciones y errores. Nunca nombres,
// correos ni textos de alumnos. El dataset se crea solo en la primera
// escritura (plan gratuito: 100k puntos/día). D1 guarda el agregado
// diario para el panel; Analytics Engine guarda la serie (3 meses).
const ANALYTICS_DATASET="spanish_with_mo_events";
async function ensureAnalyticsSchema(env){
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS analytics_daily("+
    "day TEXT NOT NULL,event TEXT NOT NULL,dim TEXT NOT NULL,"+
    "count INTEGER NOT NULL DEFAULT 0,value_sum REAL NOT NULL DEFAULT 0,"+
    "PRIMARY KEY(day,event,dim))").run();
}
async function track(env,event,dim,value){
  try{
    const ev=String(event||"").replace(/[^a-z0-9_]/gi,"").slice(0,40)||"evento";
    const dm=String(dim||"-").replace(/[^a-z0-9_\/-]/gi,"").slice(0,80)||"-";
    const val=isFinite(Number(value))?Number(value):1;
    if(env.ANALYTICS&&env.ANALYTICS.writeDataPoint)
      env.ANALYTICS.writeDataPoint({blobs:[ev,dm],doubles:[val,1],indexes:[ev]});
    await ensureAnalyticsSchema(env);
    await env.DB.prepare(
      "INSERT INTO analytics_daily(day,event,dim,count,value_sum) VALUES(?,?,?,1,?) "+
      "ON CONFLICT(day,event,dim) DO UPDATE SET count=count+1,"+
      "value_sum=value_sum+excluded.value_sum")
      .bind(cairoDay(),ev,dm,val).run();
  }catch(e){/* medir nunca rompe la clase */}
}
async function sha256Hex(data){
  const bytes=data instanceof Uint8Array?data:new TextEncoder().encode(String(data));
  const digest=await crypto.subtle.digest("SHA-256",bytes);
  return [...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,"0")).join("");
}
async function aiCacheLookup(env,tool,parts){
  await ensureAiSchema(env);
  const key=tool+":"+await sha256Hex(JSON.stringify(parts));
  const row=await env.DB.prepare(
    "SELECT response_json FROM ai_response_cache WHERE cache_key=? "+
    "AND expires_at>CURRENT_TIMESTAMP").bind(key).first();
  if(!row) return {key,value:null};
  try{
    const value=JSON.parse(row.response_json);
    await env.DB.prepare("UPDATE ai_response_cache SET hits=hits+1 WHERE cache_key=?")
      .bind(key).run();
    return {key,value};
  }catch(e){return {key,value:null}}
}
async function aiCacheStore(env,tool,key,value){
  if(value===null||value===undefined||value==="") return false;
  const json=JSON.stringify(value);
  if(json.length>1500000) return false;
  const days=AI_CACHE_TTL_DAYS[tool]||7;
  await env.DB.prepare(
    "INSERT INTO ai_response_cache(cache_key,tool,response_json,hits,expires_at) "+
    "VALUES(?,?,?,0,datetime('now','+"+days+" days')) "+
    "ON CONFLICT(cache_key) DO UPDATE SET response_json=excluded.response_json,"+
    "expires_at=excluded.expires_at").bind(key,tool,json).run();
  return true;
}
// Respuesta repetida = caché por hash y NO consume cuota. Solo un fallo de
// caché pasa por la puerta diaria estricta antes de llamar a Workers AI.
async function aiCached(env,tool,identity,parts,produce){
  const hit=await aiCacheLookup(env,tool,parts);
  if(hit.value!==null){
    await track(env,"ai_cache",tool);
    const peek=await aiUsagePeek(env,identity,tool);
    return {ok:true,value:hit.value,cached:true,used:peek.used,
      limit:peek.limit,remaining:peek.remaining};
  }
  const gate=await aiGate(env,identity,tool);
  if(!gate.ok) return {ok:false,quota:true,cached:false,...gate};
  const value=await produce();
  const cacheable=value&&value.__cache!==false;
  const clean=value&&typeof value==="object"?{...value}:value;
  if(clean&&typeof clean==="object") delete clean.__cache;
  if(cacheable) await aiCacheStore(env,tool,hit.key,clean);
  return {ok:true,value:clean,cached:false,used:gate.used,
    limit:gate.limit,remaining:gate.remaining};
}
async function cleanupAiCache(env){
  await ensureAiSchema(env);
  const r=await env.DB.prepare(
    "DELETE FROM ai_response_cache WHERE expires_at<=CURRENT_TIMESTAMP").run();
  return r.meta&&r.meta.changes?r.meta.changes:0;
}
const normWords=t=>String(t||"").toLowerCase().normalize("NFD")
  .replace(/[\u0300-\u036f]/g,"").replace(/[^a-zñ0-9\s]/g," ")
  .split(/\s+/).filter(Boolean);
function compareSpeech(target,heard){
  const T=normWords(target),H=normWords(heard),bag=new Map();
  H.forEach(x=>bag.set(x,(bag.get(x)||0)+1));
  const missing=[];let matched=0;
  for(const x of T){const n=bag.get(x)||0;if(n){matched++;bag.set(x,n-1)}else missing.push(x)}
  const extra=[];bag.forEach((n,x)=>{for(let i=0;i<n;i++)extra.push(x)});
  return {matched,total:T.length,missing,extra};
}
async function aiText(env,prompt,maxTokens){
  const r=await env.AI.run("@cf/meta/llama-3.1-8b-instruct",
    {messages:[{role:"user",content:prompt}],max_tokens:maxTokens||400});
  return String(r&&r.response||"").trim();
}

// ---- Agente de Mo (limitado, solo profesor, solo borradores) ----
// Varios pasos sobre D1: leer alumnos/asistencia/tareas/errores/actividad,
// clasificar quién necesita seguimiento y redactar. Nada se envía ni se
// modifica solo: Mo revisa cada borrador. Los nombres NO van al modelo IA
// (solo cifras agregadas); la lista con nombres se arma en el Worker y solo
// se ve en el panel del profesor. Agent tracing de Cloudflare exige una app
// construida con Agents SDK instrumentada; este Worker no lo es, así que el
// trazado vive en D1 (agent_runs: tarea, pasos, uso IA, estado, hora) y se
// muestra en el panel. Sin datos de alumnos en el registro.
async function ensureAgentSchema(env){
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS agent_runs("+
    "id INTEGER PRIMARY KEY AUTOINCREMENT, teacher_email TEXT, task TEXT,"+
    "group_id INTEGER, steps TEXT, ai_used INTEGER DEFAULT 0,"+
    "status TEXT DEFAULT 'ok', summary TEXT,"+
    "created_at TEXT DEFAULT CURRENT_TIMESTAMP)").run();
}
async function agentData(env,groupId){
  const q=async(sql,...bind)=>{try{
    const r=bind.length?await env.DB.prepare(sql).bind(...bind).all()
      :await env.DB.prepare(sql).all(); return r.results||[];
  }catch(e){return[]}};
  const gw=groupId?" AND s.group_id=?":"";
  const gb=groupId?[groupId]:[];
  const students=await q("SELECT s.id,s.full_name,s.level,s.status,s.group_id,"+
    "g.name AS grupo FROM students s LEFT JOIN groups g ON g.id=s.group_id "+
    "WHERE s.status='active'"+gw+" ORDER BY s.full_name",...gb);
  const pending=await q("SELECT COUNT(*) AS n FROM students WHERE status='pending'");
  const att=await q("SELECT a.student_id,a.status,COUNT(*) AS n FROM attendance a "+
    "JOIN students s ON s.id=a.student_id WHERE a.created_at>=datetime('now','-14 days')"+
    gw+" GROUP BY a.student_id,a.status",...gb);
  const subs=await q("SELECT ts.student_id,COUNT(*) AS n,AVG(ts.score) AS nota "+
    "FROM task_submissions ts JOIN students s ON s.id=ts.student_id "+
    "WHERE ts.submitted_at>=datetime('now','-14 days')"+gw+" GROUP BY ts.student_id",...gb);
  const subsWeek=await q("SELECT COUNT(*) AS n FROM task_submissions ts "+
    "JOIN students s ON s.id=ts.student_id WHERE ts.submitted_at>=datetime('now','-7 days')"+gw,...gb);
  const mistakes=await q("SELECT m.student_id,m.category,COUNT(*) AS n "+
    "FROM student_mistakes m JOIN students s ON s.id=m.student_id "+
    "WHERE (m.status IS NULL OR m.status='open')"+gw+
    " GROUP BY m.student_id,m.category",...gb);
  const act=await q("SELECT sa.student_id,COUNT(*) AS n,SUM(CASE WHEN sa.correct=1 "+
    "THEN 1 ELSE 0 END) AS ok,MAX(sa.created_at) AS last_at FROM session_activity sa "+
    "JOIN students s ON s.id=sa.student_id WHERE sa.created_at>=datetime('now','-14 days')"+
    gw+" GROUP BY sa.student_id",...gb);
  const tasks=await q("SELECT COUNT(*) AS n FROM tasks t WHERE "+
    "t.created_at>=datetime('now','-7 days')"+(groupId?" AND t.group_id=?":""),...gb);
  const drafts=await q("SELECT COUNT(*) AS n FROM student_feedback WHERE status='draft'");
  return {students,pending:pending[0]?.n||0,att,subs,
    subsWeek:subsWeek[0]?.n||0,mistakes,act,tasksWeek:tasks[0]?.n||0,
    feedbackDrafts:drafts[0]?.n||0};
}
function agentAttention(d){
  const byId=new Map(d.students.map(x=>[x.id,{...x,reasons:[],score:0}]));
  for(const a of d.att){const x=byId.get(a.student_id);if(!x)continue;
    if(a.status==="absent"&&a.n>=1){x.reasons.push("ausente "+a.n+" vez/veces en 14 días");x.score+=3*a.n}
    if(a.status==="late"&&a.n>=2){x.reasons.push("llegó tarde "+a.n+" veces");x.score+=a.n}}
  const subBy=new Map(d.subs.map(x=>[x.student_id,x]));
  const actBy=new Map(d.act.map(x=>[x.student_id,x]));
  const misBy=new Map();
  for(const m of d.mistakes){const cur=misBy.get(m.student_id)||{n:0,cats:{}};
    cur.n+=m.n;cur.cats[m.category||"otro"]=(cur.cats[m.category||"otro"]||0)+m.n;
    misBy.set(m.student_id,cur)}
  for(const x of byId.values()){
    const sub=subBy.get(x.id),act=actBy.get(x.id),mis=misBy.get(x.id);
    if(!sub){x.reasons.push("sin entregas en 14 días");x.score+=2}
    else if(sub.nota!=null&&sub.nota<60){x.reasons.push("nota media baja ("+Math.round(sub.nota)+")");x.score+=2}
    if(!act){x.reasons.push("sin actividad en sesiones en 14 días");x.score+=2}
    if(mis&&mis.n>=3){x.reasons.push(mis.n+" errores abiertos ("+
      Object.entries(mis.cats).sort((a,b)=>b[1]-a[1]).slice(0,2)
      .map(([c,n])=>c+" "+n).join(", ")+")");x.score+=Math.min(mis.n,5)}
  }
  return [...byId.values()].filter(x=>x.reasons.length)
    .sort((a,b)=>b.score-a.score);
}
function agentDraft(task,d,attention,groupName){
  const scope=groupName?("grupo "+groupName):"todos los grupos";
  const cats={};d.mistakes.forEach(m=>cats[m.category||"otro"]=
    (cats[m.category||"otro"]||0)+m.n);
  const catLines=Object.entries(cats).sort((a,b)=>b[1]-a[1])
    .map(([c,n])=>"- "+c+": "+n);
  const attLines=attention.slice(0,15).map(x=>"- "+(x.full_name||"Alumno")+
    " ("+(x.grupo||"sin grupo")+"): "+x.reasons.join("; "));
  if(task==="weekly")return ["BORRADOR · Informe semanal ("+scope+")",
    "Alumnos activos: "+d.students.length+" · Solicitudes pendientes: "+d.pending,
    "Entregas últimos 7 días: "+d.subsWeek+" · Tareas publicadas (7 días): "+d.tasksWeek,
    "Comentarios en borrador sin enviar: "+d.feedbackDrafts,
    "Alumnos que necesitan seguimiento: "+attention.length,
    ...(attLines.length?["","Seguimiento sugerido:",...attLines]:[]),
    ...(catLines.length?["","Errores abiertos por tipo:",...catLines]:[]),
    "","Revisa este borrador: nada se ha enviado ni modificado."].join("\n");
  if(task==="attention")return ["BORRADOR · Alumnos que necesitan seguimiento ("+scope+")",
    ...(attLines.length?attLines:["- Ninguno con las señales actuales (asistencia, entregas, actividad, errores)."]),
    "","Señales de 14 días. Revisa antes de escribir a nadie."].join("\n");
  if(task==="followup"){
    const msgs=attention.slice(0,10).map(x=>{
      const absence=x.reasons.some(r=>r.startsWith("ausente"));
      const noTask=x.reasons.some(r=>r.includes("sin entregas"));
      const body=absence?"Hola "+(x.full_name||"")+", te echamos de menos en clase. ¿Todo bien? Cuando puedas, dime si vienes a la próxima sesión y te mando el repaso corto."
        :noTask?"Hola "+(x.full_name||"")+", ¿cómo vas con la tarea? Si algo no se entiende, escríbeme y lo vemos en 5 minutos antes de la clase."
        :"Hola "+(x.full_name||"")+", buen trabajo. Esta semana practica un poco más y grábate 1 minuto hablando; lo revisamos juntos en clase.";
      return "Para "+(x.full_name||"Alumno")+" ("+x.reasons.join("; ")+"):\n"+body});
    return ["BORRADOR · Mensajes de seguimiento ("+scope+")",
      ...(msgs.length?msgs:["Sin alumnos con señales de seguimiento ahora."]),
      "","Copia y envía tú el que apruebes: el agente no envía nada."].join("\n\n");}
  return ["BORRADOR · Errores del "+scope,
    ...(catLines.length?catLines:["- Sin errores abiertos registrados."]),
    "","Alumnos con más errores abiertos:",
    ...attention.filter(x=>x.reasons.some(r=>r.includes("errores abiertos")))
      .slice(0,10).map(x=>"- "+(x.full_name||"Alumno")+": "+
        x.reasons.filter(r=>r.includes("errores abiertos")).join("; ")),
    "","Úsalo para decidir el repaso de la próxima clase. Borrador para tu revisión."].join("\n");
}
async function runAgent(env,task,groupId){
  const steps=[];
  let groupName=null;
  if(groupId){const g=await env.DB.prepare("SELECT name FROM groups WHERE id=?")
    .bind(groupId).first();groupName=g?g.name:null}
  steps.push("1. Leer alumnos activos, asistencia, entregas, errores y actividad de D1");
  const d=await agentData(env,groupId);
  steps.push("2. Clasificar seguimiento: "+d.students.length+" alumnos activos revisados");
  const attention=agentAttention(d);
  steps.push("3. Detectar señales: "+attention.length+" alumno(s) con motivo de seguimiento");
  let draft=agentDraft(task,d,attention,groupName);
  let aiUsed=false;
  steps.push("4. Redactar borrador (sin enviar ni modificar nada)");
  if(env.AI){try{
    const facts={alumnos_activos:d.students.length,pendientes:d.pending,
      entregas_7d:d.subsWeek,tareas_7d:d.tasksWeek,
      necesitan_seguimiento:attention.length,
      feedback_borrador:d.feedbackDrafts};
    const intro=await aiText(env,"Eres el asistente del profesor Mo (Spanish with Mo). "+
      "Con SOLO estas cifras agregadas, escribe 2-3 líneas de resumen en español simple "+
      "para abrir un borrador interno. No inventes nombres ni datos. Cifras: "+
      JSON.stringify(facts),220);
    if(intro){draft=intro+"\n\n"+draft;aiUsed=true;
      steps.push("5. Resumen con Workers AI desde cifras agregadas (sin nombres)");}
  }catch(e){steps.push("5. Workers AI no respondió: borrador por reglas desde D1")}}
  else steps.push("5. Sin Workers AI enlazado: borrador por reglas desde D1");
  return {draft,steps,aiUsed,attention:attention.length,
    students:d.students.length,groupName};
}

// ---- Grabaciones de tareas (sin R2 ni tarjeta) ----
// El audio comprimido (máx. 60 s) vive en trozos base64 dentro de D1, en
// una tabla privada sin URL pública. task_submissions guarda el enlace
// interno y los metadatos (alumno, tarea, sesión, nota y feedback).
// Solo el alumno dueño y Mo pueden escucharlo con token Firebase.
// A los 40 días se borra el audio; quedan nota y comentarios en el perfil.
// R2 queda para una etapa posterior si el volumen crece.
const AUDIO_MAX_SECONDS = 60;
const AUDIO_MAX_BYTES = 512 * 1024;
const AUDIO_DAILY_LIMIT = 5;
const AUDIO_ACTIVE_LIMIT = 30;
const AUDIO_STUDENT_BYTES = 8 * 1024 * 1024;
const AUDIO_TOTAL_BYTES = 500 * 1024 * 1024;
const AUDIO_MIMES = ["audio/webm", "audio/mp4", "audio/ogg", "audio/mpeg"];
async function ensureAudioTaskSchema(env) {
  await ensureReviewSchema(env);
  for (const col of ["source_id TEXT", "task_title TEXT", "session TEXT",
    "type TEXT", "auto_feedback TEXT", "teacher_audio TEXT",
    "audio_mime TEXT", "audio_size INTEGER", "audio_duration INTEGER",
    "audio_expires_at TEXT", "audio_deleted_at TEXT"]) {
    try { await env.DB.prepare(
      "ALTER TABLE task_submissions ADD COLUMN " + col).run(); }
    catch (e) { if (!/duplicate column/i.test(String(e && e.message || e))) throw e; }
  }
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS submission_audio_chunks(" +
    "submission_id INTEGER NOT NULL, chunk_index INTEGER NOT NULL," +
    "data_base64 TEXT NOT NULL, PRIMARY KEY(submission_id, chunk_index))").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS audio_upload_events(" +
    "id INTEGER PRIMARY KEY AUTOINCREMENT, student_id INTEGER NOT NULL," +
    "task_id INTEGER, created_at TEXT DEFAULT CURRENT_TIMESTAMP)").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_audio_events_student_day " +
    "ON audio_upload_events(student_id, created_at)").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_submissions_audio_expires " +
    "ON task_submissions(audio_expires_at)").run();
}
async function cleanupExpiredAudio(env) {
  await ensureAudioTaskSchema(env);
  const expired = await env.DB.prepare(
    "SELECT id FROM task_submissions WHERE audio_expires_at IS NOT NULL " +
    "AND audio_expires_at<=CURRENT_TIMESTAMP AND audio_deleted_at IS NULL").all();
  let deleted = 0;
  for (const row of expired.results || []) {
    await env.DB.prepare(
      "DELETE FROM submission_audio_chunks WHERE submission_id=?").bind(row.id).run();
    await env.DB.prepare(
      "UPDATE task_submissions SET audio_url=NULL,audio_size=NULL," +
      "audio_deleted_at=CURRENT_TIMESTAMP WHERE id=?").bind(row.id).run();
    deleted++;
  }
  await env.DB.prepare(
    "DELETE FROM audio_upload_events WHERE created_at<datetime('now','-2 days')").run();
  await cleanupAiCache(env);
  return deleted;
}
function decodeAudioBase64(value, maxBytes) {
  const max = maxBytes || AUDIO_MAX_BYTES;
  const clean = String(value || "").replace(/^data:[^;]+;base64,/, "")
    .replace(/\s/g, "");
  if (!clean || clean.length > Math.ceil(max * 4 / 3) + 8 ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(clean))
    return null;
  try {
    const bin = atob(clean);
    if (!bin.length || bin.length > max) return null;
    return { base64: clean, bytes: Uint8Array.from(bin, (c) => c.charCodeAt(0)) };
  } catch { return null; }
}
function audioMagicOk(bytes, mime) {
  const starts = (...vals) => vals.every((v, i) => bytes[i] === v);
  const ascii = (from, text) => [...text].every(
    (c, i) => bytes[from + i] === c.charCodeAt(0));
  if (mime === "audio/webm") return starts(0x1a, 0x45, 0xdf, 0xa3);
  if (mime === "audio/ogg") return ascii(0, "OggS");
  if (mime === "audio/mp4") return ascii(4, "ftyp");
  if (mime === "audio/mpeg") return ascii(0, "ID3") ||
    (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0);
  return false;
}
function detectAudioMime(bytes) {
  return AUDIO_MIMES.find((mime) => audioMagicOk(bytes, mime)) || "";
}
// Puerta previa a Workers AI: vacío/corrupto/>60 s nunca llega a Whisper
// ni consume cuota. La duración la manda el grabador (tope 60 s en UI) y
// el servidor además exige firma real del formato y tamaño acotado.
function validateAiAudio(value, mimeValue, durationValue) {
  const duration = Math.round(Number(durationValue) || 0);
  if (!duration || duration > AUDIO_MAX_SECONDS)
    return { error: "400: la grabación debe durar entre 1 y " +
      AUDIO_MAX_SECONDS + " segundos; graba otra más corta" };
  const decoded = decodeAudioBase64(value, 2 * 1024 * 1024);
  if (!decoded || decoded.bytes.length < 1024)
    return { error: "400: audio vacío, corrupto o demasiado grande; " +
      "graba de nuevo cerca del micrófono (máx. 1 minuto)" };
  const detected = detectAudioMime(decoded.bytes);
  const mime = String(mimeValue || "").split(";")[0].trim().toLowerCase();
  if (!detected || (mime && mime !== detected))
    return { error: "400: formato de audio no válido o corrupto; " +
      "graba desde el móvil en la página" };
  return { ...decoded, mime: detected, duration };
}
async function transcribeCached(env, bytes) {
  const hash = await sha256Hex(bytes);
  const hit = await aiCacheLookup(env, "transcript", [hash]);
  if (hit.value && hit.value.transcript)
    return { transcript: hit.value.transcript, cached: true, hash };
  const tr = await env.AI.run("@cf/openai/whisper", { audio: [...bytes] });
  const transcript = String(tr && tr.text || "").trim();
  if (transcript)
    await aiCacheStore(env, "transcript", hit.key, { transcript });
  return { transcript, cached: false, hash };
}

// ---- Test de nivel adaptativo v2 (21 tareas: 20 puntuables + 1 grabación) ----
// Público con anti-spam: registro con teléfono O Gmail, audio en D1 por
// trozos (sin R2), transcripción y borrador IA para Mo. La recomendación
// la confirma Mo en la primera conversación; la IA no promete 100%.
async function ensurePlacementSchema(env) {
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS placement_tests(" +
    "id INTEGER PRIMARY KEY AUTOINCREMENT, full_name TEXT NOT NULL," +
    "contact_type TEXT NOT NULL, phone TEXT, email TEXT," +
    "chosen_level TEXT, recommended_level TEXT, recommended_sublevel TEXT," +
    "score INTEGER, total INTEGER, skill_detail TEXT, answers TEXT," +
    "speaking_prompt TEXT, audio_mime TEXT, audio_size INTEGER," +
    "audio_duration INTEGER, transcript TEXT, ai_draft TEXT," +
    "student_id INTEGER, status TEXT DEFAULT 'pending'," +
    "created_at TEXT DEFAULT CURRENT_TIMESTAMP)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS placement_audio_chunks(" +
    "placement_id INTEGER NOT NULL, chunk_index INTEGER NOT NULL," +
    "data_base64 TEXT NOT NULL, PRIMARY KEY(placement_id, chunk_index))").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_placement_created " +
    "ON placement_tests(created_at)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS placement_readings(" +
    "id INTEGER PRIMARY KEY AUTOINCREMENT, placement_id INTEGER NOT NULL," +
    "student_id INTEGER, task INTEGER, band TEXT, stimulus TEXT," +
    "audio_mime TEXT, audio_size INTEGER, audio_duration INTEGER," +
    "transcript TEXT, match_pct INTEGER," +
    "created_at TEXT DEFAULT CURRENT_TIMESTAMP)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS placement_reading_chunks(" +
    "reading_id INTEGER NOT NULL, chunk_index INTEGER NOT NULL," +
    "data_base64 TEXT NOT NULL, PRIMARY KEY(reading_id, chunk_index))").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_placement_readings " +
    "ON placement_readings(placement_id)").run();
}
const PLACEMENT_SKILLS = ["Lectura","Vocabulario","Gramática","Escucha","Conversación"];
function placementName(v) {
  const name = String(v || "").trim().replace(/\s+/g, " ").slice(0, 80);
  return name.length >= 3 && /^[\p{L}][\p{L} .'-]*$/u.test(name) &&
    (name.match(/\p{L}/gu) || []).length >= 3 ? name : "";
}
function placementPhone(v) {
  const x = String(v || "").trim().replace(/[\s().-]/g, "");
  if (/^01[0125]\d{8}$/.test(x)) return "+20" + x.slice(1);
  if (/^\+201[0125]\d{8}$/.test(x)) return x;
  if (/^00201[0125]\d{8}$/.test(x)) return "+" + x.slice(2);
  if (/^\+[1-9]\d{7,14}$/.test(x)) return x;
  return "";
}
function placementGmail(v) {
  const email = String(v || "").trim().toLowerCase().slice(0, 160);
  return /^[a-z0-9](?:[a-z0-9._%+-]{4,62}[a-z0-9])?@(?:gmail|googlemail)\.com$/.test(email) &&
    !email.includes("..") ? email : "";
}
function placementResult(answers) {
  const bands = ["A1","A2","B1"], bySkill = {}, byBand = {};
  let score = 0;
  for (const a of answers) {
    bySkill[a.skill] = bySkill[a.skill] || [0,0];
    byBand[a.band] = byBand[a.band] || [0,0];
    bySkill[a.skill][1]++; byBand[a.band][1]++;
    if (a.correct) { score++; bySkill[a.skill][0]++; byBand[a.band][0]++; }
  }
  let level = "A1";
  for (const b of bands) {
    const v = byBand[b];
    if (v && v[1] >= 2 && v[0] / v[1] >= 0.5) level = b;
  }
  const v = byBand[level] || [0,1], pct = v[1] ? v[0] / v[1] : 0;
  const sub = level + "." + (pct < 0.4 ? "1" : pct < 0.8 ? "2" : "3");
  const detail = PLACEMENT_SKILLS.filter(k => bySkill[k])
    .map(k => k + ": " + bySkill[k][0] + "/" + bySkill[k][1]).join(" · ");
  const weak = PLACEMENT_SKILLS.filter(k => bySkill[k] && bySkill[k][0] / bySkill[k][1] < 0.6);
  const position = sub.endsWith(".1") ? "al principio del nivel"
    : sub.endsWith(".2") ? "en la mitad del nivel" : "al final del nivel";
  return { score, total: answers.length, level, sublevel: sub, detail, bySkill, byBand, weak, position };
}

async function activeStudent(env, payload) {
  const acc = await accessFor(env, payload);
  return acc.activeB11 ? { ...acc.student, level: "B1.1" } : null;
}

// ---- Búsqueda semántica (Vectorize) con alternativa en D1 ----
// Catálogo seguro: títulos y temas públicos de sesiones, expresiones y
// recursos. Sin respuestas ocultas, sin datos de alumnos, sin textos de
// libros. Si env.VECTORIZE existe (índice creado y enlazado), busca por
// significado con embeddings bge-m3 (multilingüe, 1024 dims, cosine).
// Si no, usa embeddings guardados en D1 (coseno en el Worker) y, si la
// cuota IA se agotó, búsqueda por palabras en D1. Nunca se rompe.
const SEARCH_CATALOG=[
 {id:"s1",type:"Sesión B1.1",title:"Sesión 1 · Anécdotas",url:"/sesiones/b1/b1-1/01/",desc:"Contar una anécdota: qué pasó, sorpresa, pretérito y había + participio.",kw:"anécdota historia pasado sorpresa accidente cuento حكاية قصة ماضي مفاجأة حصل"},
 {id:"s2",type:"Sesión B1.1",title:"Sesión 2 · Antes y ahora",url:"/sesiones/b1/b1-1/02/",desc:"Comparar antes y ahora: barrio, infancia, imperfecto y cambios.",kw:"antes ahora barrio infancia imperfecto cambio مقارنة زمان دلوقتي حي طفولة تغير"},
 {id:"s3",type:"Sesión B1.1",title:"Sesión 3 · Metas y sueños",url:"/sesiones/b1/b1-1/03/",desc:"Metas, sueños y planes: futuro, pienso, me gustaría, viajar y trabajar.",kw:"metas sueños futuro planes viaje trabajo objetivo حلم هدف مستقبل سفر شغل خطة"},
 {id:"s4",type:"Sesión B1.1",title:"Sesión 4 · ¿Qué harías tú?",url:"/sesiones/b1/b1-1/04/",desc:"Condicional: qué harías en una situación difícil, decisiones e hipótesis.",kw:"condicional haría decisión hipótesis situación لو كنت قرار افتراض ماذا تفعل"},
 {id:"s5",type:"Sesión B1.1",title:"Sesión 5 · Una oportunidad inesperada",url:"/sesiones/b1/b1-1/05/",desc:"Oportunidad de trabajo, entrevista y reacción ante una noticia inesperada.",kw:"oportunidad trabajo entrevista empleo noticia فرصة شغل مقابلة عمل خبر"},
 {id:"s6",type:"Sesión B1.1",title:"Sesión 6 · Quiero que…",url:"/sesiones/b1/b1-1/06/",desc:"Subjuntivo de deseo, petición y consejo: quiero que, pido que, dejo que.",kw:"quiero que subjuntivo deseo petición mudanza عايز اطلب رغبة نقل سكن"},
 {id:"s7",type:"Sesión B1.1",title:"Sesión 7 · Te recomiendo que…",url:"/sesiones/b1/b1-1/07/",desc:"Recomendar y aconsejar con subjuntivo: salud, estudio y vida diaria.",kw:"recomiendo aconsejo consejo salud médico نصيحة انصح صحة دكتور"},
 {id:"s8",type:"Sesión B1.1",title:"Sesión 8 · Mi evaluación B1.1",url:"/sesiones/b1/b1-1/08/",desc:"Evaluación del nivel B1.1: escucha, gramática, lectura y habla.",kw:"evaluación examen prueba nivel nota امتحان تقييم اختبار مستوى"},
 {id:"expr",type:"Expresiones",title:"Expresiones de la vida diaria",url:"/es/expresiones/",desc:"Expresiones reales para sonar natural: acuerdo, sorpresa, saludo y despedida.",kw:"expresiones frases acuerdo sorpresa saludo despedida تعبيرات كلام طبيعي موافقة سلام وداع"},
 {id:"expr-acuerdo",type:"Expresiones",title:"Expresiones · الموافقة والإعجاب",url:"/es/expresiones/",desc:"Decir que sí, estar de acuerdo y mostrar que algo te gusta.",kw:"acuerdo vale me gusta encanta موافقة إعجاب يعجبني تمام"},
 {id:"expr-sorpresa",type:"Expresiones",title:"Expresiones · التعجب والتطييب",url:"/es/expresiones/",desc:"Sorpresa, ánimo y consuelo en conversación real.",kw:"sorpresa ánimo consuelo vaya تعجب تطييب تشجيع مواساة"},
 {id:"expr-saludo",type:"Expresiones",title:"Expresiones · السؤال عن الحال والوداع",url:"/es/expresiones/",desc:"Saludar, preguntar cómo estás, invitar y despedirse.",kw:"saludo hola cómo estás invitación adiós سلام ازيك دعوة وداع"},
 {id:"videos",type:"Vídeos",title:"Vídeos · entrevistas reales",url:"/es/videos/",desc:"Entrevistas y conversaciones reales en español para escuchar y repetir.",kw:"vídeos entrevistas escucha conversación real فيديو مقابلة استماع محادثة"},
 {id:"metodo",type:"Método",title:"Método y repaso",url:"/metodo/",desc:"Cómo estudiar cada sesión y repasar en días separados para no olvidar.",kw:"método repaso estudiar memoria طريقة مذاكرة مراجعة نسيان"},
 {id:"test",type:"Nivel",title:"Test de nivel",url:"/es/test-nivel.html",desc:"Comprueba tu nivel A1, A2 o B1 con gramática, vocabulario, lectura y escucha.",kw:"test nivel examen a1 a2 b1 اختبار مستوى تحديد"},
 {id:"niveles",type:"Niveles",title:"Niveles A1 · A2 · B1",url:"/sesiones/",desc:"Nueve subniveles de A1.1 a B1.3; B1.1 publicado con 8 sesiones.",kw:"niveles curso a1 a2 b1 sesiones مستويات كورس جلسات"},
 {id:"recursos",type:"Recursos",title:"Centro de Recursos",url:"/recursos/",desc:"Material de sesiones, expresiones, vídeos y práctica con IA gratuita.",kw:"recursos material práctica ia موارد مواد تدريب"},
 {id:"biblioteca",type:"Recursos",title:"Biblioteca de Materiales",url:"/biblioteca/",desc:"Sesiones, recursos, expresiones y vídeos de tu grupo.",kw:"biblioteca materiales libros مكتبة مواد كتب"},
 /* swm-conversacion-search-visible-20261229: el envío sigue desactivado; la búsqueda no promete publicar ni hablar en vivo */
 {id:"comunidad",type:"Comunidad",title:"Comunidad de tu grupo",url:"/comunidad/",desc:"Lee los avances guardados de tu grupo. El envío de mensajes está desactivado por ahora.",kw:"conversación comunidad grupo avances leer محادثة مجتمع مجموعة تحديثات"},
 {id:"preguntas",type:"Ayuda",title:"Preguntas frecuentes",url:"/preguntas/",desc:"Clases por Zoom de 120 minutos, acceso, tareas y pagos.",kw:"preguntas zoom clase pago acceso أسئلة حصة دفع دخول"},
 {id:"tareas",type:"Tareas",title:"Mis tareas",url:"/mis-tareas/",desc:"Tus tareas de gramática y vocabulario, entregas y comentarios de Mo.",kw:"tareas gramática vocabulario entrega واجب مهام قواعد مفردات"},
 {id:"progreso",type:"Progreso",title:"Mi progreso",url:"/progreso/",desc:"Tu actividad, respuestas, notas y qué repasar.",kw:"progreso notas actividad errores تقدم درجات أخطاء نشاط"},
];

// ---- Workers KV: caché rápido SOLO de datos públicos ----
// Binding PUBLIC_CACHE (kv_namespaces sin id: Cloudflare lo aprovisiona
// solo al desplegar desde GitHub, sin paso de Mo en el panel y sin clave).
// Guarda únicamente: catálogo seguro de sesiones/expresiones/recursos,
// estructura pública de niveles y el número WhatsApp Business público.
// Nunca datos de alumnos, secretos, enlaces Zoom, plantillas ni respuestas
// ocultas. D1 sigue siendo la fuente de verdad: KV es solo caché con TTL
// y se invalida al cambiar el ajuste público. Si KV no está enlazado o no
// responde, cae a memoria del Worker (60 s) y después a D1/código, con el
// origen declarado en la respuesta (cache: "kv" | "memoria" | "d1").
const publicCacheMemory=new Map();
const PUBLIC_CACHE_MEMORY_MS=60*1000;
function publicCacheHash(text){
  let h=2166136261;
  for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619)}
  return (h>>>0).toString(16);
}
async function publicCacheGet(env,key,producer,ttlSeconds){
  const now=Date.now();
  const mem=publicCacheMemory.get(key);
  if(mem&&mem.exp>now) return {value:mem.value,cache:"memoria",kv:!!env.PUBLIC_CACHE};
  if(env.PUBLIC_CACHE){
    try{
      const hit=await env.PUBLIC_CACHE.get(key,"json");
      if(hit&&Object.prototype.hasOwnProperty.call(hit,"value")){
        publicCacheMemory.set(key,{value:hit.value,exp:now+PUBLIC_CACHE_MEMORY_MS});
        return {value:hit.value,cache:"kv",kv:true,updated_at:hit.updated_at||null};
      }
    }catch(e){/* cae a D1/código */}
  }
  const value=await producer();
  publicCacheMemory.set(key,{value,exp:now+PUBLIC_CACHE_MEMORY_MS});
  if(env.PUBLIC_CACHE){
    try{
      await env.PUBLIC_CACHE.put(key,JSON.stringify({value,
        updated_at:new Date(now).toISOString()}),
        {expirationTtl:Math.max(60,ttlSeconds||3600)});
      return {value,cache:"kv",kv:true,filled:true};
    }catch(e){/* memoria + D1 siguen sirviendo */}
  }
  return {value,cache:"d1",kv:!!env.PUBLIC_CACHE,
    aviso:"Workers KV aún no responde: caché de memoria del Worker y D1 como fuente."};
}
async function publicCachePut(env,key,value,ttlSeconds){
  publicCacheMemory.set(key,{value,exp:Date.now()+PUBLIC_CACHE_MEMORY_MS});
  if(!env.PUBLIC_CACHE) return false;
  try{
    await env.PUBLIC_CACHE.put(key,JSON.stringify({value,
      updated_at:new Date().toISOString()}),
      {expirationTtl:Math.max(60,ttlSeconds||3600)});
    return true;
  }catch(e){ return false; }
}
function publicCatalogValue(){
  return {entries:SEARCH_CATALOG.map(({kw,...rest})=>rest),
    sessions:SEARCH_CATALOG.filter(x=>x.type==="Sesión B1.1")
      .map(({kw,...rest})=>rest),
    expressions:SEARCH_CATALOG.filter(x=>x.type==="Expresiones")
      .map(({kw,...rest})=>rest)};
}
async function publicCatalogCache(env){
  const key="public:catalog:v1:"+publicCacheHash(JSON.stringify(SEARCH_CATALOG));
  return publicCacheGet(env,key,async()=>publicCatalogValue(),86400);
}
const PUBLIC_CONTACT_KEY="public:settings:contact:v1";
const PUBLIC_LEVELS_KEY="public:levels:v1";

async function ensureSearchSchema(env){
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS search_catalog("+
    "id TEXT PRIMARY KEY,type TEXT,title TEXT,url TEXT,desc TEXT,kw TEXT)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS search_embeddings("+
    "id TEXT PRIMARY KEY,vec TEXT,updated_at TEXT DEFAULT CURRENT_TIMESTAMP)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS search_usage("+
    "who TEXT NOT NULL,day TEXT NOT NULL,count INTEGER NOT NULL DEFAULT 0,"+
    "PRIMARY KEY(who,day))").run();
  const stmt=env.DB.prepare("INSERT INTO search_catalog(id,type,title,url,desc,kw) "+
    "VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET type=excluded.type,"+
    "title=excluded.title,url=excluded.url,desc=excluded.desc,kw=excluded.kw");
  await env.DB.batch(SEARCH_CATALOG.map(x=>stmt.bind(x.id,x.type,x.title,x.url,x.desc,x.kw)));
}
const SEARCH_LIMIT=60;
async function searchUsagePeek(env,who){
  await ensureSearchSchema(env);
  const day=cairoDay();
  const row=await env.DB.prepare("SELECT count FROM search_usage WHERE who=? AND day=?")
    .bind(who,day).first();
  const used=row?row.count:0;
  return {used,limit:SEARCH_LIMIT,day,remaining:Math.max(0,SEARCH_LIMIT-used)};
}
async function searchGate(env,who){
  await ensureSearchSchema(env);
  const day=cairoDay();
  const row=await env.DB.prepare(
    "INSERT INTO search_usage(who,day,count) VALUES(?,?,1) "+
    "ON CONFLICT(who,day) DO UPDATE SET count=count+1 "+
    "WHERE search_usage.count<? RETURNING count")
    .bind(who,day,SEARCH_LIMIT).first();
  if(!row){
    const peek=await searchUsagePeek(env,who);
    return {ok:false,used:peek.used,limit:SEARCH_LIMIT,day,remaining:0};
  }
  return {ok:true,used:row.count,limit:SEARCH_LIMIT,day,
    remaining:SEARCH_LIMIT-row.count};
}
async function embedTexts(env,texts){
  const r=await env.AI.run("@cf/baai/bge-m3",{text:texts});
  const data=(r&&r.data)||[];
  return data;
}
const cosine=(a,b)=>{let d=0,na=0,nb=0;const n=Math.min(a.length,b.length);
  for(let i=0;i<n;i++){d+=a[i]*b[i];na+=a[i]*a[i];nb+=b[i]*b[i]}
  return na&&nb?d/Math.sqrt(na*nb):0};
function keywordSearch(q){
  const norm=s=>String(s||"").toLowerCase().normalize("NFD")
    .replace(/[\u0300-\u036f]/g,"").replace(/[^\p{L}\p{N}\s]/gu," ");
  const toks=norm(q).split(/\s+/).filter(t=>t.length>1);
  return SEARCH_CATALOG.map(x=>{
    const hay=norm(x.title+" "+x.desc+" "+x.kw+" "+x.type);
    let score=0;for(const t of toks){if(hay.includes(t))score+=hay.split(t).length-1}
    return {...x,score};
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,8)
    .map(({kw,score,...rest})=>rest);
}
async function semanticSearch(env,q){
  // 1) Vectorize real si el índice está creado y enlazado.
  if(env.VECTORIZE&&env.AI){
    const qv=(await embedTexts(env,[q]))[0];
    if(qv){
      let hits=await env.VECTORIZE.query(qv,{topK:8,returnMetadata:"all"});
      if(!hits||!hits.matches||!hits.matches.length){
        // Índice vacío: se llena una vez con el catálogo seguro.
        const vecs=await embedTexts(env,SEARCH_CATALOG.map(x=>x.title+". "+x.desc+" "+x.kw));
        await env.VECTORIZE.upsert(SEARCH_CATALOG.map((x,i)=>({id:x.id,values:vecs[i],
          metadata:{type:x.type,title:x.title,url:x.url,desc:x.desc}})));
        hits=await env.VECTORIZE.query(qv,{topK:8,returnMetadata:"all"});
      }
      const out=(hits.matches||[]).filter(m=>m.metadata&&m.metadata.url)
        .map(m=>({id:m.id,type:m.metadata.type,title:m.metadata.title,
          url:m.metadata.url,desc:m.metadata.desc}));
      if(out.length) return {mode:"vectorize",results:out};
    }
  }
  // 2) Alternativa semántica en D1: embeddings del catálogo guardados una
  // vez; coseno en el Worker. Mismo significado, sin índice Vectorize.
  if(env.AI){
    const {results:rows}=await env.DB.prepare("SELECT id,vec FROM search_embeddings").all();
    let stored=new Map((rows||[]).map(r=>[r.id,JSON.parse(r.vec)]));
    if(stored.size<SEARCH_CATALOG.length){
      const vecs=await embedTexts(env,SEARCH_CATALOG.map(x=>x.title+". "+x.desc+" "+x.kw));
      const stmt=env.DB.prepare("INSERT INTO search_embeddings(id,vec) VALUES(?,?) "+
        "ON CONFLICT(id) DO UPDATE SET vec=excluded.vec,updated_at=CURRENT_TIMESTAMP");
      await env.DB.batch(SEARCH_CATALOG.map((x,i)=>stmt.bind(x.id,JSON.stringify(vecs[i]))));
      stored=new Map(SEARCH_CATALOG.map((x,i)=>[x.id,vecs[i]]));
    }
    const qv=(await embedTexts(env,[q]))[0];
    if(qv){
      const out=SEARCH_CATALOG.map(x=>({x,s:cosine(qv,stored.get(x.id)||[])}))
        .sort((a,b)=>b.s-a.s).slice(0,8)
        .map(({x})=>({id:x.id,type:x.type,title:x.title,url:x.url,desc:x.desc}));
      return {mode:"semantica-d1",results:out};
    }
  }
  return null;
}


// ---- AI Search: asistente de preguntas sobre el catálogo seguro ----
// Binding ai_search_namespaces al namespace de Mo "spanish-with-mo";
// instancia "broken-art-8512" creada por Mo en el panel. Sin clave: el
// binding basta y el Worker sube/indexa solo el catálogo seguro con la
// Items API (items.upload), sin que Mo tenga que usar Upload files.
// Si AI Search aún procesa o se agota la cuota gratuita mensual (1k
// consultas semánticas en la foto del panel), cae a la búsqueda
// semántica D1/Vectorize y a palabras, con aviso claro.
// Respuesta solo desde fuentes del catálogo seguro.
const AI_SEARCH_NAMESPACE="spanish-with-mo";
const AI_SEARCH_INSTANCE="broken-art-8512";
const AI_SEARCH_MONTH_CAP=900; // margen bajo las 1k consultas gratuitas/mes
const AI_SEARCH_CATALOG_KEY="ai_search_catalog_v1";
function aiSearchCatalogHash(){
  const text=JSON.stringify(SEARCH_CATALOG);let h=2166136261;
  for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619)}
  return (h>>>0).toString(16);
}
function aiSearchCatalogMarkdown(x){
  return "# "+x.title+"\n\nID: "+x.id+"\nTipo: "+x.type+
    "\nRuta: "+x.url+"\n\n"+x.desc+"\n\nPalabras clave: "+x.kw+"\n";
}
async function aiSearchCatalogMarker(env){
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS settings("+
    "key TEXT PRIMARY KEY,value TEXT,updated_at TEXT DEFAULT CURRENT_TIMESTAMP)").run();
  const row=await env.DB.prepare("SELECT value FROM settings WHERE key=?")
    .bind(AI_SEARCH_CATALOG_KEY).first();
  try{return row?JSON.parse(row.value||"{}"):null}catch(e){return null}
}
async function saveAiSearchCatalogMarker(env,marker){
  await env.DB.prepare("INSERT INTO settings(key,value,updated_at) VALUES(?,?,CURRENT_TIMESTAMP) "+
    "ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=CURRENT_TIMESTAMP")
    .bind(AI_SEARCH_CATALOG_KEY,JSON.stringify(marker)).run();
}
function aiSearchCatalogSummary(items,marker){
  const counts={};let chunks=0;
  for(const item of items||[]){
    const st=String(item.status||"unknown");counts[st]=(counts[st]||0)+1;
    chunks+=Number(item.chunks_count||0);
  }
  const completed=counts.completed||0;
  return {namespace:AI_SEARCH_NAMESPACE,instance:AI_SEARCH_INSTANCE,
    catalog_entries:SEARCH_CATALOG.length,indexed_items:completed,
    indexed_chunks:chunks,total_items:(items||[]).length,counts,
    status:completed>=SEARCH_CATALOG.length?"completed":
      ((counts.queued||0)+(counts.running||0)>0?"processing":
      (completed>0?"partial":"pending")),
    hash:aiSearchCatalogHash(),marker:marker||null};
}
async function ensureAiSearchCatalog(env,force=false){
  if(!env.AI_SEARCH) return {ok:false,error:"AI Search no está enlazado",
    namespace:AI_SEARCH_NAMESPACE,instance:AI_SEARCH_INSTANCE,
    catalog_entries:SEARCH_CATALOG.length,indexed_items:0,status:"unavailable"};
  const hash=aiSearchCatalogHash();
  let marker=await aiSearchCatalogMarker(env);
  const now=Date.now();
  // Idempotente: si esta versión ya terminó, no se vuelve a subir en cada
  // health/pregunta. Si falló hace poco, se espera para no martillar la API.
  if(!force&&marker&&marker.hash===hash&&marker.status==="completed")
    return {ok:true,namespace:AI_SEARCH_NAMESPACE,instance:AI_SEARCH_INSTANCE,
      catalog_entries:SEARCH_CATALOG.length,
      indexed_items:marker.indexed_items||SEARCH_CATALOG.length,
      indexed_chunks:marker.indexed_chunks||0,
      total_items:marker.total_items||SEARCH_CATALOG.length,
      counts:marker.counts||{completed:SEARCH_CATALOG.length},
      status:"completed",hash,marker,cached:true};
  if(!force&&marker&&marker.hash===hash&&marker.status==="error"&&
      now-Number(marker.attempted_at||0)<10*60*1000)
    return {ok:false,error:marker.error||"AI Search no respondió",
      namespace:AI_SEARCH_NAMESPACE,instance:AI_SEARCH_INSTANCE,
      catalog_entries:SEARCH_CATALOG.length,indexed_items:marker.indexed_items||0,
      status:"error",cached:true,marker};
  const inst=env.AI_SEARCH.get(AI_SEARCH_INSTANCE);
  try{
    const listed=await inst.items.list({page:1,per_page:50,search:"swm-catalog-"});
    let items=(listed&&listed.result)||[];
    const byKey=new Map(items.map(x=>[String(x.key||""),x]));
    const needsUpload=SEARCH_CATALOG.filter(x=>{
      const item=byKey.get("swm-catalog-"+x.id+".md");
      return force||!marker||marker.hash!==hash||!item||
        ["error","skipped","outdated"].includes(String(item.status||""));
    });
    if(needsUpload.length){
      const uploads=await Promise.allSettled(needsUpload.map(x=>
        inst.items.upload("swm-catalog-"+x.id+".md",aiSearchCatalogMarkdown(x))));
      const failed=uploads.filter(x=>x.status==="rejected");
      if(failed.length===uploads.length)
        throw new Error(String(failed[0].reason&&failed[0].reason.message||
          failed[0].reason||"upload rechazado").slice(0,240));
      const relisted=await inst.items.list({page:1,per_page:50,search:"swm-catalog-"});
      items=(relisted&&relisted.result)||items;
    }
    const summary=aiSearchCatalogSummary(items,marker);
    marker={hash,status:summary.status,indexed_items:summary.indexed_items,
      indexed_chunks:summary.indexed_chunks,total_items:summary.total_items,
      counts:summary.counts,attempted_at:now,updated_at:new Date(now).toISOString()};
    await saveAiSearchCatalogMarker(env,marker);
    return {ok:summary.status!=="error",...summary,marker,
      uploaded:needsUpload.length};
  }catch(e){
    const error=String(e&&e.message||e).slice(0,240);
    marker={hash,status:"error",error,indexed_items:marker&&marker.indexed_items||0,
      attempted_at:now,updated_at:new Date(now).toISOString()};
    try{await saveAiSearchCatalogMarker(env,marker)}catch(_e){}
    return {ok:false,error,namespace:AI_SEARCH_NAMESPACE,
      instance:AI_SEARCH_INSTANCE,catalog_entries:SEARCH_CATALOG.length,
      indexed_items:marker.indexed_items,status:"error",marker};
  }
}
async function aiSearchMonthUsed(env){
  await ensureAiSchema(env);
  const month=new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"}).slice(0,7);
  const row=await env.DB.prepare(
    "SELECT COALESCE(SUM(count),0) AS n FROM ai_usage WHERE tool='ask' AND substr(day,1,7)=?")
    .bind(month).first();
  return row?Number(row.n||0):0;
}
async function aiSearchAsk(env,q){
  if(!env.AI_SEARCH) return null;
  if(await aiSearchMonthUsed(env)>=AI_SEARCH_MONTH_CAP) return null;
  await ensureAiSearchCatalog(env);
  const inst=env.AI_SEARCH.get(AI_SEARCH_INSTANCE);
  const r=await inst.search({query:q,
    ai_search_options:{retrieval:{max_num_results:5}}});
  const chunks=(r&&r.chunks)||[];
  const seen=new Set(),sources=[];
  for(const c of chunks){
    const text=String((c&&c.text)||"");
    const key=String((c&&c.item&&c.item.key)||"").replace(/^swm-catalog-/,"").replace(/\.md$/,"");
    const idMatch=text.match(/\bID:\s*([a-z0-9-]+)/i);
    const hit=SEARCH_CATALOG.find(x=>x.id===key)||
      SEARCH_CATALOG.find(x=>idMatch&&x.id===idMatch[1].toLowerCase())||
      SEARCH_CATALOG.find(x=>text.includes(x.url))||
      SEARCH_CATALOG.find(x=>text.includes(x.title));
    if(hit&&!seen.has(hit.id)){seen.add(hit.id);
      sources.push({id:hit.id,type:hit.type,title:hit.title,url:hit.url,desc:hit.desc});}
  }
  return sources.length?{mode:"ai-search",results:sources}:null;
}
function extractiveAnswer(q,sources){
  if(!sources.length) return "No encontré eso en el contenido seguro del sitio. "+
    "Pregúntale a Mo en clase o por WhatsApp.";
  const top=sources[0];
  return "Lo más cercano en Spanish with Mo es «"+top.title+"»: "+top.desc+
    " Abre la fuente de abajo y practica ahí.";
}
async function groundedAnswer(env,q,sources){
  const fallback=extractiveAnswer(q,sources);
  if(!env.AI||!sources.length) return fallback;
  try{
    const ctx=sources.map((x,i)=>(i+1)+". "+x.title+" — "+x.desc+" ("+x.url+")").join("\n");
    const out=await aiText(env,
      "Eres el asistente de Spanish with Mo para alumnos egipcios. Responde SOLO con "+
      "las fuentes numeradas de abajo; no inventes sesiones, reglas ni datos. Si las "+
      "fuentes no responden, dilo y sugiere preguntar a Mo. Responde en el idioma de "+
      "la pregunta (árabe egipcio claro si pregunta en árabe, español simple si en "+
      "español), máximo 90 palabras, y termina indicando la fuente principal por su título.\n"+
      "Pregunta: "+q+"\nFuentes:\n"+ctx,320);
    return out||fallback;
  }catch(e){ return fallback; }
}

async function api(request, env, url) {
  // D81 causa raiz captura owner: en Preview sin binding D1, este 503
  // tumbaba tambien /api/access-cookie, aunque confirmar la sesion del
  // owner no necesita D1 (roleFor/accessFor son DB-safe). Resultado:
  // dest null y la frase ambigua tras entrar bien. Las rutas DB-safe
  // siguen; el resto sigue 503 honesto con codigo.
  if (!env.DB && !["/api/health","/api/auth-mode","/api/access-cookie","/api/access-request"].includes(url.pathname))
    return json({ ok: false, code: "db_unavailable",
      error: "503: D1 no conectada (falta binding DB)" }, 503);
  if (url.pathname === "/api/health") {
    const hp = await verifyFirebaseToken(request).catch(()=>null);
    if (!hp || !identityVerified(hp) || !isTeacher(env, hp))
      return json({ ok: true, service: "Spanish with Mo" });
    await ensureFeatureSchema(env);
    await ensureReviewSchema(env);
    await ensureStudentNotifSchema(env);
    await ensureAiSchema(env);
    await ensureSearchSchema(env);
    await ensureAgentSchema(env);
    const audioExpiredDeleted = await cleanupExpiredAudio(env);
    const tables = ["groups", "students", "class_sessions", "attendance",
      "tasks", "task_submissions", "progress_evaluations",
      "notifications", "community_posts", "session_activity", "student_mistakes", "student_feedback", "student_notifications", "ai_usage", "ai_response_cache", "search_usage", "agent_runs", "submission_audio_chunks"];
    const counts = {};
    for (const t of tables) {
      const row = await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${t}`).first();
      counts[t] = row ? row.n : 0;
    }
    const aiSearchCatalog=await ensureAiSearchCatalog(env);
    const publicCache=await publicCatalogCache(env).catch(e=>({cache:"d1",kv:!!env.PUBLIC_CACHE,error:String(e&&e.message||e).slice(0,160)}));
    return json({ ok: true, db: "spanish-dp", chat_rooms: !!env.CHAT_ROOMS, workers_ai: !!env.AI, vectorize: !!env.VECTORIZE, ai_search: !!env.AI_SEARCH, ai_search_namespace: AI_SEARCH_NAMESPACE, ai_search_instance: AI_SEARCH_INSTANCE, ai_search_catalog: aiSearchCatalog, agent: true, agent_tracing: "d1", audio_storage: "d1-chunks",
      analytics_engine: !!env.ANALYTICS, analytics_dataset: ANALYTICS_DATASET,
      workers_kv: !!env.PUBLIC_CACHE, image_transformations: "workers.dev-url", image_transformations_free_month: 5000, image_transformations_origins: ["i.ytimg.com"],
      public_cache: { binding: "PUBLIC_CACHE", cache: publicCache.cache,
        kv: !!publicCache.kv, catalog_entries: SEARCH_CATALOG.length,
        aviso: publicCache.aviso||null, error: publicCache.error||null },
      ai_limits: {...AI_LIMITS,search:SEARCH_LIMIT},
      ai_cache: "d1-hash", ai_search_month_cap: AI_SEARCH_MONTH_CAP,
      audio_limits: { seconds: AUDIO_MAX_SECONDS, bytes: AUDIO_MAX_BYTES,
        daily: AUDIO_DAILY_LIMIT, retention_days: 40 },
      audio_expired_deleted: audioExpiredDeleted, counts });
  }
  if (url.pathname === "/api/levels") {
    // Estructura de todo el sitio: 12 subniveles A1.1–B2.3, sin C1/C2.
    // Solo B1.1 está activo; el resto sigue Próximamente hasta construirlo
    // uno a uno con recursos y medición contra la Sesión 6. Marketing hasta B1.
    const cached=await publicCacheGet(env,PUBLIC_LEVELS_KEY,async()=>{
      const subs = ["A1.1","A1.2","A1.3","A2.1","A2.2","A2.3",
        "B1.1","B1.2","B1.3","B2.1","B2.2","B2.3"];
      return { marketing_hasta: "B1", subniveles: subs.map((s) => ({
        subnivel: s, nivel: s.slice(0, 2),
        estado: s === "B1.1" ? "activo" : "proximamente",
      })) };
    },86400);
    return json({ ok: true, cache: cached.cache, kv: cached.kv, ...cached.value });
  }

  if (url.pathname === "/api/placement" && request.method === "POST") {
    const b = await request.json().catch(() => ({}));
    if (String(b.website || "").trim())
      return json({ ok: true, message: "Resultado recibido." });
    const full_name = placementName(b.full_name || b.name);
    const rawEmail = String(b.email || "").trim();
    const rawPhone = String(b.phone || b.whatsapp || "").trim();
    const email = rawEmail ? placementGmail(rawEmail) : "";
    const phone = rawPhone ? placementPhone(rawPhone) : "";
    const contact_type = rawEmail ? "gmail" : "phone";
    const chosen = ["A1","A2","B1","Conversación","No sé"].includes(b.chosen_level)
      ? b.chosen_level : "No sé";
    const answers = Array.isArray(b.answers) ? b.answers.slice(0, 25).map((a, i) => ({
      task: Math.max(1, Math.min(25, Number(a && a.task) || i + 1)),
      skill: PLACEMENT_SKILLS.includes(a && a.skill) ? a.skill : null,
      band: ["A1","A2","B1"].includes(a && a.band) ? a.band : null,
      correct: !!(a && a.correct), points: a && a.correct ? 1 : 0,
      question: String(a && a.question || "").slice(0, 300),
      stimulus: String(a && a.stimulus || "").slice(0, 500),
      selected: String(a && a.selected || "Sin respuesta").slice(0, 500),
      correct_answer: String(a && a.correct_answer || "").slice(0, 500),
      repeat: String(a && a.repeat || "").slice(0, 500) || undefined,
      reading_recorded: !!(a && a.reading_recorded),
      reading_skipped: !!(a && a.reading_skipped),
      reading_duration: Math.max(0, Math.min(30, Number(a && a.reading_duration) || 0)),
      reading_transcript: String(a && a.reading_transcript || "").slice(0, 500),
      reading_match: a && a.reading_match != null
        ? Math.max(0, Math.min(1, Number(a.reading_match) || 0)) : null,
    })).filter(a => a.skill && a.band) : [];
    if (!full_name) return json({ ok:false, field:"name",
      error:"Error: escribe tu nombre real con letras (mínimo 3 letras)." }, 400);
    if (!rawEmail && !rawPhone) return json({ ok:false, field:"phone",
      error:"Error: escribe tu teléfono o tu Gmail (uno de los dos)." }, 400);
    if (rawPhone && !phone) return json({ ok:false, field:"phone",
      error:"Error: teléfono no válido. Escribe un móvil egipcio correcto, por ejemplo 01012345678, o un número internacional con + y código de país." }, 400);
    if (rawEmail && !email) return json({ ok:false, field:"gmail",
      error:"Error: Gmail no válido. Debe terminar en @gmail.com; revisa cada letra o elige teléfono." }, 400);
    if (answers.length < 18 || answers.length > 24)
      return json({ ok:false, error:"Completa las 20 tareas antes de enviar" }, 400);
    const audio = validateAiAudio(b.audio_base64, b.audio_mime, b.audio_duration);
    if (audio.error) return json({ ok:false, error:audio.error }, 400);
    const readingsIn = Array.isArray(b.readings) ? b.readings.slice(0, 5) : [];
    const readings = [];
    for (const rd of readingsIn) {
      const ra = validateAiAudio(rd && rd.audio_base64, rd && rd.audio_mime,
        rd && rd.audio_duration);
      if (ra.error) continue; // una lectura corrupta no bloquea el test
      readings.push({
        task: Math.max(1, Math.min(25, Number(rd.task) || readings.length + 1)),
        band: ["A1","A2","B1"].includes(rd.band) ? rd.band : null,
        stimulus: String(rd.stimulus || "").slice(0, 500),
        transcript: String(rd.transcript || "").slice(0, 500),
        match_pct: rd.match != null
          ? Math.round(Math.max(0, Math.min(1, Number(rd.match) || 0)) * 100) : null,
        audio: ra,
      });
    }
    await ensurePlacementSchema(env);
    const recent = await env.DB.prepare(
      "SELECT COUNT(*) AS n FROM placement_tests WHERE created_at>datetime('now','-1 day') " +
      "AND ((?<>'' AND lower(email)=lower(?)) OR (?<>'' AND phone=?))")
      .bind(email, email, phone, phone).first();
    if (recent && recent.n >= 5)
      return json({ ok:false, error:"429: ya recibimos tu test hoy; Mo te contacta" }, 429);
    const res = placementResult(answers);
    const prompt = String(b.speaking_prompt || "").slice(0, 300);
    let transcript = "", draft = "";
    if (env.AI) {
      try { transcript = (await transcribeCached(env, audio.bytes)).transcript || ""; }
      catch (e) { transcript = ""; }
      if (transcript) {
        try {
          draft = await aiText(env,
            "Eres Mo, profesor de español para egipcios. Borrador SOLO para el profesor, " +
            "sin nota final y sin prometer exactitud. Test adaptativo: nivel recomendado " +
            res.sublevel + ", aciertos " + res.score + "/" + res.total + ", detalle " +
            res.detail + ". Transcripción de su grabación (puede tener errores): «" +
            transcript.slice(0, 1500) + "». Escribe en español simple, máximo 6 líneas: " +
            "qué se entiende de su habla, 2 errores probables, y qué confirmar en la " +
            "primera conversación.", 350);
        } catch (e) { draft = ""; }
      }
    }
    if (!draft) draft = "Borrador IA no disponible: escucha la grabación y confirma el nivel " +
      res.sublevel + " en la primera conversación. Detalle: " + res.detail + ".";
    const fluWords = transcript ? transcript.trim().split(/\s+/).filter(Boolean).length : 0;
    const fluWpm = fluWords && audio.duration ? Math.round(fluWords / audio.duration * 60) : 0;
    const fluency = fluWords ? { words: fluWords, wpm: fluWpm,
      label: fluWpm < 50 ? "en construcción" : fluWpm < 90 ? "en desarrollo"
        : fluWpm < 130 ? "fluida para tu nivel" : "muy fluida" } : null;
    if (fluency) res.detail += " · Fluidez: " + fluency.label + " (" + fluWpm + " ppm)";
    if (res.weak && res.weak.length) res.detail += " · A reforzar: " + res.weak.join(", ");
    let studentId = null, studentCreated = false;
    try {
      await ensureFeatureSchema(env);
      const prev = email ? await studentByEmail(env, email)
        : await env.DB.prepare(
          "SELECT id FROM students WHERE replace(replace(replace(phone,' ',''),'-',''),'(','') IN (?,?,?) ORDER BY id DESC")
          .bind(phone, phone.replace(/^\+20/, "0"), phone.replace(/^\+/, "00")).first();
      if (prev) {
        // Público sin verificar: no se toca ni se enlaza una cuenta existente.
        studentId = null;
      } else {
        const ins = await env.DB.prepare(
          "INSERT INTO students(full_name,email,phone,level,status,assessment_level," +
          "assessment_score,assessment_total,assessment_detail,suggested_level,request_source,requested_at) " +
          "VALUES(?,?,?,?, 'pending',?,?,?,?,?,'test-nivel',CURRENT_TIMESTAMP)")
          .bind(full_name, email || null, phone || null, res.sublevel, res.level,
            res.score, res.total, res.detail, res.sublevel).run();
        studentId = ins.meta && ins.meta.last_row_id || null;
        studentCreated = !!studentId;
      }
    } catch (e) { studentId = null; }
    const ins = await env.DB.prepare(
      "INSERT INTO placement_tests(full_name,contact_type,phone,email,chosen_level," +
      "recommended_level,recommended_sublevel,score,total,skill_detail,answers," +
      "speaking_prompt,audio_mime,audio_size,audio_duration,transcript,ai_draft,student_id) " +
      "VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)")
      .bind(full_name, contact_type, phone || null, email || null, chosen,
        res.level, res.sublevel, res.score, res.total, res.detail,
        JSON.stringify(answers), prompt, audio.mime, audio.bytes.length,
        audio.duration, transcript || null, draft, studentId).run();
    const pid = ins.meta && ins.meta.last_row_id;
    const CH = 180000;
    for (let i = 0, k = 0; i < audio.base64.length; i += CH, k++) {
      await env.DB.prepare(
        "INSERT INTO placement_audio_chunks(placement_id,chunk_index,data_base64) VALUES(?,?,?)")
        .bind(pid, k, audio.base64.slice(i, i + CH)).run();
    }
    for (const rd of readings) {
      const rins = await env.DB.prepare(
        "INSERT INTO placement_readings(placement_id,student_id,task,band," +
        "stimulus,audio_mime,audio_size,audio_duration,transcript,match_pct) " +
        "VALUES(?,?,?,?,?,?,?,?,?,?)")
        .bind(pid, studentId, rd.task, rd.band, rd.stimulus, rd.audio.mime,
          rd.audio.bytes.length, rd.audio.duration, rd.transcript || null,
          rd.match_pct).run();
      const rid = rins.meta && rins.meta.last_row_id;
      for (let i = 0, k = 0; i < rd.audio.base64.length; i += CH, k++) {
        await env.DB.prepare(
          "INSERT INTO placement_reading_chunks(reading_id,chunk_index,data_base64) VALUES(?,?,?)")
          .bind(rid, k, rd.audio.base64.slice(i, i + CH)).run();
      }
    }
    const wrongCount = answers.filter(a => !a.correct).length;
    await notifyTeacher(env, "test-nivel",
      (studentCreated ? "Nuevo alumno registrado: " : "Nuevo test de nivel: ") + full_name,
      res.sublevel + " · " + res.score + "/" + res.total + " puntos · " +
      wrongCount + " errores · " + readings.length + " lecturas grabadas · " + res.detail + " · contacto: " + (email || phone) +
      " · seguimiento en Gestión de alumnos → Tests de nivel", studentId);
    try { await track(env, "placement", res.sublevel); } catch (e) {}
    return json({ ok:true, id:pid, student_id:studentId, student_created:studentCreated, level:res.level, sublevel:res.sublevel,
      score:res.score, total:res.total, detail:res.detail,
      position:res.position, weak:res.weak, fluency,
      transcript: transcript || null,
      readings_saved: readings.length,
      message:"Guardado en D1 ✓ Mo escucha tu grabación y tus lecturas y confirma tu nivel en la primera conversación." }, 201);
  }

  if (url.pathname === "/api/auth-mode" && request.method === "GET") {
    // Solo dice si ese correo entra como staff (contraseña) o alumno
    // (enlace/SMS). No devuelve rol ni grupos. D18: sin uso cross-site y
    // con límite por IP+correo en este isolate; el oráculo en sí es
    // decisión de Mohamed (revelar contraseña solo a staff conocido).
    if (request.headers.get("sec-fetch-site") === "cross-site")
      return json({ ok:false, staff:false }, 403);
    const email=normEmail(url.searchParams.get("email")||"");
    const ip=request.headers.get("cf-connecting-ip") ||
      (request.headers.get("x-forwarded-for")||"").split(",")[0].trim() || "unknown";
    const hitKey=ip+"|"+email, nowMs=Date.now();
    if (authModeHits.size>5000)
      for (const [k,v] of authModeHits) if (nowMs-v.start>60000) authModeHits.delete(k);
    const hit=authModeHits.get(hitKey);
    if (!hit || nowMs-hit.start>60000) authModeHits.set(hitKey,{start:nowMs,count:1});
    else if (++hit.count>20) return json({ ok:false, staff:false }, 429);
    if(OWNER_EMAILS.includes(email)) return json({ok:true,staff:true});
    await ensureStaffRoles(env).catch(()=>{});
    const row=email&&env.DB?await env.DB.prepare(
      "SELECT role,active FROM staff_roles WHERE email=?").bind(email).first().catch(()=>null):null;
    return json({ok:true,staff:!!(row&&row.active&&["teacher","assistant"].includes(row.role))});
  }
  if (url.pathname === "/api/access-request" && request.method !== "POST")
    return json({ ok: false, code: "method_not_allowed",
      error: "Método no permitido" }, 405);
  if (url.pathname === "/api/access-request" && request.method === "POST") {
    if (!env.DB) return json({ ok: false, code: "db_unavailable",
      error: "503: D1 no conectada (falta binding DB)" }, 503);
    // Solicitud de acceso del alumno: nombre, correo, teléfono, nivel.
    // Se guarda en D1 con estado pending; Mohamed aprueba desde el panel.
    const b = await request.json().catch(() => ({}));
    if (b.website) return json({ ok: true, status: "pending",
      message: "Solicitud recibida. Mo la revisa y te activa el acceso." });
    const email = normEmail(String(b.email || "").trim().slice(0, 160));
    // Request access (referencia Manus): solo correo + mensaje opcional,
    // sin crear cuenta. El flujo completo (nombre/teléfono/nivel) sigue igual.
    const simple = b.request_access === true || (!b.full_name && !b.name && !b.phone && !b.telefono);
    const message = String(b.message || b.mensaje || "").trim().slice(0, 1000);
    const full_name = String(b.full_name || b.name || "").trim().slice(0, 120) ||
      (simple ? email.split("@")[0].slice(0, 120) : "");
    const phone = String(b.phone || b.telefono || "").replace(/[^0-9+]/g, "").slice(0, 20);
    const level = normLevel(b.level || "B1.1").slice(0, 10);
    const LEVELS = ["A1.1","A1.2","A1.3","A2.1","A2.2","A2.3","B1.1","B1.2","B1.3","B2.1","B2.2","B2.3"];
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return json({ ok: false, code: "invalid_email", error: "Escribe un correo válido" }, 400);
    if (!full_name) return json({ ok: false, code: "missing_name", error: "Falta tu nombre" }, 400);
    if (!simple && phone.replace(/\D/g, "").length < 8)
      return json({ ok: false, code: "invalid_phone", error: "Teléfono no válido (mínimo 8 números)" }, 400);
    if (!LEVELS.includes(level))
      return json({ ok: false, code: "invalid_level", error: "Nivel no válido (A1.1–B2.3)" }, 400);
    await ensureReservaSchema(env);
    const cols = await env.DB.prepare("PRAGMA table_info(students)").all();
    const hasPhone = (cols.results || []).some((c) => c.name === "phone");
    const prev = await studentByEmail(env, email);
    if (prev) {
      // Ya existe: nunca se reactiva solo ni se crea otra cuenta. Si sigue
      // pending se guarda su mensaje nuevo y Mo recibe el aviso otra vez.
      if (String(prev.status || "") === "pending") {
        try { await env.DB.prepare(
          "UPDATE students SET access_message=?, request_source='request-access', " +
          "requested_at=CURRENT_TIMESTAMP WHERE id=?").bind(message || null, prev.id).run(); }
        catch (e) { /* columna nueva: el aviso lleva el mensaje igual */ }
        await notifyTeacher(env, "solicitud", "Solicitud de acceso (otra vez)",
          email + (message ? " — «" + message + "»" : ""), prev.id);
      }
      return json({ ok: true, status: "pending",
        message: "Solicitud recibida. Mo la revisa y te activa el acceso." });
    }
    let ins;
    try {
      ins = await env.DB.prepare(
        "INSERT INTO students(full_name,email,phone,level,status,access_message," +
        "request_source,requested_at) VALUES(?,?,?,?, 'pending',?,'request-access',CURRENT_TIMESTAMP)")
        .bind(full_name, email, phone || null, level, message || null).run();
    } catch (e) {
      ins = hasPhone
        ? await env.DB.prepare(
          "INSERT INTO students(full_name,email,phone,level,status) VALUES(?,?,?,?,'pending')")
          .bind(full_name, email, phone, level).run()
        : await env.DB.prepare(
          "INSERT INTO students(full_name,email,level,status) VALUES(?,?,?,'pending')")
          .bind(full_name, email, level).run();
    }
    await notifyTeacher(env, "solicitud", "Nueva solicitud de acceso",
      email + (message ? " — «" + message + "»" : " · " + level), ins.meta.last_row_id);
    return json({ ok: true, status: "pending", phone_saved: hasPhone,
      message: "Solicitud recibida. Mo la revisa y te activa el acceso." }, 201);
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
    const email = normEmail(String(b.email || b.correo || "").trim().slice(0, 160));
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
    await ensureFeatureSchema(env);
    const suggested = suggestedLevel(PROGRAMS[program], aScore, aTotal);
    if (!schema) return json({ ok: false, error: "503: faltan columnas en D1; " +
      "en Cloudflare → D1 → spanish-dp → Console ejecuta: " +
      "ALTER TABLE students ADD COLUMN age INTEGER; (y program, spanish_level, " +
      "assessment_level, assessment_score, assessment_total, assessment_detail, " +
      "request_source, requested_at, phone)" }, 503);
    const prev = await studentByEmail(env, email);
    const vals = [full_name, phone, age, program, spanish_level,
      aLevel, aScore, aTotal, aDetail];
    if (prev)
      return json({ ok: true, status: "pending", suggested_level: suggested,
        message: "Solicitud recibida. Mo revisa tu perfil y te activa el acceso a tu grupo." });
    await env.DB.prepare(
      "INSERT INTO students(full_name,email,phone,age,program,spanish_level," +
      "assessment_level,assessment_score,assessment_total,assessment_detail," +
      "level,title,status,request_source,requested_at,suggested_level) " +
      "VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,'pending','reserva',CURRENT_TIMESTAMP,?)")
      .bind(full_name, email, ...vals.slice(1), PROGRAMS[program], program, suggested)
      .run().then(async (r) => {
        await notifyTeacher(env, aLevel ? "evaluacion" : "solicitud",
          aLevel ? "Nuevo alumno con evaluación rápida" : "Nueva solicitud de reserva",
          full_name + " · " + program + (aLevel
            ? " · " + aScore + "/" + aTotal + " · sugerido " + suggested : ""),
          r.meta.last_row_id);
      });
    return json({ ok: true, status: "pending", suggested_level: suggested,
      message: "Solicitud enviada. Mo revisa tu perfil y te activa el acceso a tu grupo." }, 201);
  }

  if (url.pathname === "/api/chat/ws") {
    return messagingDisabled();
    if ((request.headers.get("upgrade") || "").toLowerCase() !== "websocket")
      return json({ ok: false, error: "426: esta ruta es WebSocket" }, 426);
    if (!env.CHAT_ROOMS)
      return json({ ok: false, error: "503: salas de chat no activadas (binding CHAT_ROOMS)" }, 503);
    await ensureChatSchema(env);
    const ticket = url.searchParams.get("ticket") || "";
    if (!ticket) return json({ ok: false, error: "401: falta la entrada de la sala" }, 401);
    const hash = await sha256hex(ticket);
    const row = await env.DB.prepare("SELECT * FROM chat_tickets WHERE hash=?")
      .bind(hash).first();
    await env.DB.prepare("DELETE FROM chat_tickets WHERE hash=?").bind(hash).run();
    if (!row || row.expires_at < Date.now())
      return json({ ok: false, error: "401: entrada caducada; vuelve a entrar a la sala" }, 401);
    const stub = env.CHAT_ROOMS.get(env.CHAT_ROOMS.idFromName("grupo-" + row.group_id));
    const headers = new Headers(request.headers);
    headers.set("x-chat-name", encodeURIComponent(row.display_name || "Estudiante"));
    headers.set("x-chat-teacher", row.is_teacher ? "1" : "0");
    headers.set("x-chat-room", encodeURIComponent(row.group_name || "Tu grupo"));
    return stub.fetch(new Request(request.url, { headers }));
  }
  if (url.pathname === "/api/public/catalog" && request.method === "GET") {
    // Catálogo público seguro (sesiones, expresiones, recursos) servido
    // desde Workers KV; sin respuestas ocultas ni datos de alumnos.
    const cached=await publicCatalogCache(env);
    return json({ ok: true, cache: cached.cache, kv: cached.kv,
      aviso: cached.aviso||null, ...cached.value });
  }
  if (url.pathname === "/api/settings/contact" && request.method === "GET") {
    // Número WhatsApp de negocio público para botones del sitio. Si Mo aún no
    // guardó el número Business, el front usa el número actual de reserva.
    try {
      const cached=await publicCacheGet(env,PUBLIC_CONTACT_KEY,async()=>{
        await env.DB.prepare("CREATE TABLE IF NOT EXISTS settings(" +
          "key TEXT PRIMARY KEY,value TEXT,updated_at TEXT)").run();
        const row = await env.DB.prepare(
          "SELECT value FROM settings WHERE key='whatsapp_business'").first();
        return { whatsapp_business: row ? row.value || "" : "" };
      },3600);
      return json({ ok: true, cache: cached.cache, kv: cached.kv,
        aviso: cached.aviso||null, ...cached.value });
    } catch { return json({ ok: true, cache: "d1", kv: !!env.PUBLIC_CACHE, whatsapp_business: "" }); }
  }
  if (url.pathname === "/api/search" && request.method === "GET") {
    // Búsqueda en sesiones/expresiones/recursos (catálogo seguro, público).
    // Vectorize si está enlazado; si no, semántica en D1; si la cuota IA
    // se agotó, palabras en D1 con aviso claro. Límite diario por persona.
    const q=String(url.searchParams.get("q")||"").trim().slice(0,200);
    if(q.length<2) return json({ok:false,error:"Escribe una palabra en árabe o español"},400);
    // Alumno identificado = límite por alumno. Sin sesión, límite por IP
    // para el catálogo público. Token inválido no se disfraza de anónimo.
    let who=(request.headers.get("cf-connecting-ip")||"anon").slice(0,60);
    if(request.headers.get("authorization")){
      const authPayload=await verifyFirebaseToken(request).catch(()=>null);
      if(!authPayload) return json({ok:false,error:"401: falta token Firebase válido"},401);
      who=String(authPayload.email||who).toLowerCase().slice(0,160);
    }
    const normalized=q.toLowerCase().normalize("NFD")
      .replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ");
    const cacheParts=[normalized,publicCacheHash(JSON.stringify(SEARCH_CATALOG)),
      !!env.VECTORIZE];
    const hit=await aiCacheLookup(env,"search",cacheParts);
    if(hit.value){
      await track(env,"search","cache");
      const peek=await searchUsagePeek(env,who);
      return json({ok:true,q,...hit.value,cached:true,used:peek.used,
        limit:SEARCH_LIMIT,remaining:peek.remaining,
        aviso:(hit.value.aviso||"")+" Respuesta repetida desde caché: no consumió cuota."});
    }
    const gate=await searchGate(env,who);
    if(!gate.ok){ await track(env,"search_quota","dia");
      return json({ok:false,used:gate.used,limit:SEARCH_LIMIT,remaining:0,
      error:"429: llegaste al límite gratuito de búsqueda de hoy ("+SEARCH_LIMIT+"/día). Vuelve mañana."},429); }
    let value=null;
    try{
      const sem=await semanticSearch(env,q);
      if(sem) value={mode:sem.mode,vectorize:!!env.VECTORIZE,results:sem.results,
        aviso:sem.mode==="vectorize"?"Búsqueda por significado con Vectorize.":
          "Búsqueda por significado en D1: el índice Vectorize aún no está enlazado."};
    }catch(e){/* cae a palabras */}
    if(!value) value={mode:"palabras-d1",vectorize:!!env.VECTORIZE,
      results:keywordSearch(q),
      aviso:"Búsqueda por palabras en D1 (la cuota IA de hoy no respondió)."};
    if(value.mode!=="palabras-d1") await aiCacheStore(env,"search",hit.key,value);
    await track(env,"search",value.mode);
    return json({ok:true,q,...value,cached:false,used:gate.used,
      limit:SEARCH_LIMIT,remaining:gate.remaining});
  }
  if (url.pathname === "/api/track" && request.method === "POST") {
    // Visita pública anónima desde assets/visitas.js: solo ruta y origen,
    // sin visitante_id ni datos personales. Dedupe por sesión en cliente.
    const b = await request.json().catch(() => ({}));
    const pagina = String(b.pagina || "/").split("?")[0].slice(0, 80);
    if (!/^\/[a-z0-9_\/-]*$/i.test(pagina))
      return json({ ok: false, error: "ruta no válida" }, 400);
    await track(env, "pageview", pagina);
    return json({ ok: true });
  }
  // D46 logout: expiring own cookie must work with missing/expired auth
  // (client DELETE sends no Bearer). Same-origin only when Origin present;
  // never grants access, only clears swm_access.
  if (url.pathname === "/api/access-cookie" && request.method === "DELETE") {
    const origin = request.headers.get("origin");
    if (origin) { try { if (new URL(origin).host !== url.host)
      return json({ ok: false, error: "403: origen no permitido" }, 403); }
      catch(e){ return json({ ok: false, error: "403: origen no permitido" }, 403); } }
    const authState = (await verifyFirebaseToken(request).catch(()=>null)) ? "valid" :
      (cookieValue(request, ACCESS_COOKIE) || request.headers.get("authorization") ? "expired-or-invalid" : "missing");
    const r = json({ ok: true, cleared: true, auth_state: authState });
    r.headers.append("set-cookie", ACCESS_COOKIE +
      "=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure; SameSite=Lax");
    return r;
  }
  let payload;
  try { payload = await verifyFirebaseToken(request); }
  catch (e) {
    if (e && e.code === "auth_unavailable")
      return json({ ok: false, code: "auth_unavailable",
        error: "503: servicio de acceso no disponible ahora" }, 503);
    throw e;
  }
  if (!payload) return json({ ok: false, code: "invalid_token",
    error: "401: falta token Firebase válido" }, 401);
  if (url.pathname === "/api/access-cookie") {
    const acc = await accessFor(env, payload);
    if (request.method !== "POST")
      return json({ ok: false, error: "405: método no permitido" }, 405);
    const token = (request.headers.get("authorization") || "").slice(7);
    const maxAge = Math.max(60, Math.min(3600,
      Number(payload.exp || 0) - Math.floor(Date.now() / 1000)));
    const r = json({ ok: true, role: acc.role,
      access: acc.access, destination: acc.destination });
    r.headers.append("set-cookie", ACCESS_COOKIE + "=" +
      encodeURIComponent(token) + "; Path=/; Max-Age=" + maxAge +
      "; HttpOnly; Secure; SameSite=Lax");
    return r;
  }
  if (url.pathname === "/api/present") {
    // Presentación en vivo solo dentro de sesiones B1.1: el profesor
    // activa/desactiva, acerca/aleja y comparte la pizarra; el alumno
    // activo B1 solo recibe lo activado. Controles nunca para alumnos.
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS presentation_state(" +
      "id TEXT PRIMARY KEY, active INTEGER DEFAULT 0, session_slug TEXT," +
      "section TEXT, zoom REAL DEFAULT 1, board_visible INTEGER DEFAULT 0," +
      "board_text TEXT, updated_at TEXT DEFAULT CURRENT_TIMESTAMP)").run();
    const accP = await accessFor(env, payload);
    const teacher = accP.teacher;
    if (request.method === "GET") {
      if (!teacher && !accP.activeB11)
        return json({ ok: false, error: "403: presentación solo para alumnos B1.1 activos con grupo" }, 403);
      const row = await env.DB.prepare(
        "SELECT * FROM presentation_state WHERE id='b1-live'").first();
      const state = row ? { active: !!row.active,
        session_slug: row.session_slug || "", section: row.section || "01",
        zoom: Number(row.zoom || 1), board_visible: !!row.board_visible,
        board_text: row.board_text || "", updated_at: row.updated_at }
        : { active: false, session_slug: "", section: "01", zoom: 1,
            board_visible: false, board_text: "" };
      if (!teacher && (!state.active || (row&&row.updated_at&&Date.now()-Date.parse(String(row.updated_at).replace(" ","T")+"Z")>3*3600*1000)))
        return json({ ok: true, role: "student", state: { active: false } });
      return json({ ok: true, role: accP.role, state });
    }
    if (request.method === "POST") {
      if (!teacher || accP.role === "assistant")
        return json({ ok: false, error: "403: solo owner/profesor controla la presentación" }, 403);
      const b = await request.json().catch(() => ({}));
      const slug = String(b.session_slug || "");
      const section = String(b.section || "01");
      const zoom = Math.min(1.6, Math.max(0.8, Number(b.zoom || 1)));
      const activePresent=b.active===true||b.active===1;
      if (activePresent && (!/^b11-s0[1-8]-[a-z0-9-]+$/.test(slug) || !/^0[1-7]$/.test(section)))
        return json({ ok: false, error: "Sesión o sección no válida" }, 400);
      await env.DB.prepare(
        "INSERT INTO presentation_state(id,active,session_slug,section,zoom," +
        "board_visible,board_text,updated_at) VALUES('b1-live',?,?,?,?,?,?,CURRENT_TIMESTAMP) " +
        "ON CONFLICT(id) DO UPDATE SET active=excluded.active," +
        "session_slug=excluded.session_slug,section=excluded.section," +
        "zoom=excluded.zoom,board_visible=excluded.board_visible," +
        "board_text=excluded.board_text,updated_at=CURRENT_TIMESTAMP")
        .bind(activePresent ? 1 : 0, slug, section, zoom,
          b.board_visible ? 1 : 0,
          String(b.board_text || "").slice(0, 4000)).run();
      return json({ ok: true, message: activePresent ?
        "Compartiendo la sesión con alumnos B1 ✓" : "Presentación desactivada ✓" });
    }
    return json({ ok: false, error: "Método no válido" }, 405);
  }
  if (url.pathname === "/api/analytics/summary" && request.method === "GET") {
    if (!isTeacher(env, payload))
      return json({ ok: false, error: "403: métricas solo para el profesor" }, 403);
    await ensureAnalyticsSchema(env); await ensureAiSchema(env);
    await ensureSearchSchema(env); await ensureAudioTaskSchema(env);
    const day = cairoDay(), month = day.slice(0, 7);
    const agg = async (where, bind) => (await env.DB.prepare(
      "SELECT event,dim,SUM(count) AS count,SUM(value_sum) AS value_sum " +
      "FROM analytics_daily WHERE " + where + " GROUP BY event,dim " +
      "ORDER BY count DESC LIMIT 60").bind(bind).all()).results || [];
    const today = await agg("day=?", day);
    const monthRows = await agg("substr(day,1,7)=?", month);
    const sumEv = (rows, ev) => rows.filter(r => r.event === ev)
      .reduce((a, r) => a + (r.count || 0), 0);
    const askMonth = await aiSearchMonthUsed(env).catch(() => 0);
    const audio = await env.DB.prepare(
      "SELECT COUNT(*) AS active,COALESCE(SUM(audio_size),0) AS bytes " +
      "FROM task_submissions WHERE audio_size IS NOT NULL " +
      "AND audio_deleted_at IS NULL").first();
    const quotas = [
      { id: "ai_search_mes", label: "AI Search (mes)", used: askMonth,
        cap: AI_SEARCH_MONTH_CAP },
      { id: "analytics_dia", label: "Analytics Engine puntos hoy (est.)",
        used: today.reduce((a, r) => a + (r.count || 0), 0), cap: 100000 },
      { id: "audio_bytes", label: "Audios activos (bytes)",
        used: audio ? audio.bytes : 0, cap: AUDIO_TOTAL_BYTES },
    ].map(q => ({ ...q, pct: q.cap ? Math.round(1000 * q.used / q.cap) / 10 : 0,
      aviso: q.cap && q.used / q.cap >= 0.8 }));
    return json({ ok: true, day, month,
      analytics_engine: !!env.ANALYTICS, dataset: ANALYTICS_DATASET,
      fuente: env.ANALYTICS ? "analytics-engine+d1" : "d1",
      today, month_rows: monthRows,
      resumen: { pageviews_hoy: sumEv(today, "pageview"),
        busquedas_hoy: sumEv(today, "search"),
        ia_hoy: sumEv(today, "ai"), ia_cache_hoy: sumEv(today, "ai_cache"),
        grabaciones_hoy: sumEv(today, "audio"),
        notificaciones_hoy: sumEv(today, "notification"),
        errores_hoy: sumEv(today, "error") },
      quotas, avisos: quotas.filter(q => q.aviso).map(q =>
        "⚠ " + q.label + " al " + q.pct + "% del cupo gratuito (" +
        q.used + "/" + q.cap + ")") });
  }
  if (url.pathname === "/api/me/profile" &&
      (request.method === "PATCH" || request.method === "POST")) {
    // Perfil propio en D1 con token Firebase: sin reglas de Firestore.
    // user_profiles guarda datos+preferencias de cualquier cuenta;
    // si hay fila en students se sincronizan nombre y WhatsApp.
    const email = (payload.email || "").toLowerCase();
    if (!emailProven(payload))
      return json({ ok: false, error: "403: verifica tu correo para guardar tu perfil" }, 403);
    const b = await request.json().catch(() => ({}));
    const name = b.name === undefined ? null : String(b.name || "").trim().slice(0, 120);
    const phone = b.phone === undefined ? null
      : (String(b.phone || "").replace(/[^+0-9 ]/g, "").trim().slice(0, 24) || null);
    if (name !== null && name.length < 2)
      return json({ ok: false, error: "Escribe tu nombre completo" }, 400);
    const prefs = b.prefs && typeof b.prefs === "object" ? {
      lang: ["ar", "es", "en"].includes(b.prefs.lang) ? b.prefs.lang : "ar",
      notif: b.prefs.notif === "no" ? "no" : "si",
      goal: String(b.prefs.goal || "").trim().slice(0, 500),
    } : null;
    if (name === null && phone === null && !prefs)
      return json({ ok: false, error: "No hay cambios para guardar" }, 400);
    await ensureProfileSchema(env);
    const cur = await env.DB.prepare(
      "SELECT * FROM user_profiles WHERE email=?").bind(email).first();
    const next = {
      full_name: name !== null ? name : (cur ? cur.full_name : (payload.name || "")),
      phone: phone !== null ? phone : (cur ? cur.phone : null),
      prefs_lang: prefs ? prefs.lang : (cur ? cur.prefs_lang : "ar"),
      prefs_notif: prefs ? prefs.notif : (cur ? cur.prefs_notif : "si"),
      prefs_goal: prefs ? prefs.goal : (cur ? cur.prefs_goal : ""),
    };
    await env.DB.prepare(
      "INSERT INTO user_profiles(email,firebase_uid,full_name,phone," +
      "prefs_lang,prefs_notif,prefs_goal,updated_at) VALUES(?,?,?,?,?,?,?,CURRENT_TIMESTAMP) " +
      "ON CONFLICT(email) DO UPDATE SET firebase_uid=excluded.firebase_uid," +
      "full_name=excluded.full_name,phone=excluded.phone," +
      "prefs_lang=excluded.prefs_lang,prefs_notif=excluded.prefs_notif," +
      "prefs_goal=excluded.prefs_goal,updated_at=CURRENT_TIMESTAMP")
      .bind(email, payload.sub || null, next.full_name, next.phone,
        next.prefs_lang, next.prefs_notif, next.prefs_goal).run();
    let synced = 0;
    if (name !== null || phone !== null) {
      await ensureReservaSchema(env);
      const r = await env.DB.prepare(
        "UPDATE students SET full_name=COALESCE(?,full_name)," +
        "phone=COALESCE(?,phone) WHERE lower(email)=lower(?)")
        .bind(name, phone, email).run();
      synced = r.meta && r.meta.changes ? 1 : 0;
    }
    return json({ ok: true, saved: "d1", student_synced: !!synced,
      profile: { name: next.full_name, phone: next.phone,
        prefs: { lang: next.prefs_lang, notif: next.prefs_notif,
          goal: next.prefs_goal } },
      message: "Guardado en D1 ✓" });
  }
  if (url.pathname === "/api/my-payments") {
    if (request.method !== "GET")
      return json({ ok: false, error: "405: método no permitido" }, 405);
    await ensureFeatureSchema(env);
    const acc0 = await accessFor(env, payload);
    // Identidad solo del token verificado; ningún id/correo del cliente manda.
    if (!acc0.verified || acc0.teacher)
      return json({ ok: false, error: "403: pagos solo para el alumno de la cuenta" }, 403);
    return json({ ok: true, payment: paymentView(acc0.student) });
  }
  if (url.pathname === "/api/me") {
    await ensureFeatureSchema(env);
    const acc0 = await accessFor(env, payload);
    const row = acc0.student;
    const teacher = acc0.teacher;
    await ensureProfileSchema(env);
    const prof = emailProven(payload) ? await env.DB.prepare(
      "SELECT full_name,phone,prefs_lang,prefs_notif,prefs_goal " +
      "FROM user_profiles WHERE email=?")
      .bind((payload.email || "").toLowerCase()).first() : null;
    await ensurePlacementSchema(env).catch(() => {});
    const placement = await env.DB.prepare(
      "SELECT id,recommended_level,recommended_sublevel,score,total,skill_detail,answers,audio_duration,transcript,created_at FROM placement_tests WHERE lower(email)=lower(?) OR (? IS NOT NULL AND student_id=?) ORDER BY id DESC LIMIT 1")
      .bind(emailProven(payload) ? (payload.email || "").toLowerCase() : "", row ? row.id : null, row ? row.id : null)
      .first().catch(() => null);
    const access = acc0.access;
    if (!acc0.verified)
      return json({ ok: true, role: "student", teacher: false, staff: false,
        owner: false, allowed_groups: [], email: normEmail(payload.email),
        phone: null, access, destination: "/panel/", student: null,
        placement: null, profile: null });
    const studentOut = row ? { id: row.id, full_name: row.full_name,
      email: row.email, phone: row.phone, level: acc0.level, title: row.title,
      status: row.status, group_id: row.group_id,
      suggested_level: row.suggested_level, grupo: row.grupo,
      group_level: row.group_level } : null;
    return json({ ok: true, role: acc0.role, teacher, staff: teacher, owner: acc0.owner, allowed_groups: acc0.allowedGroups,
      email: normEmail(payload.email), phone: normPhone(payload.phone_number) || (row ? row.phone : null), access, destination: acc0.destination,
      student: studentOut, placement,
      profile: prof ? { name: prof.full_name, phone: prof.phone,
        prefs: { lang: prof.prefs_lang || "ar",
          notif: prof.prefs_notif || "si", goal: prof.prefs_goal || "" } }
        : null });
  }


  if (url.pathname === "/api/activity" && request.method === "POST") {
    // Alumno activo (o profesor probando) registra su actividad. Lote máx 20.
    await ensureActivitySchema(env);
    const acc = await accessFor(env, payload);
    const teacher = acc.teacher, meRow = acc.student;
    if (!teacher && !acc.activeB11)
      return json({ ok: false, error: "403: la actividad es para alumnos B1.1 activos con grupo" }, 403);
    const email = (payload.email || "").toLowerCase();
    const recent = await env.DB.prepare(
      "SELECT COUNT(*) AS n FROM session_activity WHERE author_email=? " +
      "AND created_at > datetime('now','-1 minute')").bind(email).first();
    if (recent && recent.n >= 120)
      return json({ ok: false, error: "429: demasiada actividad, espera un minuto" }, 429);
    const b = await request.json().catch(() => ({}));
    const events = Array.isArray(b.events) ? b.events.slice(0, 20) : [b];
    let saved = 0;
    for (const ev of events) {
      const slug = String(ev.session_slug || "").slice(0, 60);
      const m = slug.match(/^b11-s0([1-8])-[a-z0-9-]+$/);
      const type = String(ev.activity_type || "");
      if (!m || !ACT_TYPES.includes(type)) continue;
      const section = /^0[1-7]$/.test(String(ev.section || "")) ? String(ev.section) : "";
      const correct = ev.correct === 1 || ev.correct === true ? 1
        : ev.correct === 0 || ev.correct === false ? 0 : null;
      const score = ev.score === null || ev.score === undefined ? null
        : Math.max(0, Math.min(10, Number(ev.score) || 0));
      const r = await env.DB.prepare(
        "INSERT OR IGNORE INTO session_activity(event_id,student_id,group_id," +
        "author_email,author_name,session_slug,session_num,section,activity_type," +
        "item_key,correct,score,detail) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)")
        .bind(String(ev.event_id || "").slice(0, 64) || null,
          meRow ? meRow.id : null, meRow ? meRow.group_id : null, email,
          teacher ? "Mo · Profesor" : (meRow.full_name || payload.name || "Estudiante"),
          slug, Number(m[1]), section, type,
          String(ev.item_key || "").slice(0, 40) || null, correct, score,
          String(ev.detail || "").slice(0, 120) || null).run();
      if (r.meta && r.meta.changes) saved++;
      // Aviso importante sin molestar: sesión completada o grabación,
      // máximo un aviso por alumno y tipo cada hora.
      if (!teacher && (type === "session_complete" || type === "recording")) {
        try {
          await ensureFeatureSchema(env);
          const dup = await env.DB.prepare(
            "SELECT COUNT(*) AS n FROM notifications WHERE student_id=? AND type=? " +
            "AND created_at > datetime('now','-1 hour')")
            .bind(meRow.id, "activity_" + type).first();
          if (!dup || !dup.n)
            await notifyTeacher(env, "activity_" + type,
              type === "session_complete" ? "Sesión completada" : "Grabación nueva",
              (meRow.full_name || "Un alumno") + " · Sesión 0" + m[1], meRow.id);
        } catch (e) { /* el aviso no tumba el registro */ }
      }
    }
    return json({ ok: true, saved }, 201);
  }
  if (url.pathname === "/api/my-activity" && request.method === "GET") {
    // Solo la actividad propia: resumen para el panel del alumno.
    await ensureActivitySchema(env);
    const accA = await accessFor(env, payload);
    if (!accA.verified || (!accA.teacher && !accA.student))
      return json({ ok: false, error: "403: actividad solo con cuenta verificada" }, 403);
    const email = normEmail(accA.student ? accA.student.email : payload.email);
    const agg = await env.DB.prepare(
      "SELECT COUNT(*) AS total," +
      "SUM(CASE WHEN date(created_at,'+2 hours')=date('now','+2 hours') THEN 1 ELSE 0 END) AS hoy," +
      "SUM(CASE WHEN activity_type='answer' THEN 1 ELSE 0 END) AS respuestas," +
      "SUM(CASE WHEN activity_type='answer' AND correct=1 THEN 1 ELSE 0 END) AS aciertos," +
      "SUM(CASE WHEN activity_type='answer' AND correct=0 THEN 1 ELSE 0 END) AS fallos " +
      "FROM session_activity WHERE author_email=?").bind(email).first();
    const bySession = await env.DB.prepare(
      "SELECT session_num, COUNT(*) AS eventos," +
      "SUM(CASE WHEN activity_type='answer' THEN 1 ELSE 0 END) AS respuestas," +
      "SUM(CASE WHEN activity_type='answer' AND correct=1 THEN 1 ELSE 0 END) AS aciertos," +
      "COUNT(DISTINCT CASE WHEN activity_type='section_open' THEN section END) AS secciones," +
      "SUM(CASE WHEN activity_type='session_complete' THEN 1 ELSE 0 END) AS completada " +
      "FROM session_activity WHERE author_email=? GROUP BY session_num ORDER BY session_num")
      .bind(email).all();
    const mistakes = await env.DB.prepare(
      "SELECT session_num, section, COUNT(*) AS veces FROM session_activity " +
      "WHERE author_email=? AND activity_type='answer' AND correct=0 AND item_key IS NOT NULL " +
      "GROUP BY session_num, section, item_key HAVING veces>=2 ORDER BY veces DESC LIMIT 8")
      .bind(email).all();
    const recent = await env.DB.prepare(
      "SELECT session_num,section,activity_type,correct,score,created_at " +
      "FROM session_activity WHERE author_email=? ORDER BY id DESC LIMIT 20")
      .bind(email).all();
    return json({ ok: true, resumen: agg, por_sesion: bySession.results,
      errores_repetidos: mistakes.results, recientes: recent.results });
  }

  if (url.pathname === "/api/chat/rooms" && request.method === "GET") {
    const acc = await chatAccess(env, payload);
    return json({ ok: true, teacher: acc.teacher, rooms: acc.rooms,
      message: acc.rooms.length ? null
        : "Tu cuenta activa aún no tiene grupo; Mo te asigna uno y entras a su sala." });
  }
  if (url.pathname === "/api/chat/ticket" && request.method === "POST") {
    return messagingDisabled();
    const b = await request.json().catch(() => ({}));
    const acc = await chatAccess(env, payload);
    const room = acc.rooms.find((g) => g.id === Number(b.group_id));
    if (!room)
      return json({ ok: false, error: "403: solo entras a la sala de tu grupo" }, 403);
    await ensureChatSchema(env);
    await env.DB.prepare("DELETE FROM chat_tickets WHERE expires_at<?")
      .bind(Date.now()).run();
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    const ticket = [...bytes].map((x) => x.toString(16).padStart(2, "0")).join("");
    await env.DB.prepare("INSERT INTO chat_tickets(hash,group_id,group_name," +
      "display_name,is_teacher,expires_at) VALUES(?,?,?,?,?,?)")
      .bind(await sha256hex(ticket), room.id, room.name, acc.name,
        acc.teacher ? 1 : 0, Date.now() + 90000).run();
    return json({ ok: true, ticket, room: { id: room.id, name: room.name } });
  }

  if (url.pathname.startsWith("/api/chat/messages")) {
    await ensureChatSchema(env);
    const acc = await chatAccess(env, payload);
    const email = (payload.email || "").toLowerCase();
    const imageMatch = url.pathname.match(/^\/api\/chat\/messages\/(\d+)\/image$/);
    const idMatch = url.pathname.match(/^\/api\/chat\/messages\/(\d+)$/);
    if (url.pathname === "/api/chat/messages" && request.method === "GET") {
      const room = acc.rooms.find((g) => g.id === Number(url.searchParams.get("group_id")));
      if (!room) return json({ ok: false, error: "403: solo entras a la sala de tu grupo" }, 403);
      const before = Number(url.searchParams.get("before") || 0);
      const rows = (await env.DB.prepare(
        "SELECT * FROM chat_messages WHERE group_id=? AND deleted_at IS NULL" +
        (before ? " AND id<?" : "") + " ORDER BY id DESC LIMIT 51")
        .bind(...(before ? [room.id, before] : [room.id])).all()).results || [];
      const page = rows.slice(0, 50).reverse();
      return json({ ok: true, teacher: acc.teacher, room,
        messages: page.map(chatMessageView), has_more: rows.length > 50,
        limits: { image_max_kb: 256, images_per_day: CHAT_IMAGE_DAILY_LIMIT } });
    }
    if (url.pathname === "/api/chat/messages" && request.method === "POST") {
      return messagingDisabled();
      const b = await request.json().catch(() => ({}));
      const room = acc.rooms.find((g) => g.id === Number(b.group_id));
      if (!room) return json({ ok: false, error: "403: solo escribes en la sala de tu grupo" }, 403);
      const text = String(b.text || "").trim().slice(0, 1000);
      const mime = String(b.image_mime || "").toLowerCase();
      let image = null;
      if (b.image_data) {
        if (!CHAT_IMAGE_MIMES.includes(mime))
          return json({ ok: false, error: "400: la foto debe ser JPG, PNG o WebP" }, 400);
        image = decodeChatImage(b.image_data, mime);
        if (!image) return json({ ok: false,
          error: "400: foto no válida o mayor de 256 KB después de comprimir" }, 400);
        const today = await env.DB.prepare(
          "SELECT COUNT(*) AS n, COALESCE(SUM(image_size),0) AS bytes FROM chat_messages " +
          "WHERE author_email=? AND image_size IS NOT NULL AND deleted_at IS NULL " +
          "AND date(created_at,'+2 hours')=date('now','+2 hours')").bind(email).first();
        if (today && today.n >= CHAT_IMAGE_DAILY_LIMIT)
          return json({ ok: false, error: "429: máximo 20 fotos al día por persona" }, 429);
        const total = await env.DB.prepare(
          "SELECT COALESCE(SUM(image_size),0) AS bytes FROM chat_messages " +
          "WHERE image_size IS NOT NULL AND deleted_at IS NULL").first();
        if (total && total.bytes + image.bytes.length > CHAT_IMAGE_TOTAL_BYTES)
          return json({ ok: false, error: "507: almacenamiento de fotos del chat lleno; avisa a Mo" }, 507);
      }
      if (!text && !image)
        return json({ ok: false, error: "Escribe un mensaje o adjunta una foto" }, 400);
      const recent = await env.DB.prepare(
        "SELECT COUNT(*) AS n FROM chat_messages WHERE author_email=? " +
        "AND created_at > datetime('now','-1 minute')").bind(email).first();
      if (recent && recent.n >= 30)
        return json({ ok: false, error: "429: vas muy rápido; espera un minuto" }, 429);
      const r = await env.DB.prepare(
        "INSERT INTO chat_messages(group_id,student_id,author_name,author_email," +
        "is_teacher,body,image_mime,image_size,image_name) VALUES(?,?,?,?,?,?,?,?,?)")
        .bind(room.id, acc.me ? acc.me.id : null, acc.name, email,
          acc.teacher ? 1 : 0, text || null, image ? mime : null,
          image ? image.bytes.length : null,
          image ? String(b.image_name || "foto").slice(0, 120) : null).run();
      const id = r.meta.last_row_id;
      if (image) {
        const chunkSize = 48000;
        for (let i = 0, at = 0; at < image.base64.length; i++, at += chunkSize)
          await env.DB.prepare(
            "INSERT INTO chat_image_chunks(message_id,chunk_index,data_base64) VALUES(?,?,?)")
            .bind(id, i, image.base64.slice(at, at + chunkSize)).run();
      }
      const row = await env.DB.prepare("SELECT * FROM chat_messages WHERE id=?")
        .bind(id).first();
      return json({ ok: true, message: chatMessageView(row),
        saved: "Guardado en D1" }, 201);
    }
    if (imageMatch && request.method === "GET") {
      const row = await env.DB.prepare(
        "SELECT * FROM chat_messages WHERE id=? AND deleted_at IS NULL AND image_size IS NOT NULL")
        .bind(Number(imageMatch[1])).first();
      if (!row) return json({ ok: false, error: "404: la foto no existe" }, 404);
      if (!acc.rooms.some((g) => g.id === row.group_id))
        return json({ ok: false, error: "403: esta foto es solo para tu grupo" }, 403);
      const chunks = (await env.DB.prepare(
        "SELECT data_base64 FROM chat_image_chunks WHERE message_id=? ORDER BY chunk_index")
        .bind(row.id).all()).results || [];
      const image = decodeChatImage(chunks.map((c) => c.data_base64).join(""), row.image_mime);
      if (!image) return json({ ok: false, error: "500: foto guardada no válida" }, 500);
      return new Response(image.bytes, { headers: {
        "content-type": row.image_mime,
        "content-length": String(image.bytes.length),
        "content-disposition": "inline; filename=chat-" + row.id,
        "cache-control": "private, no-store",
        "x-content-type-options": "nosniff" } });
    }
    if (idMatch && request.method === "DELETE") {
      return messagingDisabled();
      const row = await env.DB.prepare(
        "SELECT * FROM chat_messages WHERE id=? AND deleted_at IS NULL")
        .bind(Number(idMatch[1])).first();
      if (!row) return json({ ok: false, error: "404: el mensaje no existe" }, 404);
      if (!acc.teacher && row.author_email !== email)
        return json({ ok: false, error: "403: solo Mo o el autor puede borrar este mensaje" }, 403);
      await env.DB.prepare("DELETE FROM chat_image_chunks WHERE message_id=?")
        .bind(row.id).run();
      await env.DB.prepare(
        "UPDATE chat_messages SET deleted_at=CURRENT_TIMESTAMP,body=NULL," +
        "image_mime=NULL,image_size=NULL,image_name=NULL WHERE id=?")
        .bind(row.id).run();
      return json({ ok: true, deleted: row.id, group_id: row.group_id });
    }
    return json({ ok: false, error: "404: ruta de chat no existe" }, 404);
  }
  if (url.pathname.startsWith("/api/my-notifications")) {
    // Campana del alumno: solo ve lo suyo, lo de su grupo y lo de todos.
    await ensureStudentNotifSchema(env);
    const meRow = await activeStudent(env, payload);
    if (!meRow)
      return json({ ok: false, error: "403: las notificaciones son para alumnos B1.1 activos con grupo" }, 403);
    const visible = "(n.audience_type='all' OR n.student_id=? OR " +
      "(n.audience_type='group' AND n.group_id=?))";
    if (url.pathname === "/api/my-notifications" && request.method === "GET") {
      const { results } = await env.DB.prepare(
        "SELECT n.id,n.type,n.title,n.body,n.link,n.created_at,r.read_at " +
        "FROM student_notifications n LEFT JOIN student_notification_reads r " +
        "ON r.notification_id=n.id AND r.student_id=? WHERE " + visible +
        " ORDER BY n.id DESC LIMIT 50").bind(meRow.id, meRow.id, meRow.group_id).all();
      const unreadRow = await env.DB.prepare(
        "SELECT COUNT(*) AS n FROM student_notifications n " +
        "LEFT JOIN student_notification_reads r " +
        "ON r.notification_id=n.id AND r.student_id=? WHERE " + visible +
        " AND r.read_at IS NULL")
        .bind(meRow.id, meRow.id, meRow.group_id).first();
      const unread = unreadRow ? Number(unreadRow.n) || 0 : 0;
      return json({ ok: true, items: results, unread });
    }
    if (url.pathname === "/api/my-notifications/read-all" && request.method === "POST") {
      await env.DB.prepare(
        "INSERT OR IGNORE INTO student_notification_reads(notification_id,student_id) " +
        "SELECT n.id,? FROM student_notifications n WHERE " + visible)
        .bind(meRow.id, meRow.id, meRow.group_id).run();
      return json({ ok: true, unread: 0 });
    }
    const m = url.pathname.match(/^\/api\/my-notifications\/(\d+)\/read$/);
    if (m && (request.method === "PATCH" || request.method === "POST")) {
      const row = await env.DB.prepare(
        "SELECT n.id FROM student_notifications n WHERE n.id=? AND " + visible)
        .bind(Number(m[1]), meRow.id, meRow.group_id).first();
      if (!row) return json({ ok: false, error: "404: la notificación no existe" }, 404);
      await env.DB.prepare(
        "INSERT OR IGNORE INTO student_notification_reads(notification_id,student_id) VALUES(?,?)")
        .bind(row.id, meRow.id).run();
      return json({ ok: true, id: row.id });
    }
    return json({ ok: false, error: "404: ruta de notificaciones no existe" }, 404);
  }
  if (url.pathname.startsWith("/api/community")) {
    // Comunidad en D1: solo profesor o alumno activo. Nada público.
    await ensureFeatureSchema(env);
    const acc = await accessFor(env, payload);
    const teacher = acc.teacher, meRow = acc.student;
    if (!teacher && !acc.activeB11)
      return json({ ok: false, error: "403: la comunidad es para alumnos B1.1 activos con grupo" }, 403);
    try { await env.DB.prepare(
      "ALTER TABLE community_posts ADD COLUMN group_id INTEGER").run(); } catch (e) {}
    try { await env.DB.prepare(
      "ALTER TABLE community_posts ADD COLUMN is_teacher INTEGER DEFAULT 0").run(); } catch (e) {}
    const asstC = acc.role === "assistant";
    const author = teacher ? "Mo · Profesor"
      : (meRow.full_name || payload.name || "Estudiante");
    if (url.pathname === "/api/community/posts" && request.method === "GET") {
      const { results } = await env.DB.prepare(
        "SELECT p.id,p.author_name,p.body,p.created_at," +
        "(SELECT COUNT(*) FROM community_comments c WHERE c.post_id=p.id AND c.deleted_at IS NULL) AS comments_count " +
        "FROM community_posts p WHERE p.deleted_at IS NULL" +
        (!teacher || asstC ? " AND (p.is_teacher=1" +
          (asstC && acc.allowedGroups.length ? " OR p.group_id IN (" +
            acc.allowedGroups.map(() => "?").join(",") + ")" : "") +
          (!teacher ? " OR p.group_id=?" : "") + ")" : "") +
        " ORDER BY p.id DESC LIMIT 100")
        .bind(...(asstC ? acc.allowedGroups : teacher ? [] : [meRow.group_id])).all();
      const comments = await env.DB.prepare(
        "SELECT c.id,c.post_id,c.author_name,c.body,c.created_at " +
        "FROM community_comments c JOIN community_posts p ON p.id=c.post_id " +
        "WHERE c.deleted_at IS NULL AND p.deleted_at IS NULL" +
        (!teacher || asstC ? " AND (p.is_teacher=1" +
          (asstC && acc.allowedGroups.length ? " OR p.group_id IN (" +
            acc.allowedGroups.map(() => "?").join(",") + ")" : "") +
          (!teacher ? " OR p.group_id=?" : "") + ")" : "") +
        " ORDER BY c.id ASC LIMIT 500")
        .bind(...(asstC ? acc.allowedGroups : teacher ? [] : [meRow.group_id])).all();
      return json({ ok: true, items: results, comments: comments.results });
    }
    if (url.pathname === "/api/community/posts" && request.method === "POST") {
      return messagingDisabled();
      const b = await request.json().catch(() => ({}));
      const text = String(b.body || b.text || "").trim().slice(0, 1000);
      if (!text) return json({ ok: false, error: "Escribe tu avance primero" }, 400);
      const recent = await env.DB.prepare(
        "SELECT COUNT(*) AS n FROM community_posts WHERE author_email=? " +
        "AND created_at > datetime('now','-1 minute')")
        .bind((payload.email || "").toLowerCase()).first();
      if (recent && recent.n >= 5)
        return json({ ok: false, error: "429: espera un minuto para publicar otra vez" }, 429);
      const r = await env.DB.prepare(
        "INSERT INTO community_posts(student_id,author_name,author_email,body,group_id,is_teacher) VALUES(?,?,?,?,?,?)")
        .bind(meRow ? meRow.id : null, author, normEmail(payload.email), text,
          teacher ? null : meRow.group_id, teacher ? 1 : 0).run();
      return json({ ok: true, id: r.meta.last_row_id }, 201);
    }
    const comMatch = url.pathname.match(/^\/api\/community\/posts\/(\d+)\/comments$/);
    if (comMatch && request.method === "POST") {
      return messagingDisabled();
      const post = await env.DB.prepare(
        "SELECT id,group_id,is_teacher FROM community_posts WHERE id=? AND deleted_at IS NULL")
        .bind(Number(comMatch[1])).first();
      if (!post || (!teacher && !post.is_teacher && post.group_id !== meRow.group_id))
        return json({ ok: false, error: "404: la publicación no existe" }, 404);
      const b = await request.json().catch(() => ({}));
      const text = String(b.body || b.text || "").trim().slice(0, 500);
      if (!text) return json({ ok: false, error: "Escribe tu comentario primero" }, 400);
      const r = await env.DB.prepare(
        "INSERT INTO community_comments(post_id,student_id,author_name,author_email,body) VALUES(?,?,?,?,?)")
        .bind(post.id, meRow ? meRow.id : null, author,
          (payload.email || "").toLowerCase(), text).run();
      return json({ ok: true, id: r.meta.last_row_id }, 201);
    }
    const delMatch = url.pathname.match(/^\/api\/community\/posts\/(\d+)$/);
    if (delMatch && request.method === "DELETE") {
      return messagingDisabled();
      const post = await env.DB.prepare(
        "SELECT id,author_email FROM community_posts WHERE id=? AND deleted_at IS NULL")
        .bind(Number(delMatch[1])).first();
      if (!post) return json({ ok: false, error: "404: la publicación no existe" }, 404);
      if (!teacher && post.author_email !== (payload.email || "").toLowerCase())
        return json({ ok: false, error: "403: solo el autor o el profesor puede borrar" }, 403);
      await env.DB.prepare(
        "UPDATE community_posts SET deleted_at=CURRENT_TIMESTAMP WHERE id=?")
        .bind(post.id).run();
      return json({ ok: true, deleted: post.id });
    }
    return json({ ok: false, error: "404: ruta de comunidad no existe" }, 404);
  }
  if (url.pathname === "/api/settings/whatsapp") {
    // Plantillas WhatsApp + número de negocio en D1 settings. Solo profesor:
    // las plantillas no son públicas y el número se cambia sin tocar código.
    if (!isTeacher(env, payload))
      return json({ ok: false, error: "403: solo owner/profesor" }, 403);
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS settings(" +
      "key TEXT PRIMARY KEY,value TEXT,updated_at TEXT)").run();
    if (request.method === "GET") {
      const { results } = await env.DB.prepare(
        "SELECT key,value FROM settings WHERE key IN " +
        "('whatsapp_business','whatsapp_templates')").all();
      const out = { whatsapp_business: "", whatsapp_templates: null };
      for (const r of results) {
        if (r.key === "whatsapp_templates") {
          try { out.whatsapp_templates = JSON.parse(r.value || "null"); } catch {}
        } else out[r.key] = r.value || "";
      }
      return json({ ok: true, fuente: "D1", ...out });
    }
    if (request.method === "PUT" || request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const num = String(body.whatsapp_business || "").replace(/\D/g, "").slice(0, 15);
      if (num && (num.length < 8 || num.length > 15))
        return json({ ok: false, error: "Número WhatsApp no válido (8–15 dígitos con código de país)" }, 400);
      let templates = null;
      if (body.whatsapp_templates && typeof body.whatsapp_templates === "object") {
        templates = {};
        for (const [k, v] of Object.entries(body.whatsapp_templates).slice(0, 20))
          templates[String(k).slice(0, 40)] = String(v || "").slice(0, 2000);
      }
      const stmt = env.DB.prepare(
        "INSERT INTO settings(key,value,updated_at) VALUES(?,?,CURRENT_TIMESTAMP) " +
        "ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=CURRENT_TIMESTAMP");
      const batch = [stmt.bind("whatsapp_business", num)];
      if (templates) batch.push(stmt.bind("whatsapp_templates", JSON.stringify(templates)));
      await env.DB.batch(batch);
      // Solo el número público va a KV; las plantillas nunca salen de D1.
      const kvUpdated=await publicCachePut(env,PUBLIC_CONTACT_KEY,
        { whatsapp_business: num },3600);
      return json({ ok: true, fuente: "D1", kv: !!env.PUBLIC_CACHE,
        kv_updated: kvUpdated, whatsapp_business: num,
        whatsapp_templates: templates });
    }
    return json({ ok: false, error: "405: método no permitido" }, 405);
  }
  if (url.pathname === "/api/settings/zoom") {
    // Enlaces fijos de Zoom (Parte 1 y 2) en D1 tabla de ajustes clave/valor.
    // Lectura: profesor o alumno B1.1 activo con grupo.
    // Escritura: solo profesor. Los enlaces nunca van en el repo.
    const validZoom = (v) => {
      if (!v) return true;
      try { const u = new URL(v); return u.protocol === "https:" &&
        (u.hostname === "zoom.us" || u.hostname.endsWith(".zoom.us")); }
      catch { return false; }
    };
    try {
      if (request.method === "GET") {
        const acc = await accessFor(env, payload);
        if (!acc.teacher)
          return json({ ok: true, fuente: "D1", zoom_url1: "", zoom_url2: "", zoom_available: false }); // D48 students get Zoom only via my-sessions window
        const { results } = await env.DB.prepare(
          "SELECT key,value FROM settings WHERE key IN ('zoom_url1','zoom_url2')").all();
        const out = { zoom_url1: "", zoom_url2: "" };
        for (const r of results) out[r.key] = r.value || "";
        return json({ ok: true, fuente: "D1", ...out });
      }
      if (request.method === "PUT" || request.method === "POST") {
        if (!isTeacher(env, payload))
          return json({ ok: false, error: "403: solo owner/profesor" }, 403);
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
        return json({ ok: false, error: "settings_no_creada: falta crear la tabla de ajustes en D1" }, 503);
      throw e;
    }
  }

  if (url.pathname.startsWith("/api/ai/")) {
    // Alumno activo o profesor. Límites diarios por persona para cuidar
    // la cuota gratuita de Workers AI; al agotarse, mensaje claro.
    const acc=await accessFor(env,payload);
    const teacher=acc.teacher, meRow=acc.student;
    if(!teacher&&!acc.activeB11)
      return json({ok:false,error:"403: las herramientas IA son para alumnos B1.1 activos con grupo"},403);
    const email=(payload.email||"").toLowerCase();
    const b=request.method==="POST"?await request.json().catch(()=>({})):{};
    const txt=(v,max)=>String(v??"").trim().slice(0,max);
    if(url.pathname==="/api/ai/usage"&&request.method==="GET"){
      await ensureAiSchema(env); await ensureSearchSchema(env);
      await cleanupAiCache(env);
      const day=cairoDay(), limits={...AI_LIMITS,search:SEARCH_LIMIT};
      if(teacher&&acc.role!=="assistant"&&url.searchParams.get("all")==="1"){
        const {results}=await env.DB.prepare(
          "SELECT tool,SUM(count) AS total,COUNT(DISTINCT email) AS personas "+
          "FROM ai_usage WHERE day=? GROUP BY tool").bind(day).all();
        const today=await env.DB.prepare(
          "SELECT email,tool,count FROM ai_usage WHERE day=? ORDER BY count DESC LIMIT 50")
          .bind(day).all();
        const searchToday=await env.DB.prepare(
          "SELECT COALESCE(SUM(count),0) AS total,COUNT(DISTINCT who) AS personas "+
          "FROM search_usage WHERE day=?").bind(day).first();
        const cache=await env.DB.prepare(
          "SELECT COUNT(*) AS entries,COALESCE(SUM(hits),0) AS hits "+
          "FROM ai_response_cache WHERE expires_at>CURRENT_TIMESTAMP").first();
        const askMonth=await aiSearchMonthUsed(env).catch(()=>0);
        await ensureAudioTaskSchema(env);
        const audio=await env.DB.prepare(
          "SELECT COUNT(*) AS active,COALESCE(SUM(audio_size),0) AS bytes "+
          "FROM task_submissions WHERE audio_size IS NOT NULL "+
          "AND audio_deleted_at IS NULL AND EXISTS(SELECT 1 FROM "+
          "submission_audio_chunks c WHERE c.submission_id=task_submissions.id)").first();
        return json({ok:true,day,limits,by_tool:results,top:today.results,
          metrics:{search_today:searchToday?searchToday.total:0,
            search_personas:searchToday?searchToday.personas:0,
            cache_entries:cache?cache.entries:0,cache_hits:cache?cache.hits:0,
            ask_month:askMonth,ask_month_cap:AI_SEARCH_MONTH_CAP,
            audio_active:audio?audio.active:0,audio_bytes:audio?audio.bytes:0,
            audio_total_cap_bytes:AUDIO_TOTAL_BYTES}});
      }
      const {results}=await env.DB.prepare(
        "SELECT tool,count FROM ai_usage WHERE email=? AND day=?").bind(email,day).all();
      const used={};results.forEach(r=>used[r.tool]=r.count);
      const search=await searchUsagePeek(env,email);
      used.search=search.used;
      const remaining={};Object.keys(limits).forEach(tool=>{
        remaining[tool]=Math.max(0,limits[tool]-(used[tool]||0));});
      return json({ok:true,day,limits,used,remaining});
    }
    const gate=async tool=>{
      const g=await aiGate(env,email,tool);
      return g.ok?g:null;
    };
    const quota=(tool,g)=>json({ok:false,used:g?g.used:(AI_LIMITS[tool]||20),
      limit:AI_LIMITS[tool]||20,remaining:0,
      error:"429: llegaste al límite gratuito de hoy para esta herramienta ("+
      (AI_LIMITS[tool]||20)+"/día). Vuelve mañana; tu clase con Mo sigue igual."},429);
    try{
    if(url.pathname==="/api/ai/agent"&&request.method==="POST"){
      if(!teacher) return json({ok:false,error:"403: el agente es solo para el profesor"},403);
      if(acc.role==="assistant"&&!(Number(b.group_id)>0&&canGroup(acc,Number(b.group_id))))
        return json({ok:false,error:"403: assistant solo agente de su grupo asignado"},403);
      const task=["weekly","attention","followup","group_errors"].includes(b.task)?b.task:"weekly";
      const groupId=Number(b.group_id)>0?Number(b.group_id):null;
      const g=await gate("agent"); if(!g) return quota("agent");
      const r=await runAgent(env,task,groupId);
      await ensureAgentSchema(env);
      await env.DB.prepare("INSERT INTO agent_runs(teacher_email,task,group_id,steps,ai_used,status,summary) VALUES(?,?,?,?,?,'ok',?)")
        .bind(email,task,groupId,JSON.stringify(r.steps),r.aiUsed?1:0,
          r.students+" alumnos · "+r.attention+" seguimiento").run();
      return json({ok:true,task,group_id:groupId,group:r.groupName,draft:r.draft,
        steps:r.steps,ai_used:r.aiUsed,remaining:g.remaining,
        aviso:"Borrador del agente: revísalo tú. Nada se envió ni se modificó."});
    }
    if(url.pathname==="/api/ai/agent/runs"&&request.method==="GET"){
      if(!teacher||acc.role==="assistant") return json({ok:false,error:"403: el agente es solo para el profesor"},403);
      await ensureAgentSchema(env);
      const {results}=await env.DB.prepare(
        "SELECT id,task,group_id,steps,ai_used,status,summary,created_at "+
        "FROM agent_runs ORDER BY id DESC LIMIT 20").all();
      const day=new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"});
      const u=await env.DB.prepare("SELECT count FROM ai_usage WHERE email=? AND tool='agent' AND day=?")
        .bind(email,day).first();
      return json({ok:true,runs:(results||[]).map(x=>({...x,
        steps:(()=>{try{return JSON.parse(x.steps||"[]")}catch(e){return[]}})()})),
        used_today:u?u.count:0,limit:AI_LIMITS.agent,
        tracing:"d1",aviso:"Trazado en D1 (agent_runs). Agent tracing de Cloudflare exige una app Agents SDK instrumentada."});
    }
    if(url.pathname==="/api/ai/search/index"&&
        (request.method==="GET"||request.method==="POST")){
      if(!teacher) return json({ok:false,error:"403: la indexación es solo para el profesor"},403);
      const r=await ensureAiSearchCatalog(env,request.method==="POST"&&b.force===true);
      return json({...r,aviso:r.status==="completed"
        ?"Catálogo seguro indexado en AI Search. No necesitas subir ningún archivo."
        :"Catálogo enviado a AI Search y en proceso. No necesitas subir ningún archivo; vuelve a consultar el estado en un minuto."},
        r.ok?200:502);
    }
      if(!env.AI) return json({ok:false,error:"503: Workers AI no está enlazado todavía"},503);
      if(url.pathname==="/api/ai/tts"&&request.method==="POST"){
        const text=txt(b.text,300);
        if(!text) return json({ok:false,error:"Escribe una frase en español"},400);
        const cached=await aiCached(env,"tts",email,[text],async()=>{
          const r=await env.AI.run("@cf/myshell-ai/melotts",{prompt:text,lang:"es"});
          let b64="";
          if(r&&typeof r.audio==="string") b64=r.audio;
          else{
            let buf=null;
            if(r instanceof ArrayBuffer) buf=new Uint8Array(r);
            else if(r&&r.getReader){const rd=r.getReader(),parts=[];let n=0;
              for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length}
              buf=new Uint8Array(n);let o=0;for(const p of parts){buf.set(p,o);o+=p.length}}
            else if(r instanceof Uint8Array) buf=r;
            if(buf){let bin="";for(let i=0;i<buf.length;i+=8192)
              bin+=String.fromCharCode(...buf.subarray(i,i+8192));b64=btoa(bin)}
          }
          return b64?{audio_base64:b64,mime:"audio/mpeg"}:{__cache:false};
        });
        if(!cached.ok) return quota("tts",cached);
        if(!cached.value.audio_base64)
          return json({ok:false,error:"502: la voz IA no devolvió audio; prueba otra vez"},502);
        return json({ok:true,...cached.value,cached:cached.cached,
          used:cached.used,limit:cached.limit,remaining:cached.remaining,
          aviso:"Voz automática temporal para practicar: no sustituye la voz de Mo."+
            (cached.cached?" Respuesta repetida desde caché: no consumió cuota.":"")});
      }
      if(url.pathname==="/api/ai/speak-check"&&request.method==="POST"){
        const target=txt(b.target,300);
        if(!target) return json({ok:false,error:"Escribe primero la frase objetivo"},400);
        const audio=validateAiAudio(b.audio_base64,b.mime,b.duration_seconds);
        if(audio.error) return json({ok:false,error:audio.error},400);
        const audioHash=await sha256Hex(audio.bytes);
        const cached=await aiCached(env,"speak",email,[audioHash,target],async()=>{
          const tr=await transcribeCached(env,audio.bytes);
          return tr.transcript?{transcript:tr.transcript}:{__cache:false};
        });
        if(!cached.ok) return quota("speak",cached);
        const transcript=cached.value.transcript||"";
        if(!transcript) return json({ok:false,error:"422: no se entendió el audio; graba cerca del micrófono"},422);
        return json({ok:true,target,transcript,...compareSpeech(target,transcript),
          cached:cached.cached,used:cached.used,limit:cached.limit,
          remaining:cached.remaining,
          aviso:"Ayuda de práctica, sin nota final: la transcripción puede fallar y Mo corrige en clase."+
            (cached.cached?" Respuesta repetida desde caché: no consumió cuota.":"")});
      }
      if(url.pathname==="/api/ai/translate"&&request.method==="POST"){
        const text=txt(b.text,500),dir=b.direction==="ar-es"?"ar-es":"es-ar";
        if(!text) return json({ok:false,error:"Escribe una palabra o frase corta"},400);
        const cached=await aiCached(env,"translate",email,[dir,text],async()=>{
          const prompt=dir==="es-ar"
            ?"Traduce al árabe egipcio claro y breve, solo la traducción y, si ayuda, una nota de uso de máximo 8 palabras. Texto en español: "+text
            :"Traduce al español claro y breve, solo la traducción. Texto en árabe: "+text;
          const out=await aiText(env,prompt,220);
          return out?{translation:out}:{__cache:false};
        });
        if(!cached.ok) return quota("translate",cached);
        if(!cached.value.translation)
          return json({ok:false,error:"502: la IA no devolvió traducción"},502);
        return json({ok:true,...cached.value,direction:dir,cached:cached.cached,
          used:cached.used,limit:cached.limit,remaining:cached.remaining,
          aviso:"Traducción de ayuda: el contenido de la clase lo revisa Mo."+
            (cached.cached?" Respuesta repetida desde caché: no consumió cuota.":"")});
      }
      if(url.pathname==="/api/ai/ask"&&request.method==="POST"){
        const q=txt(b.question,300);
        if(q.length<3) return json({ok:false,error:"Escribe tu pregunta en árabe o español"},400);
        const normalized=q.toLowerCase().normalize("NFD")
          .replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ");
        const cached=await aiCached(env,"ask",email,
          [normalized,publicCacheHash(JSON.stringify(SEARCH_CATALOG))],async()=>{
          let found=null,mode="palabras-d1";
          try{ found=await aiSearchAsk(env,q); if(found) mode=found.mode; }catch(e){ found=null; }
          if(!found){
            try{ const sem=await semanticSearch(env,q);
              if(sem){found=sem;mode=sem.mode;} }catch(e){ found=null; }
          }
          const sources=found?found.results.slice(0,5):keywordSearch(q).slice(0,5);
          const answer=await groundedAnswer(env,q,sources);
          return {answer,sources,mode,...(mode==="palabras-d1"?{__cache:false}:{})};
        });
        if(!cached.ok) return quota("ask",cached);
        const {answer,sources,mode}=cached.value;
        return json({ok:true,question:q,answer,sources,mode,
          ai_search:!!env.AI_SEARCH,cached:cached.cached,used:cached.used,
          limit:cached.limit,remaining:cached.remaining,
          aviso:(mode==="ai-search"
            ?"Respuesta de AI Search desde el contenido seguro del sitio, con fuentes."
            :"AI Search aún no respondió o llegó a su cuota gratuita del mes: respuesta desde la búsqueda del sitio (D1/Vectorize) con fuentes. Pregúntale a Mo si necesitas más.")+
            (cached.cached?" Respuesta repetida desde caché: no consumió cuota.":"")});
      }
      if(url.pathname==="/api/ai/draft"&&request.method==="POST"){
        if(!teacher) return json({ok:false,error:"403: los borradores son solo para el profesor"},403);
        const kind=["ejemplos","ejercicio","feedback"].includes(b.kind)?b.kind:"ejemplos";
        const topic=txt(b.topic,300),level=txt(b.level,20)||"B1.1";
        if(!topic) return json({ok:false,error:"Escribe el tema o la forma de la sesión"},400);
        const cached=await aiCached(env,"draft",email,[kind,level,topic],async()=>{
          const ask={ejemplos:"8 ejemplos vivos y cortos, cada uno con una pregunta para hablar",
            ejercicio:"un ejercicio corto de 6 ítems con respuestas separadas al final",
            feedback:"comentarios breves y amable con una tarea corta de práctica"}[kind];
          const out=await aiText(env,"Eres profesor de español para alumnos egipcios, nivel "+level+
            ". Prepara "+ask+" sobre: "+topic+". Español simple, sin copiar libros, "+
            "sin inventar datos del alumno. Es un borrador para que Mo lo revise.",650);
          return out?{draft:out}:{__cache:false};
        });
        if(!cached.ok) return quota("draft",cached);
        if(!cached.value.draft)
          return json({ok:false,error:"502: la IA no devolvió borrador"},502);
        return json({ok:true,kind,...cached.value,cached:cached.cached,
          used:cached.used,limit:cached.limit,remaining:cached.remaining,
          aviso:"Borrador sin publicar ni enviar: revísalo y apruébalo tú."+
            (cached.cached?" Respuesta repetida desde caché: no consumió cuota.":"")});
      }
    }catch(e){
      return json({ok:false,error:"502: Workers AI no respondió ("+
        String(e&&e.message||e).slice(0,160)+"). Prueba otra vez en un minuto."},502);
    }
    return json({ok:false,error:"404: herramienta IA no existe"},404);
  }

  if (url.pathname === "/api/my-sessions" && request.method === "GET") {
    // D36 canonical scheduling: student reads D1 class_sessions of own group
    // (same source teacher calendario writes), not Firestore ent_ClassSlot.
    const me = await activeStudent(env, payload);
    if (!me) return json({ ok: false,
      error: "403: tus clases aparecen cuando Mo activa tu cuenta y tu grupo" }, 403);
    const items = me.group_id ? (await env.DB.prepare(
      "SELECT cs.id,cs.group_id,cs.starts_at,cs.ends_at,cs.topic,cs.zoom_url,cs.status,g.name AS grupo " +
      "FROM class_sessions cs LEFT JOIN groups g ON g.id=cs.group_id " +
      "WHERE cs.group_id=? AND (cs.starts_at>=datetime('now','+2 hours','-30 days') OR cs.status='live') ORDER BY cs.starts_at ASC LIMIT 200")
      .bind(me.group_id).all()).results || [] : [];
    let zoom1="",zoom2="";try{const zr=(await env.DB.prepare("SELECT key,value FROM settings WHERE key IN ('zoom_url1','zoom_url2')").all()).results||[];for(const r of zr){if(r.key==="zoom_url1")zoom1=r.value||"";if(r.key==="zoom_url2")zoom2=r.value||""}}catch(e){}
    // D48 server Zoom window: UI hiding is not security. A usable URL is
    // returned only for a live session or inside its Cairo scheduled window.
    const cairoNowZoom=new Intl.DateTimeFormat("sv-SE",{timeZone:"Africa/Cairo",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false}).format(new Date()).replace(" ","T");
    const zoomEnd=x=>x.ends_at||(()=>{const d=new Date(String(x.starts_at||"").replace("T"," ")+"Z");return isNaN(d)?"":new Date(d.getTime()+120*60000).toISOString().slice(0,19)})();
    const zoomOpen=x=>["live","scheduled"].includes(x.status)&&String(x.starts_at||"")<=cairoNowZoom&&cairoNowZoom<zoomEnd(x);
    return json({ ok: true, zoom_url1:"", zoom_url2:"", items: items.map(x=>({id:x.id,group_id:x.group_id,zoom_available:zoomOpen(x),zoom_url1:zoomOpen(x)?(zoom1||x.zoom_url||""):"",zoom_url2:zoomOpen(x)?zoom2:"",zoom_url:zoomOpen(x)?(x.zoom_url||zoom1||""):"",
      starts_at:x.starts_at,ends_at:x.ends_at,title:x.topic,topic:x.topic,
      status:x.status,group:x.grupo,grupo:x.grupo,session_num:(()=>{const m=String(x.topic||"").match(/Sesión 0?([1-8])\b/);return m?Number(m[1]):null})()})) });
  }
  if (url.pathname === "/api/my-attendance" && request.method === "GET") {
    // D46 canonical attendance: D1 only, own student record.
    const me = await activeStudent(env, payload);
    if (!me) return json({ ok: false,
      error: "403: tu asistencia aparece cuando Mo activa tu cuenta y tu grupo" }, 403);
    const items = (await env.DB.prepare(
      "SELECT a.id,a.session_id,a.student_id,a.status,a.created_at," +
      "cs.starts_at,cs.ends_at,cs.topic,cs.status AS session_status,cs.group_id " +
      "FROM attendance a JOIN class_sessions cs ON cs.id=a.session_id " +
      "WHERE a.student_id=? ORDER BY cs.starts_at DESC LIMIT 200")
      .bind(me.id).all()).results || [];
    const cairoNowAtt=new Intl.DateTimeFormat("sv-SE",{timeZone:"Africa/Cairo",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false}).format(new Date()).replace(" ","T");
    const mapped=items.map(x=>{const n=(()=>{const m=String(x.topic||"").match(/Sesión 0?([1-8])\b/);return m?Number(m[1]):null})();return{id:x.id,session_id:x.session_id,status:x.status,created_at:x.created_at,starts_at:x.starts_at,ends_at:x.ends_at,topic:x.topic,session_status:x.session_status,session:n,session_num:n,date:String(x.starts_at||"").slice(0,10),source:"D1"}});
    const held=mapped.filter(x=>!["cancelled","postponed"].includes(x.session_status)&&String(x.starts_at||"")<=cairoNowAtt);
    const present=held.filter(x=>["present","late"].includes(x.status)).length;
    const absent=held.filter(x=>x.status==="absent").length;
    return json({ ok:true, source:"D1", items:mapped,
      summary:{present,absent,registered:present+absent,
        pct:(present+absent)?Math.round(100*present/(present+absent)):null} });
  }
  if (url.pathname === "/api/my-tasks" && request.method === "GET") {
    // Tareas publicadas de MI grupo + mis entregas. El audio no va en la
    // lista: solo metadatos y si sigue disponible (40 días).
    await cleanupExpiredAudio(env);
    const me = await activeStudent(env, payload);
    if (!me) return json({ ok: false,
      error: "403: tus tareas aparecen cuando Mo activa tu cuenta y tu grupo" }, 403);
    const tasks = me.group_id ? (await env.DB.prepare(
      "SELECT t.id,t.group_id,t.session_id,t.title,t.description,t.due_at," +
      "t.status,t.category,t.session_num,t.task_type,g.name AS grupo " +
      "FROM tasks t LEFT JOIN groups g ON g.id=t.group_id " +
      "WHERE t.group_id=? AND t.status='published' ORDER BY t.id DESC LIMIT 100")
      .bind(me.group_id).all()).results || [] : [];
    const submissions = (await env.DB.prepare(
      "SELECT ts.id,ts.task_id,ts.source_id,ts.answer_text,ts.status,ts.score,ts.feedback," +
      "ts.submitted_at,ts.reviewed_at,ts.type,ts.task_title,ts.session," +
      "ts.audio_mime,ts.audio_size,ts.audio_duration,ts.audio_expires_at," +
      "ts.audio_deleted_at,t.title AS tarea,t.category,t.session_num,t.task_type," +
      "EXISTS(SELECT 1 FROM submission_audio_chunks c WHERE c.submission_id=ts.id) " +
      "AS audio_available FROM task_submissions ts " +
      "LEFT JOIN tasks t ON t.id=ts.task_id WHERE ts.student_id=? " +
      "ORDER BY ts.id DESC LIMIT 100").bind(me.id).all()).results || [];
    const today = await env.DB.prepare(
      "SELECT COUNT(*) AS n FROM audio_upload_events WHERE student_id=? " +
      "AND date(created_at,'+2 hours')=date('now','+2 hours')").bind(me.id).first();
    const active = await env.DB.prepare(
      "SELECT COUNT(*) AS n,COALESCE(SUM(audio_size),0) AS bytes FROM " +
      "task_submissions WHERE student_id=? AND audio_size IS NOT NULL " +
      "AND audio_deleted_at IS NULL AND EXISTS(SELECT 1 FROM " +
      "submission_audio_chunks c WHERE c.submission_id=task_submissions.id)").bind(me.id).first();
    return json({ ok: true, student: { id: me.id, group_id: me.group_id },
      tasks, submissions,
      audio_limits: { seconds: AUDIO_MAX_SECONDS, bytes: AUDIO_MAX_BYTES,
        daily: AUDIO_DAILY_LIMIT, used_today: today ? today.n : 0,
        active: active ? active.n : 0, active_bytes: active ? active.bytes : 0,
        retention_days: 40 } });
  }
  const writtenMatch = url.pathname.match(
    /^\/api\/my-tasks\/(\d+)\/submission$/);
  if (writtenMatch && request.method === "POST") {
    await ensureAudioTaskSchema(env);
    const me = await activeStudent(env, payload);
    if (!me) return json({ ok: false,
      error: "403: solo alumnos B1.1 activos con grupo entregan tareas" }, 403);
    const task = await env.DB.prepare(
      "SELECT id,group_id,title,status FROM tasks WHERE id=?")
      .bind(Number(writtenMatch[1])).first();
    if (!task || task.status !== "published" || task.group_id !== me.group_id)
      return json({ ok: false,
        error: "404: esta tarea no está publicada para tu grupo" }, 404);
    const b = await request.json().catch(() => ({}));
    const answer = String(b.answer_text || "").trim().slice(0, 8000);
    if (!answer) return json({ ok: false, error: "Escribe tu respuesta primero" }, 400);
    const existing = await env.DB.prepare(
      "SELECT id FROM task_submissions WHERE task_id=? AND student_id=?")
      .bind(task.id, me.id).first();
    let submissionId;
    if (existing) {
      submissionId = existing.id;
      await env.DB.prepare(
        "UPDATE task_submissions SET answer_text=?,type='escrita',task_title=?," +
        "status='submitted',score=NULL,feedback=NULL,reviewed_at=NULL,submitted_at=CURRENT_TIMESTAMP WHERE id=?")
        .bind(answer, task.title, submissionId).run();
    } else {
      const r = await env.DB.prepare(
        "INSERT INTO task_submissions(task_id,student_id,answer_text,status,type,task_title) " +
        "VALUES(?,?,?,'submitted','escrita',?)")
        .bind(task.id, me.id, answer, task.title).run();
      submissionId = r.meta.last_row_id;
    }
    await notifyTeacher(env, "task_submission", "Tarea entregada",
      me.full_name + " · " + task.title, me.id, submissionId);
    return json({ ok: true, submission_id: submissionId,
      message: "Entregada ✓ Mo la revisará." }, 201);
  }
  if (url.pathname === "/api/my-session-submission" && request.method === "POST") {
    await ensureAudioTaskSchema(env);
    const me = await activeStudent(env, payload);
    if (!me) return json({ ok: false,
      error: "403: solo alumnos B1.1 activos con grupo entregan tareas" }, 403);
    const b = await request.json().catch(() => ({}));
    const sessionNum = Number(b.session_num), taskNum = Number(b.task_num);
    const answer = String(b.answer_text || "").trim().slice(0, 8000);
    const title = String(b.task_title || "").trim().slice(0, 200);
    if (!Number.isInteger(sessionNum) || sessionNum < 1 || sessionNum > 8 ||
        !Number.isInteger(taskNum) || taskNum < 1 || taskNum > 2 || !title)
      return json({ ok: false, error: "Tarea de sesión no válida" }, 400);
    if (!answer) return json({ ok: false, error: "Escribe tu respuesta primero" }, 400);
    const sourceId = "b11-s" + sessionNum + "-t" + taskNum + "-u" + me.id;
    const existing = await env.DB.prepare(
      "SELECT id FROM task_submissions WHERE source_id=?").bind(sourceId).first();
    let submissionId;
    if (existing) {
      submissionId = existing.id;
      await env.DB.prepare(
        "UPDATE task_submissions SET answer_text=?,status='submitted',score=NULL,feedback=NULL,reviewed_at=NULL," +
        "submitted_at=CURRENT_TIMESTAMP WHERE id=?")
        .bind(answer, submissionId).run();
    } else {
      const r = await env.DB.prepare(
        "INSERT INTO task_submissions(task_id,student_id,answer_text,status,source_id,task_title,session,type) " +
        "VALUES(NULL,?,?,'submitted',?,?,?,'escrita')")
        .bind(me.id, answer, sourceId, title, String(sessionNum)).run();
      submissionId = r.meta.last_row_id;
    }
    await notifyTeacher(env, "task_submission", "Tarea entregada",
      me.full_name + " · Sesión " + sessionNum + " · " + title, me.id, submissionId);
    return json({ ok: true, submission_id: submissionId,
      message: "Entregada ✓ Mo la revisará." }, 201);
  }
  const audioUploadMatch = url.pathname.match(
    /^\/api\/my-tasks\/(\d+)\/audio-submission$/);
  if (audioUploadMatch && request.method === "POST") {
    await cleanupExpiredAudio(env);
    const me = await activeStudent(env, payload);
    if (!me) return json({ ok: false,
      error: "403: solo alumnos activos entregan grabaciones" }, 403);
    const taskId = Number(audioUploadMatch[1]);
    const task = await env.DB.prepare(
      "SELECT id,group_id,title,category,session_num,task_type,status " +
      "FROM tasks WHERE id=?").bind(taskId).first();
    if (!task || task.status !== "published" || task.group_id !== me.group_id)
      return json({ ok: false,
        error: "404: esta tarea no está publicada para tu grupo" }, 404);
    const isAudioTask = ["audio", "oral", "grabación", "grabacion"]
      .includes(String(task.task_type || "").toLowerCase()) ||
      String(task.category || "").toLowerCase() === "conversación";
    if (!isAudioTask) return json({ ok: false,
      error: "400: esta tarea no es de grabación; pide a Mo una tarea de audio" }, 400);
    const b = await request.json().catch(() => ({}));
    const duration = Math.round(Number(b.duration_seconds) || 0);
    const mime = String(b.mime || "").split(";")[0].trim().toLowerCase();
    if (!AUDIO_MIMES.includes(mime)) return json({ ok: false,
      error: "400: formato de audio no válido; graba desde el móvil en la página" }, 400);
    if (!duration || duration > AUDIO_MAX_SECONDS) return json({ ok: false,
      error: "400: la grabación debe durar máximo " + AUDIO_MAX_SECONDS + " segundos" }, 400);
    const decoded = decodeAudioBase64(b.audio_base64);
    if (!decoded || !audioMagicOk(decoded.bytes, mime)) return json({ ok: false,
      error: "400: no se recibió un audio válido o supera " +
        Math.round(AUDIO_MAX_BYTES / 1024) + " KB; graba más corto y cerca del micrófono" }, 400);
    const today = await env.DB.prepare(
      "SELECT COUNT(*) AS n FROM audio_upload_events WHERE student_id=? " +
      "AND date(created_at,'+2 hours')=date('now','+2 hours')").bind(me.id).first();
    if (today && today.n >= AUDIO_DAILY_LIMIT) return json({ ok: false,
      error: "429: llegaste al límite gratuito de hoy (" + AUDIO_DAILY_LIMIT +
        " grabaciones). Vuelve mañana; tu tarea anterior sigue guardada." }, 429);
    const existing = await env.DB.prepare(
      "SELECT id,status,audio_size FROM task_submissions " +
      "WHERE task_id=? AND student_id=? ORDER BY id DESC LIMIT 1")
      .bind(taskId, me.id).first();
    const active = await env.DB.prepare(
      "SELECT COUNT(*) AS n,COALESCE(SUM(audio_size),0) AS bytes FROM " +
      "task_submissions WHERE student_id=? AND audio_size IS NOT NULL " +
      "AND audio_deleted_at IS NULL AND EXISTS(SELECT 1 FROM " +
      "submission_audio_chunks c WHERE c.submission_id=task_submissions.id)").bind(me.id).first();
    const replacingBytes = existing && existing.audio_size ? existing.audio_size : 0;
    if ((!existing || !existing.audio_size) && active && active.n >= AUDIO_ACTIVE_LIMIT)
      return json({ ok: false, error: "429: tienes " + AUDIO_ACTIVE_LIMIT +
        " grabaciones guardadas; las más viejas se borran a los 40 días" }, 429);
    if (active && active.bytes - replacingBytes + decoded.bytes.length > AUDIO_STUDENT_BYTES)
      return json({ ok: false,
        error: "429: llegaste al espacio gratuito de grabaciones; espera el borrado de 40 días" }, 429);
    const total = await env.DB.prepare(
      "SELECT COALESCE(SUM(audio_size),0) AS bytes FROM task_submissions " +
      "WHERE audio_deleted_at IS NULL AND audio_size IS NOT NULL").first();
    if (total && total.bytes - replacingBytes + decoded.bytes.length > AUDIO_TOTAL_BYTES)
      return json({ ok: false,
        error: "503: el almacenamiento gratuito de audios está lleno por ahora; avisa a Mo" }, 503);
    const answer = String(b.answer_text || "").trim().slice(0, 2000) || null;
    let submissionId;
    if (existing) {
      submissionId = existing.id;
      await env.DB.prepare(
        "DELETE FROM submission_audio_chunks WHERE submission_id=?")
        .bind(submissionId).run();
      await env.DB.prepare(
        "UPDATE task_submissions SET answer_text=?,type='audio',task_title=?," +
        "session=?,status='pending',score=NULL,feedback=NULL,reviewed_at=NULL," +
        "submitted_at=CURRENT_TIMESTAMP,audio_mime=?,audio_size=?," +
        "audio_duration=?,audio_expires_at=datetime('now','+40 days')," +
        "audio_deleted_at=NULL WHERE id=?").bind(answer, task.title,
          task.session_num ? String(task.session_num) : null, mime,
          decoded.bytes.length, duration, submissionId).run();
    } else {
      const r = await env.DB.prepare(
        "INSERT INTO task_submissions(task_id,student_id,answer_text,status," +
        "submitted_at,type,task_title,session,audio_mime,audio_size," +
        "audio_duration,audio_expires_at) VALUES(?,?,?,'pending'," +
        "CURRENT_TIMESTAMP,'audio',?,?,?,?,?,datetime('now','+40 days'))")
        .bind(taskId, me.id, answer, task.title,
          task.session_num ? String(task.session_num) : null, mime,
          decoded.bytes.length, duration).run();
      submissionId = r.meta.last_row_id;
    }
    const audioUrl = "/api/submissions/" + submissionId + "/audio";
    await env.DB.prepare("UPDATE task_submissions SET audio_url=? WHERE id=?")
      .bind(audioUrl, submissionId).run();
    const chunkSize = 48000;
    for (let i = 0, at = 0; at < decoded.base64.length; i++, at += chunkSize) {
      await env.DB.prepare(
        "INSERT INTO submission_audio_chunks(submission_id,chunk_index,data_base64) " +
        "VALUES(?,?,?)").bind(submissionId, i,
          decoded.base64.slice(at, at + chunkSize)).run();
    }
    await env.DB.prepare(
      "INSERT INTO audio_upload_events(student_id,task_id) VALUES(?,?)")
      .bind(me.id, taskId).run();
    await track(env,"audio","grabacion",decoded.bytes.length);
    await notifyTeacher(env, "audio_submission", "Grabación nueva",
      (me.full_name || "Un alumno") + " · " + task.title, me.id, submissionId);
    return json({ ok: true, submission_id: submissionId, audio_url: audioUrl,
      duration_seconds: duration, size_bytes: decoded.bytes.length,
      expires_in_days: 40,
      message: "Grabación guardada en tu perfil. Mo puede escucharla y comentarla; el audio se borra a los 40 días." }, 201);
  }
  const audioPlayMatch = url.pathname.match(/^\/api\/submissions\/(\d+)\/audio$/);
  if (audioPlayMatch && request.method === "GET") {
    await cleanupExpiredAudio(env);
    const id = Number(audioPlayMatch[1]);
    const sub = await env.DB.prepare(
      "SELECT id,student_id,audio_mime,audio_size,audio_expires_at," +
      "audio_deleted_at FROM task_submissions WHERE id=?").bind(id).first();
    if (!sub) return json({ ok: false, error: "404: la entrega no existe" }, 404);
    // D38: staff dinámico (teacher/assistant de su grupo) también escucha;
    // antes isTeacher==owner dejaba fuera a teacher/assistant con 403.
    const accAudio = await accessFor(env, payload);
    if (!(accAudio.teacher && accAudio.role !== "assistant")) {
      const stuRow = await env.DB.prepare("SELECT group_id FROM students WHERE id=?")
        .bind(sub.student_id).first().catch(()=>null);
      const staffOk = accAudio.teacher && canGroup(accAudio, stuRow && stuRow.group_id);
      if (!staffOk) {
        const me = await activeStudent(env, payload);
        if (!me || me.id !== sub.student_id) return json({ ok: false,
          error: "403: esta grabación es privada: solo el alumno y Mo" }, 403);
      }
    }
    if (sub.audio_deleted_at || !sub.audio_size) return json({ ok: false,
      error: "410: el audio ya se borró (40 días); quedan la nota y los comentarios" }, 410);
    const chunks = (await env.DB.prepare(
      "SELECT data_base64 FROM submission_audio_chunks WHERE submission_id=? " +
      "ORDER BY chunk_index").bind(id).all()).results || [];
    if (!chunks.length) return json({ ok: false,
      error: "410: el audio ya no está guardado" }, 410);
    const decoded = decodeAudioBase64(chunks.map((c) => c.data_base64).join(""));
    if (!decoded) return json({ ok: false, error: "500: audio guardado no válido" }, 500);
    return new Response(decoded.bytes, { headers: {
      "content-type": sub.audio_mime || "audio/webm",
      "content-length": String(decoded.bytes.length),
      "content-disposition": "inline; filename=grabacion-" + id,
      "cache-control": "private, no-store" } });
  }
  const mySubDeleteMatch = url.pathname.match(/^\/api\/my-submissions\/(\d+)$/);
  if (mySubDeleteMatch && request.method === "DELETE") {
    await ensureAudioTaskSchema(env);
    const me = await activeStudent(env, payload);
    if (!me) return json({ ok: false, error: "403: solo alumnos activos" }, 403);
    const id = Number(mySubDeleteMatch[1]);
    const sub = await env.DB.prepare(
      "SELECT id FROM task_submissions WHERE id=? AND student_id=?")
      .bind(id, me.id).first();
    if (!sub) return json({ ok: false, error: "404: la entrega no existe" }, 404);
    await env.DB.prepare(
      "DELETE FROM submission_audio_chunks WHERE submission_id=?").bind(id).run();
    await env.DB.prepare("DELETE FROM task_submissions WHERE id=?").bind(id).run();
    return json({ ok: true, deleted: id });
  }

  // RBAC: gestión de roles solo owner; assistant limitado a sus grupos.
  const accR = await accessFor(env, payload);
  if (url.pathname === "/api/staff-roles") {
    if (!accR.owner) return json({ ok:false, error:"403: solo owner gestiona roles" },403);
    await ensureStaffRoles(env);
    if (request.method === "GET") {
      const {results}=await env.DB.prepare(
        "SELECT email,role,allowed_groups,active,updated_at FROM staff_roles ORDER BY role,email").all();
      return json({ok:true,items:(results||[]).map(r=>({email:r.email,role:r.role,
        allowedGroups:parseGroups(r.allowed_groups),active:!!r.active,updatedAt:r.updated_at}))});
    }
    if (request.method === "POST" || request.method === "PUT") {
      const b=await request.json().catch(()=>({}));
      const email=normEmail(b.email), role=String(b.role||"").toLowerCase();
      const groups=parseGroups(JSON.stringify(Array.isArray(b.allowedGroups)?b.allowedGroups:[]));
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ok:false,error:"Correo no válido"},400);
      if(!["teacher","assistant","student"].includes(role))
        return json({ok:false,error:"Rol no válido: teacher, assistant o student (owner es fijo)"},400);
      if(OWNER_EMAILS.includes(email)) return json({ok:false,error:"409: los owners fijos no se cambian"},409);
      if(role==="assistant"&&!groups.length)
        return json({ok:false,error:"El assistant necesita al menos un grupo"},400);
      if(groups.length){
        const ph=groups.map(()=>"?").join(",");
        const found=await env.DB.prepare(`SELECT id FROM groups WHERE id IN (${ph})`).bind(...groups).all();
        if((found.results||[]).length!==groups.length)
          return json({ok:false,error:"Algún grupo no existe en D1"},400);
      }
      await env.DB.prepare("INSERT INTO staff_roles(email,role,allowed_groups,active,updated_at) "+
        "VALUES(?,?,?,?,CURRENT_TIMESTAMP) ON CONFLICT(email) DO UPDATE SET role=excluded.role,"+
        "allowed_groups=excluded.allowed_groups,active=excluded.active,updated_at=CURRENT_TIMESTAMP")
        .bind(email,role,JSON.stringify(groups),b.active===false?0:1).run();
      return json({ok:true,item:{email,role,allowedGroups:groups,active:b.active!==false},
        message:"Rol guardado en D1 ✓ Entra con contraseña."});
    }
    if (request.method === "DELETE") {
      const email=normEmail(url.searchParams.get("email")||"");
      if(OWNER_EMAILS.includes(email)) return json({ok:false,error:"409: los owners fijos no se revocan"},409);
      await env.DB.prepare("UPDATE staff_roles SET role='student',allowed_groups='[]',active=1,"+
        "updated_at=CURRENT_TIMESTAMP WHERE email=?").bind(email).run();
      return json({ok:true,revoked:email,message:"Acceso staff revocado ✓ Queda como student."});
    }
    return json({ok:false,error:"405: método no permitido"},405);
  }
  if (!accR.teacher)
    return json({ ok: false, error: "403: solo owner/profesor" }, 403);
  if (accR.role === "assistant") {
    const p=url.pathname;
    const allowed=/^\/api\/(groups|students|sessions|tasks|submissions|attendance|evaluations|mistakes|feedback|group-content|notifications|activity)(\/|$)/.test(p)
      && !p.startsWith("/api/submissions/import");
    if(!allowed) return json({ok:false,error:"403: assistant solo contenido de sus grupos; sin pagos, ajustes ni roles"},403);
    if(request.method!=="GET"){
      const b=await request.clone().json().catch(()=>({}));
      if(Object.keys(b).some(k=>/payment|pago|cuota/i.test(k)))
        return json({ok:false,error:"403: assistant no toca pagos"},403);
      let gid=Number(b.group_id)||null;
      const stuM=p.match(/^\/api\/students\/(\d+)(\/profile)?$/);
      const sesM=p.match(/^\/api\/sessions\/(\d+)/);
      const subM=p.match(/^\/api\/submissions\/(\d+)$/);
      if(stuM){const r=await env.DB.prepare("SELECT group_id FROM students WHERE id=?").bind(Number(stuM[1])).first();gid=r&&r.group_id;}
      else if(sesM){const r=await env.DB.prepare("SELECT group_id FROM class_sessions WHERE id=?").bind(Number(sesM[1])).first();gid=r&&r.group_id;}
      else if(subM){const r=await env.DB.prepare("SELECT s.group_id FROM task_submissions ts JOIN students s ON s.id=ts.student_id WHERE ts.id=?").bind(Number(subM[1])).first();gid=r&&r.group_id;}
      else if(b.student_id){const r=await env.DB.prepare("SELECT group_id FROM students WHERE id=?").bind(Number(b.student_id)).first();gid=r&&r.group_id;}
      const mistM=p.match(/^\/api\/mistakes\/(\d+)$/);
      const notifM=p.match(/^\/api\/notifications\/(\d+)\/read$/);
      if(mistM){const r=await env.DB.prepare("SELECT s.group_id FROM student_mistakes m JOIN students s ON s.id=m.student_id WHERE m.id=?").bind(Number(mistM[1])).first();gid=r&&r.group_id;}
      else if(notifM){const r=await env.DB.prepare("SELECT s.group_id FROM notifications n JOIN students s ON s.id=n.student_id WHERE n.id=?").bind(Number(notifM[1])).first();gid=r&&r.group_id;}
      else if(p==="/api/notifications/read-all"){gid=accR.allowedGroups[0]||null;}
      if(b.session_id){const r=await env.DB.prepare("SELECT group_id FROM class_sessions WHERE id=?").bind(Number(b.session_id)).first();if(!r||!canGroup(accR,r.group_id))return json({ok:false,error:"403: esa sesión no está asignada a tu cuenta assistant"},403);}
      // D46: batch attendance carries session ids inside items[]; the
      // assistant guard must see them or it rejects its own group (and
      // must never let a foreign session hide inside a batch).
      if(Array.isArray(b.items)){for(const it of b.items){const r=await env.DB.prepare("SELECT group_id FROM class_sessions WHERE id=?").bind(Number(it&&it.session_id)).first();if(!r||!canGroup(accR,r.group_id))return json({ok:false,error:"403: esa sesión no está asignada a tu cuenta assistant"},403);if(gid===null)gid=r.group_id;}}
      if(!canGroup(accR,gid)) return json({ok:false,error:"403: ese grupo no está asignado a tu cuenta assistant"},403);
      // D36: el grupo DESTINO tambien debe estar asignado (PATCH sesion no mueve a grupo ajeno)
      if(b.group_id!==undefined&&!canGroup(accR,Number(b.group_id)||null)) return json({ok:false,error:"403: grupo destino no asignado a tu cuenta assistant"},403);
      if((b.group!==undefined||b.grupo!==undefined)&&p.startsWith("/api/sessions")){const _gn=String(b.group||b.grupo||"").trim();const _gr=_gn?await env.DB.prepare("SELECT id FROM groups WHERE name=?").bind(_gn).first():null;if(!_gr||!canGroup(accR,_gr.id))return json({ok:false,error:"403: grupo destino no asignado a tu cuenta assistant"},403);}
      if(p==="/api/students"&&request.method==="POST")
        return json({ok:false,error:"403: assistant no crea alumnos ni aprueba accesos"},403);
      if(stuM&&request.method!=="GET"&&
          ["email","correo","status","group_id","group","grupo","level","nivel"]
            .some(k=>b[k]!==undefined))
        return json({ok:false,error:"403: assistant no cambia correo, estado, grupo ni nivel"},403);
    }
  }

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
      return g ? { id: g.id, name: g.name, level: normLevel(g.level) }
        : { error: "El grupo no existe en D1" };
    }
    const name = str(b.group || b.grupo, 80);
    if (!name) return { id: null };
    const g = await env.DB.prepare("SELECT id,name,level FROM groups WHERE name=?").bind(name).first();
    return g ? { id: g.id, name: g.name, level: normLevel(g.level) }
      : { error: "El grupo «" + name + "» no existe en D1; créalo con + Grupo" };
  }
  async function exists(table, id) {
    return !!(await env.DB.prepare(`SELECT id FROM ${table} WHERE id=?`).bind(id).first());
  }
  try {

    await cleanupExpiredAudio(env);
    // Perfil completo del alumno (solo profesor): todo desde D1.
    const profMatch = path.match(/^\/api\/students\/(\d+)\/profile$/);
    if (profMatch && method === "GET") {
      const id = Number(profMatch[1]);
      const student = await env.DB.prepare(
        "SELECT s.*,g.name AS grupo FROM students s LEFT JOIN groups g ON g.id=s.group_id WHERE s.id=?")
        .bind(id).first();
      if (!student) return notFound("El alumno");
      if (!canGroup(accR, student.group_id))
        return json({ok:false,error:"403: ese alumno no es de tus grupos"},403);
      if (accR.role==="assistant") for(const k of Object.keys(student))
        if(/payment|pago|cuota/i.test(k)) delete student[k];
      const q = async (sql, ...b) => (await env.DB.prepare(sql).bind(...b).all()).results || [];
      await ensurePlacementSchema(env).catch(() => {});
      const [activity, mistakes, feedback, subs, evals, att, tasksG, placements] = await Promise.all([
        q("SELECT session_num,section,activity_type,correct,score,detail,created_at FROM session_activity WHERE student_id=? ORDER BY id DESC LIMIT 80", id),
        q("SELECT * FROM student_mistakes WHERE student_id=? ORDER BY id DESC LIMIT 100", id),
        q("SELECT * FROM student_feedback WHERE student_id=? ORDER BY id DESC LIMIT 50", id),
        q("SELECT ts.id,ts.task_id,ts.answer_text,ts.status,ts.score,ts.feedback,ts.submitted_at,ts.type,ts.audio_url,ts.audio_mime,ts.audio_size,ts.audio_duration,ts.audio_expires_at,ts.audio_deleted_at,t.title AS tarea,t.category,t.session_num,t.task_type,EXISTS(SELECT 1 FROM submission_audio_chunks c WHERE c.submission_id=ts.id) AS audio_available FROM task_submissions ts LEFT JOIN tasks t ON t.id=ts.task_id WHERE ts.student_id=? ORDER BY ts.id DESC LIMIT 50", id),
        q("SELECT type,score,max_score,notes,evaluated_at FROM progress_evaluations WHERE student_id=? ORDER BY id DESC LIMIT 50", id),
        q("SELECT a.status,a.notes,a.created_at,cs.topic FROM attendance a LEFT JOIN class_sessions cs ON cs.id=a.session_id WHERE a.student_id=? ORDER BY a.id DESC LIMIT 50", id),
        student.group_id ? q("SELECT id,title,description,category,session_num,task_type,due_at,status FROM tasks WHERE group_id=? ORDER BY id DESC LIMIT 50", student.group_id) : Promise.resolve([]),
        q("SELECT id,full_name,contact_type,phone,email,chosen_level,recommended_level,recommended_sublevel,score,total,skill_detail,answers,speaking_prompt,audio_duration,transcript,ai_draft,status,created_at FROM placement_tests WHERE student_id=? OR (?<>'' AND lower(email)=lower(?)) OR (?<>'' AND phone=?) ORDER BY id DESC LIMIT 20", id, student.email || "", student.email || "", student.phone || "", student.phone || "").catch(() => []),
      ]);
      const answers = activity.filter(a=>a.activity_type==="answer");
      const byCat = {};
      mistakes.forEach(m=>{ byCat[m.category||"otro"]=(byCat[m.category||"otro"]||0)+1; });
      const bySession = {};
      activity.forEach(a=>{ const k=a.session_num||0; bySession[k]=(bySession[k]||0)+1; });
      return json({ ok:true, student, activity, mistakes, feedback,
        submissions:subs, evaluations:evals, attendance:att, group_tasks:tasksG, placements,
        summary:{ eventos:activity.length, respuestas:answers.length,
          aciertos:answers.filter(a=>a.correct===1).length,
          errores_abiertos:mistakes.filter(m=>m.status!=="resolved").length,
          errores_por_categoria:byCat, actividad_por_sesion:bySession } });
    }

    // Tests de nivel adaptativos (solo profesor): resultado, detalle por
    // habilidad, transcripción, borrador IA y grabación guardada en D1.
    if (path === "/api/placement" && method === "GET") {
      await ensurePlacementSchema(env);
      const { results } = await env.DB.prepare(
        "SELECT id,full_name,contact_type,phone,email,chosen_level," +
        "recommended_level,recommended_sublevel,score,total,skill_detail," +
        "answers,speaking_prompt,audio_mime,audio_size,audio_duration,transcript," +
        "ai_draft,student_id,status,created_at FROM placement_tests " +
        "ORDER BY id DESC LIMIT 50").all();
      const items = results || [];
      if (items.length) {
        const ids = items.map(x => x.id).join(",");
        const { results: rds } = await env.DB.prepare(
          "SELECT id,placement_id,task,band,stimulus,audio_duration," +
          "transcript,match_pct FROM placement_readings " +
          "WHERE placement_id IN (" + ids + ") ORDER BY task").all()
          .catch(() => ({ results: [] }));
        for (const x of items)
          x.readings = (rds || []).filter(r => r.placement_id === x.id);
      }
      return json({ ok:true, items });
    }
    const placementAudio = path.match(/^\/api\/placement\/(\d+)\/audio$/);
    if (placementAudio && method === "GET") {
      await ensurePlacementSchema(env);
      const id = Number(placementAudio[1]);
      const row = await env.DB.prepare(
        "SELECT audio_mime FROM placement_tests WHERE id=?").bind(id).first();
      if (!row) return notFound("El test de nivel");
      const { results } = await env.DB.prepare(
        "SELECT data_base64 FROM placement_audio_chunks WHERE placement_id=? " +
        "ORDER BY chunk_index").bind(id).all();
      const b64 = (results || []).map(r => r.data_base64).join("");
      if (!b64) return notFound("La grabación");
      const bin = atob(b64);
      const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
      return new Response(bytes, { headers: {
        "content-type": row.audio_mime || "audio/webm",
        "cache-control": "no-store" } });
    }
    const readingAudio = path.match(/^\/api\/placement\/reading\/(\d+)\/audio$/);
    if (readingAudio && method === "GET") {
      await ensurePlacementSchema(env);
      const rid = Number(readingAudio[1]);
      const row = await env.DB.prepare(
        "SELECT audio_mime FROM placement_readings WHERE id=?").bind(rid).first();
      if (!row) return notFound("La lectura grabada");
      const { results } = await env.DB.prepare(
        "SELECT data_base64 FROM placement_reading_chunks WHERE reading_id=? " +
        "ORDER BY chunk_index").bind(rid).all();
      const b64 = (results || []).map(r => r.data_base64).join("");
      if (!b64) return notFound("La lectura grabada");
      const bin = atob(b64);
      const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
      return new Response(bytes, { headers: {
        "content-type": row.audio_mime || "audio/webm",
        "cache-control": "no-store" } });
    }
    // Registrar error rápido durante la clase.
    if (path === "/api/mistakes" && method === "POST") {
      const b = await body(), sid = posInt(b.student_id);
      const category = str(b.category, 40).toLowerCase();
      if (!sid || !(await exists("students", sid))) return bad("Elige un alumno válido de D1");
      if (!MISTAKE_CATS.includes(category)) return bad("Categoría no válida: "+MISTAKE_CATS.join(", "));
      const note = str(b.note, 500), wrong = str(b.example_wrong, 300), right = str(b.example_right, 300);
      if (!note && !wrong) return bad("Escribe la nota del error o el ejemplo");
      const stu = await env.DB.prepare("SELECT group_id FROM students WHERE id=?").bind(sid).first();
      const r = await env.DB.prepare(
        "INSERT INTO student_mistakes(student_id,group_id,session_num,category,note,example_wrong,example_right,source) VALUES(?,?,?,?,?,?,?,?)")
        .bind(sid, stu?stu.group_id:null, posInt(b.session_num), category,
          note||null, wrong||null, right||null, str(b.source,30)||"clase").run();
      const item = await env.DB.prepare("SELECT * FROM student_mistakes WHERE id=?")
        .bind(r.meta.last_row_id).first();
      return json({ ok:true, item }, 201);
    }
    const mistMatch = path.match(/^\/api\/mistakes\/(\d+)$/);
    if (mistMatch && method === "PATCH") {
      const b = await body(), status = str(b.status,20);
      if (!["open","resolved"].includes(status)) return bad("Estado no válido");
      await env.DB.prepare("UPDATE student_mistakes SET status=?,resolved_at=CASE WHEN ?='resolved' THEN CURRENT_TIMESTAMP ELSE NULL END WHERE id=?")
        .bind(status,status,Number(mistMatch[1])).run();
      return json({ ok:true });
    }
    // Comentarios: Mo lo guarda como borrador o lo envía; nunca automático.
    if (path === "/api/feedback" && method === "POST") {
      const b = await body(), sid = posInt(b.student_id);
      const text = str(b.body, 3000);
      if (!sid || !(await exists("students", sid))) return bad("Elige un alumno válido de D1");
      if (!text) return bad("Escribe los comentarios antes de guardar");
      const channel = oneOf(str(b.channel,20), ["site","whatsapp"], "site");
      const status = oneOf(str(b.status,20), ["draft","sent"], "draft");
      if (!channel || !status) return bad("Canal o estado no válido");
      const subId=posInt(b.submission_id);
      if(subId){const sub=await env.DB.prepare("SELECT student_id FROM task_submissions WHERE id=?").bind(subId).first();
        if(!sub||sub.student_id!==sid) return json({ok:false,error:"403: esa entrega no pertenece a ese alumno"},403);}
      const r = await env.DB.prepare(
        "INSERT INTO student_feedback(student_id,submission_id,session_num,body,channel,status,ai_assisted,sent_at) VALUES(?,?,?,?,?,?,?,CASE WHEN ?='sent' THEN CURRENT_TIMESTAMP END)")
        .bind(sid, posInt(b.submission_id), posInt(b.session_num), text, channel, status,
          b.ai_assisted?1:0, status).run();
      if (status==="sent" && posInt(b.submission_id)) {
        try{ await env.DB.prepare("UPDATE task_submissions SET feedback=?,status='reviewed',reviewed_at=CURRENT_TIMESTAMP WHERE id=?")
          .bind(text, posInt(b.submission_id)).run(); }catch(e){}
      }
      const item = await env.DB.prepare("SELECT * FROM student_feedback WHERE id=?")
        .bind(r.meta.last_row_id).first();
      // Errores que Mo añade a mano al revisar: quedan abiertos para el
      // inicio de la próxima clase. Nunca los inventa ni los envía el AI.
      let mistakesSaved=0;
      if (Array.isArray(b.mistakes)) {
        const stu2 = await env.DB.prepare("SELECT group_id FROM students WHERE id=?").bind(sid).first();
        for (const m of b.mistakes.slice(0,10)) {
          const cat=str(m&&m.category,40).toLowerCase(), note=str(m&&m.note,500);
          const wrong=str(m&&m.example_wrong,300), right=str(m&&m.example_right,300);
          if (!MISTAKE_CATS.includes(cat) || (!note && !wrong)) continue;
          await env.DB.prepare(
            "INSERT INTO student_mistakes(student_id,group_id,session_num,category,note,example_wrong,example_right,source) VALUES(?,?,?,?,?,?,?,?)")
            .bind(sid, stu2?stu2.group_id:null, posInt(b.session_num), cat,
              note||null, wrong||null, right||null, "feedback").run();
          mistakesSaved++;
        }
      }
      // Aprobado y enviado en el sitio = aviso en la campana del alumno.
      let notified=0;
      if (status==="sent" && channel==="site") {
        notified = await notifyStudents(env, { audience_type:"student",
          student_id:sid, type:"feedback", title:"Comentarios nuevos de Mo",
          body:text.slice(0,300), link:"/mis-tareas/",
          dedupe_key:"comentarios-"+r.meta.last_row_id });
      }
      return json({ ok:true, item, mistakes_saved:mistakesSaved, notified }, 201);
    }
    // Borrador IA/reglas: propone, Mo revisa y aprueba. No envía nada.
    if (path === "/api/ai/feedback-draft" && method === "POST") {
      const b = await body(), sid = posInt(b.student_id);
      if (!sid || !(await exists("students", sid))) return bad("Elige un alumno válido de D1");
      const stu = await env.DB.prepare("SELECT id,full_name,email FROM students WHERE id=?").bind(sid).first();
      let text = str(b.text, 4000);
      if (!text && posInt(b.submission_id)) {
        const sub = await env.DB.prepare("SELECT answer_text FROM task_submissions WHERE id=?")
          .bind(posInt(b.submission_id)).first();
        text = sub ? String(sub.answer_text||"") : "";
      }
      const { results: mistakes } = await env.DB.prepare(
        "SELECT category,note,example_wrong,example_right FROM student_mistakes WHERE student_id=? AND status='open' ORDER BY id DESC LIMIT 8")
        .bind(sid).all();
      const cached = await feedbackDraftCached(env,stu,stu?stu.full_name:"",mistakes,text);
      if(!cached.ok) return feedbackQuota(cached);
      return json({ ok:true, ...cached.value, cached:cached.cached,
        used:cached.used,limit:cached.limit,remaining:cached.remaining,
        suggested_mistakes:suggestedMistakes(text),
        aviso:"Borrador sin enviar: revísalo y apruébalo tú."+
          (cached.cached?" Respuesta repetida desde caché: no consumió cuota.":"") });
    }
    // Audio de Mo o del alumno: validación previa, transcripción y
    // borrador con cuota diaria por alumno y caché por hash de audio.
    if (path === "/api/ai/audio-feedback" && method === "POST") {
      const b = await body(), sid = posInt(b.student_id);
      if (!sid || !(await exists("students", sid))) return bad("Elige un alumno válido de D1");
      const audio = validateAiAudio(b.audio_base64,b.mime,b.duration_seconds);
      if (audio.error) return bad(audio.error.replace(/^400: /,""));
      if (!env.AI) return json({ ok:false, error:"Workers AI no está enlazado todavía: escribe la nota y usa el borrador por reglas." }, 503);
      const stu = await env.DB.prepare("SELECT id,full_name,email FROM students WHERE id=?").bind(sid).first();
      const { results: mistakes } = await env.DB.prepare(
        "SELECT category,note,example_wrong,example_right FROM student_mistakes WHERE student_id=? AND status='open' ORDER BY id DESC LIMIT 8")
        .bind(sid).all();
      const audioHash = await sha256Hex(audio.bytes);
      const identity = String(stu.email||("student:"+sid)).toLowerCase();
      let cached;
      try{
        cached = await aiCached(env,"feedback",identity,
          [sid,stu.full_name,mistakes,audioHash],async()=>{
            const tr = await transcribeCached(env,audio.bytes);
            if(!tr.transcript) return {transcript:"",__cache:false};
            const out = await aiDraft(env, stu.full_name, mistakes, tr.transcript);
            return {transcript:tr.transcript,...out,
              suggested_mistakes:suggestedMistakes(tr.transcript),
              ...(out.ai?{}:{__cache:false})};
          });
      }catch(e){ return json({ ok:false, error:"No se pudo transcribir: "+String(e&&e.message||e).slice(0,160) }, 502); }
      if(!cached.ok) return feedbackQuota(cached);
      if (!cached.value.transcript) return json({ ok:false, error:"No se entendió el audio: graba de nuevo cerca del micrófono." }, 422);
      return json({ ok:true, ...cached.value, cached:cached.cached,
        used:cached.used,limit:cached.limit,remaining:cached.remaining,
        aviso:"Transcripción y borrador sin enviar: revísalos y apruébalos tú."+
          (cached.cached?" Respuesta repetida desde caché: no consumió cuota.":"") });
    }

    // Revisar la grabación DEL ALUMNO: Mo la escucha, Workers AI la
    // transcribe y propone borrador y errores. Nada se envía sin su OK.
    // Cuota diaria por alumno + caché por hash; audio inválido/>60 s se
    // rechaza antes de Whisper y no consume cuota.
    if (path === "/api/ai/submission-feedback" && method === "POST") {
      const b = await body(), subId = posInt(b.submission_id);
      if (!subId) return bad("Elige la entrega de audio");
      await ensureAudioTaskSchema(env);
      const sub = await env.DB.prepare(
        "SELECT ts.id,ts.student_id,ts.answer_text,ts.type,ts.audio_mime," +
        "ts.audio_size,ts.audio_duration,ts.audio_expires_at,ts.audio_deleted_at," +
        "s.full_name,s.email FROM task_submissions ts " +
        "JOIN students s ON s.id=ts.student_id WHERE ts.id=?")
        .bind(subId).first();
      if (!sub) return notFound("La entrega");
      let transcript = String(sub.answer_text || "").trim();
      const chunks = (await env.DB.prepare(
        "SELECT data_base64 FROM submission_audio_chunks WHERE submission_id=? ORDER BY chunk_index")
        .bind(subId).all()).results || [];
      let audioBytes=null,audioHash="";
      if (chunks.length) {
        if (sub.audio_deleted_at || !sub.audio_size ||
            !sub.audio_duration || sub.audio_duration>AUDIO_MAX_SECONDS ||
            sub.audio_size>AUDIO_MAX_BYTES)
          return bad("Audio guardado vacío, corrupto o mayor de 60 segundos: escúchalo tú y escribe los comentarios");
        const decoded = decodeAudioBase64(chunks.map(c=>c.data_base64).join(""));
        if (!decoded || decoded.bytes.length!==sub.audio_size ||
            decoded.bytes.length<1024 ||
            !audioMagicOk(decoded.bytes,sub.audio_mime||""))
          return bad("Audio guardado no válido o corrupto: escúchalo tú y escribe los comentarios");
        if (!env.AI) return json({ ok:false, error:"Workers AI no está enlazado: escucha la grabación y escribe tus errores a mano." }, 503);
        audioBytes=decoded.bytes;
        audioHash=await sha256Hex(audioBytes);
      }
      if (!audioBytes && !transcript) return bad("La entrega no tiene audio ni texto para revisar");
      const { results: mistakes } = await env.DB.prepare(
        "SELECT category,note,example_wrong,example_right FROM student_mistakes WHERE student_id=? AND status='open' ORDER BY id DESC LIMIT 8")
        .bind(sub.student_id).all();
      const identity=String(sub.email||("student:"+sub.student_id)).toLowerCase();
      let cached;
      try{
        cached=await aiCached(env,"feedback",identity,
          [sub.student_id,sub.full_name,mistakes,audioHash||transcript],async()=>{
            let text=transcript;
            if(audioBytes){
              const tr=await transcribeCached(env,audioBytes);
              text=tr.transcript;
              if(!text) return {transcript:"",__cache:false};
            }
            const out=await aiDraft(env,sub.full_name,mistakes,text);
            return {transcript:text,...out,
              suggested_mistakes:suggestedMistakes(text),
              ...(out.ai?{}:{__cache:false})};
          });
      }catch(e){ return json({ ok:false, error:"No se pudo transcribir: "+String(e&&e.message||e).slice(0,160) }, 502); }
      if(!cached.ok) return feedbackQuota(cached);
      if(!cached.value.transcript)
        return json({ ok:false, error:"No se entendió la grabación: escúchala tú y escribe los comentarios." }, 422);
      return json({ ok:true, student_id:sub.student_id, ...cached.value,
        cached:cached.cached,used:cached.used,limit:cached.limit,
        remaining:cached.remaining,
        aviso:"Escucha la grabación, revisa la transcripción y el borrador, añade tus errores y aprueba tú. Nada se envía solo."+
          (cached.cached?" Respuesta repetida desde caché: no consumió cuota.":"") });
    }
    // Inicio de clase: errores abiertos de la clase anterior por alumno,
    // con pregunta rápida de práctica para corregir hablando.
    if (path === "/api/class-start" && method === "GET") {
      await ensureReviewSchema(env);
      const gid = posInt(url.searchParams.get("group_id"));
      const where = gid ? "AND COALESCE(m.group_id,s.group_id)=?" : "";
      const { results } = await env.DB.prepare(
        "SELECT m.id,m.student_id,m.session_num,m.category,m.note," +
        "m.example_wrong,m.example_right,m.created_at,s.full_name,g.name AS grupo " +
        "FROM student_mistakes m JOIN students s ON s.id=m.student_id " +
        "LEFT JOIN groups g ON g.id=COALESCE(m.group_id,s.group_id) " +
        "WHERE m.status='open' " + where +
        " ORDER BY s.full_name,m.id DESC LIMIT 80")
        .bind(...(gid?[gid]:[])).all();
      const practice = (m) => m.example_right
        ? "Di una frase nueva como esta: «"+m.example_right+"». Ahora cámbiala con tu vida."
        : "Habla 30 segundos cuidando: "+(m.note||m.category)+". Empieza así: «En mi caso…».";
      const byStudent = {};
      for (const m of results || []) {
        (byStudent[m.student_id] ||= { student_id:m.student_id,
          full_name:m.full_name, grupo:m.grupo, mistakes:[] })
          .mistakes.push({ ...m, practice:practice(m) });
      }
      return json({ ok:true, group_id:gid, total:(results||[]).length,
        students:Object.values(byStudent) });
    }
    // Sesión anterior del grupo (solo profesor): alumnos, tareas,
    // entregas con audio, errores abiertos y último comentarios para
    // abrir la clase repasando rápido y corregir hablando.
    const prevMatch = path.match(/^\/api\/groups\/(\d+)\/previous-session$/);
    if (prevMatch && method === "GET") {
      const gid = Number(prevMatch[1]);
      // D38: assistant solo su grupo (antes leía cualquier grupo por id)
      // D41: autorización antes de DDL/lookup: sin oracle ni detalle schema.
      if (!canGroup(accR, gid))
        return json({ok:false,error:"403: ese grupo no está asignado a tu cuenta assistant"},403);
      await ensureReviewSchema(env);
      const group = await env.DB.prepare("SELECT id,name,level FROM groups WHERE id=?").bind(gid).first();
      if (!group) return notFound("El grupo");
      const q = async (sql, ...b) => (await env.DB.prepare(sql).bind(...b).all()).results || [];
      const [stu, tasksG, subs, mistakes, comentarios] = await Promise.all([
        q("SELECT id,full_name,email,level,status FROM students WHERE group_id=? ORDER BY full_name", gid),
        q("SELECT id,title,category,session_num,task_type,due_at,status FROM tasks WHERE group_id=? ORDER BY id DESC LIMIT 30", gid),
        q("SELECT ts.id,ts.student_id,ts.task_id,ts.status,ts.score,ts.type,ts.audio_duration,ts.submitted_at,t.title AS tarea,t.category,t.session_num,EXISTS(SELECT 1 FROM submission_audio_chunks c WHERE c.submission_id=ts.id) AS audio_available FROM task_submissions ts JOIN students s ON s.id=ts.student_id LEFT JOIN tasks t ON t.id=ts.task_id WHERE s.group_id=? " +
          // D41: assistant no ve título/categoría de tareas de otro grupo
          // aunque un alumno suyo entregara allí (fuga anidada de metadatos).
          (accR.role==="assistant" ? "AND (t.id IS NULL OR t.group_id=?) " : "") +
          "ORDER BY ts.id DESC LIMIT 120",
          ...(accR.role==="assistant" ? [gid, gid] : [gid])),
        q("SELECT m.id,m.student_id,m.session_num,m.category,m.note,m.example_wrong,m.example_right,m.created_at FROM student_mistakes m JOIN students s ON s.id=m.student_id WHERE s.group_id=? AND m.status='open' ORDER BY m.id DESC LIMIT 160", gid),
        q("SELECT f.id,f.student_id,f.body,f.channel,f.status,f.created_at FROM student_feedback f JOIN students s ON s.id=f.student_id WHERE s.group_id=? ORDER BY f.id DESC LIMIT 80", gid),
      ]);
      const practice = (m) => m.example_right
        ? "Di una frase nueva como esta: «"+m.example_right+"». Ahora cámbiala con tu vida."
        : "Habla 30 segundos cuidando: "+(m.note||m.category)+". Empieza así: «En mi caso…».";
      const students = stu.map(st => ({
        ...st,
        submissions: subs.filter(x=>x.student_id===st.id).slice(0,8),
        mistakes: mistakes.filter(m=>m.student_id===st.id).map(m=>({...m,practice:practice(m)})),
        last_feedback: comentarios.find(f=>f.student_id===st.id) || null,
      }));
      const byCat = {}, byNote = {};
      mistakes.forEach(m=>{ byCat[m.category||"otro"]=(byCat[m.category||"otro"]||0)+1;
        const k=(m.category||"otro")+"|"+(m.note||m.example_wrong||"");
        (byNote[k] ||= {category:m.category,note:m.note,example_wrong:m.example_wrong,example_right:m.example_right,n:0,practice:practice(m)}).n++; });
      const top = Object.values(byNote).sort((a,b)=>b.n-a.n).slice(0,6);
      return json({ ok:true, group, students, tasks:tasksG,
        summary:{ alumnos:stu.length, tareas:tasksG.length,
          entregas:subs.length, audios:subs.filter(x=>Number(x.audio_available)).length,
          errores_abiertos:mistakes.length, errores_por_categoria:byCat },
        top_mistakes:top });
    }
    // Enviar notificación a alumnos: uno, un grupo o todos (solo profesor).
    if (path === "/api/student-notifications" && method === "POST") {
      await ensureStudentNotifSchema(env);
      const b = await body();
      const audience = oneOf(str(b.audience_type, 20), ["student", "group", "all"], null);
      const title = str(b.title, 160), text = str(b.body, 1000);
      const link = str(b.link, 500);
      if (!audience) return bad("Elige a quién va: alumno, grupo o todos");
      if (!title) return bad("Falta el título de la notificación");
      if (link && !(/^\/(?!\/)/.test(link) || /^https:\/\//.test(link)))
        return bad("El enlace debe ser una página del sitio (/…) o https://…");
      const student_id = audience === "student" ? posInt(b.student_id) : null;
      const group_id = audience === "group" ? posInt(b.group_id) : null;
      if (audience === "student" && (!student_id || !(await exists("students", student_id))))
        return bad("El alumno no existe en D1");
      if (audience === "group" && (!group_id || !(await exists("groups", group_id))))
        return bad("El grupo no existe en D1");
      const recent = await env.DB.prepare(
        "SELECT COUNT(*) AS n FROM student_notifications " +
        "WHERE created_at > datetime('now','-1 minute')").first();
      if (recent && recent.n >= 20)
        return json({ ok: false, error: "429: demasiadas notificaciones seguidas, espera un minuto" }, 429);
      const created = await notifyStudents(env, { audience_type: audience,
        student_id, group_id, type: str(b.type, 40) || "aviso",
        title, body: text, link: link || null });
      if (!created) return json({ ok: false, error: "No se pudo guardar la notificación en D1" }, 500);
      const where = audience === "all"
        ? "status='active' AND group_id IN (SELECT id FROM groups WHERE upper(level) IN ('B1.1','B1'))"
        : audience === "group" ? "status='active' AND group_id=?" : "id=?";
      const cnt = await env.DB.prepare(
        "SELECT COUNT(*) AS n FROM students WHERE " + where)
        .bind(...(audience === "all" ? [] : [audience === "group" ? group_id : student_id])).first();
      return json({ ok: true, audience_type: audience,
        recipients: cnt ? cnt.n : 0 }, 201);
    }
    // Resumen ligero del panel: UNA llamada, datos reales D1 (2026-12-28).
    if (path === "/api/teacher-summary" && method === "GET") {
      await ensureActivitySchema(env).catch(()=>{}); await ensureFeatureSchema(env).catch(()=>{});
      const gidFilter = accR.role==="assistant"
        ? " AND s.group_id IN ("+((accR.allowedGroups||[]).map(Number).filter(Boolean).join(",")||"0")+")" : "";
      /* D59: un fallo D1 nunca se pinta como cero real */
      const qOrNull=async(sql)=>{try{return (await env.DB.prepare(sql).all()).results||[]}catch(e){console.error("teacher-summary query failed:",String(e&&e.message||e).slice(0,200));return null}};
      const [counts,levels,days,attention,pending,subs,queueRows,groupRows,nextRows]=await Promise.all([
        qOrNull("SELECT status,COUNT(*) AS n FROM students s WHERE 1=1"+gidFilter+" GROUP BY status"),
        qOrNull("SELECT COALESCE(s.level,'Sin nivel') AS level,COUNT(*) AS n,"+
          "SUM(CASE WHEN s.status='active' THEN 1 ELSE 0 END) AS activos "+
          "FROM students s WHERE 1=1"+gidFilter+" GROUP BY s.level ORDER BY s.level"),
        /* D61: 7-day activity in 3 independent queries; one bad table
           (e.g. legacy session_activity shape) no longer kills all. */
        (async()=>{const base="SELECT date(d,'+2 hours') AS day,COUNT(*) AS n FROM (SELECT date('now','-6 days') AS d UNION ALL SELECT date('now','-5 days') UNION ALL SELECT date('now','-4 days') UNION ALL SELECT date('now','-3 days') UNION ALL SELECT date('now','-2 days') UNION ALL SELECT date('now','-1 days') UNION ALL SELECT date('now')) LEFT JOIN ";
          const [act,ent,nue]=await Promise.all([
            qOrNull(base+"session_activity a JOIN students s ON s.id=a.student_id AND date(a.created_at,'+2 hours')=date(d,'+2 hours')"+gidFilter+" GROUP BY day"),
            qOrNull(base+"task_submissions ts JOIN students s ON s.id=ts.student_id AND date(ts.submitted_at,'+2 hours')=date(d,'+2 hours')"+gidFilter+" GROUP BY day"),
            qOrNull(base+"students s ON date(s.registered_at,'+2 hours')=date(d,'+2 hours')"+gidFilter+" GROUP BY day")]);
          if(act===null&&ent===null&&nue===null)return null;
          const pick=(rows,day)=>{const r=(rows||[]).find(x=>x.day===day);return r?Number(r.n)||0:0};
          const ref=act||ent||nue;
          return ref.map(r=>({day:r.day,actividad:act===null?null:pick(act,r.day),
            entregas:ent===null?null:pick(ent,r.day),nuevos:nue===null?null:pick(nue,r.day)}))})(),
        qOrNull("SELECT s.id,s.full_name,s.level,g.name AS grupo,"+
          "(SELECT COUNT(*) FROM student_mistakes m WHERE m.student_id=s.id AND (m.status IS NULL OR m.status='open')) AS errores,"+
          "(SELECT COUNT(*) FROM task_submissions ts WHERE ts.student_id=s.id AND ts.reviewed_at IS NULL AND COALESCE(ts.status,'')<>'reviewed' AND COALESCE(TRIM(ts.feedback),'')='') AS sin_corregir "+
          "FROM students s LEFT JOIN groups g ON g.id=s.group_id "+
          "WHERE s.status='active'"+gidFilter+" ORDER BY errores DESC,sin_corregir DESC LIMIT 8"),
        qOrNull("SELECT s.id,s.full_name,s.email,s.level,s.registered_at FROM students s "+
          "WHERE s.status='pending'"+gidFilter+" ORDER BY s.id DESC LIMIT 8"),
        qOrNull("SELECT ts.id,s.full_name,ts.score,ts.submitted_at,ts.reviewed_at,ts.status,ts.feedback "+
          "FROM task_submissions ts JOIN students s ON s.id=ts.student_id WHERE 1=1"+gidFilter+
          " ORDER BY ts.submitted_at DESC LIMIT 8"),
        qOrNull("SELECT ts.id,ts.student_id,s.full_name,COALESCE(ts.task_title,t.title) AS task_title,ts.submitted_at,"+
          "(SELECT COUNT(*) FROM task_submissions qts JOIN students qs ON qs.id=qts.student_id WHERE qts.reviewed_at IS NULL AND COALESCE(qts.status,'')<>'reviewed' AND COALESCE(TRIM(qts.feedback),'')=''"+gidFilter.replaceAll("s.group_id","qs.group_id")+") AS total "+
          "FROM task_submissions ts JOIN students s ON s.id=ts.student_id LEFT JOIN tasks t ON t.id=ts.task_id "+
          "WHERE ts.reviewed_at IS NULL AND COALESCE(ts.status,'')<>'reviewed' AND COALESCE(TRIM(ts.feedback),'')=''"+gidFilter+
          " ORDER BY ts.submitted_at IS NULL,ts.submitted_at ASC,ts.id ASC LIMIT 1"),
        qOrNull("SELECT COUNT(*) AS n FROM groups g WHERE 1=1"+
          (accR.role==="assistant"?" AND g.id IN ("+((accR.allowedGroups||[]).map(Number).filter(Boolean).join(",")||"0")+")":"")),
        qOrNull("SELECT cs.id,cs.topic,cs.starts_at,g.name AS grupo FROM class_sessions cs "+
          "LEFT JOIN groups g ON g.id=cs.group_id WHERE cs.status IN ('scheduled','live')"+
          (accR.role==="assistant"?" AND cs.group_id IN ("+((accR.allowedGroups||[]).map(Number).filter(Boolean).join(",")||"0")+")":"")+
          " AND cs.starts_at>=datetime('now','-2 hours') ORDER BY cs.starts_at ASC LIMIT 1"),
      ]);
      const byStatus={};(counts||[]).forEach(r=>byStatus[r.status]=r.n);
      const errors=[["counts",counts],["levels",levels],["days",days],["attention",attention],["pending",pending],["subs",subs],["review_queue",queueRows],["groups",groupRows],["next_session",nextRows]].filter(x=>x[1]===null).map(x=>x[0]);
      const oldest=queueRows&&queueRows[0]?queueRows[0]:null;
      return json({ok:true,fuente:"D1",errors,counts:counts===null?null:{active:0,pending:0,...byStatus},levels,days,
        groups:groupRows===null?null:(groupRows[0]?Number(groupRows[0].n)||0:0),
        next_session:nextRows===null?null:(nextRows[0]||null),
        attention:attention===null?null:attention.filter(a=>a.errores||a.sin_corregir),pending,subs,
        review_queue:queueRows===null?null:{total:oldest?Number(oldest.total)||0:0,
          oldest:oldest?{id:oldest.id,student_id:oldest.student_id,full_name:oldest.full_name,
            task_title:oldest.task_title||null,submitted_at:oldest.submitted_at}:null}});
    }
    // Notificaciones del profesor: solicitudes y evaluaciones nuevas.
    if (path === "/api/notifications" && method === "GET") {
      await ensureFeatureSchema(env);
      const asst = accR.role === "assistant";
      const { results } = asst && !accR.allowedGroups.length ? { results: [] }
        : await env.DB.prepare(
        "SELECT n.id,n.type,n.title,n.body,n.student_id,n.link,n.submission_id,n.read_at,n.created_at FROM notifications n " +
        (asst ? "JOIN students s ON s.id=n.student_id WHERE s.group_id IN (" +
          accR.allowedGroups.map(() => "?").join(",") + ") " : "") +
        "ORDER BY n.id DESC LIMIT 50")
        .bind(...(asst ? accR.allowedGroups : [])).all();
      const pend = accR.role === "assistant" ? { n: 0 } : await env.DB.prepare(
        "SELECT COUNT(*) AS n FROM students WHERE status='pending'").first();
      const unreadRow = asst && !accR.allowedGroups.length ? { n: 0 }
        : await env.DB.prepare("SELECT COUNT(*) AS n FROM notifications n " +
          (asst ? "JOIN students s ON s.id=n.student_id WHERE s.group_id IN (" +
            accR.allowedGroups.map(() => "?").join(",") + ") AND n.read_at IS NULL"
            : "WHERE n.read_at IS NULL"))
          .bind(...(asst ? accR.allowedGroups : [])).first();
      const unread = unreadRow ? Number(unreadRow.n) || 0 : 0;
      return json({ ok: true, items: results, unread, pending_students: pend ? pend.n : 0 });
    }
    if (path === "/api/notifications/read-all" && method === "POST") {
      if (accR.role === "assistant") { // D36 only own groups' students
        if (accR.allowedGroups.length) await env.DB.prepare(
          "UPDATE notifications SET read_at=CURRENT_TIMESTAMP WHERE read_at IS NULL AND student_id IN (SELECT id FROM students WHERE group_id IN (" +
          accR.allowedGroups.map(() => "?").join(",") + "))").bind(...accR.allowedGroups).run();
      } else await env.DB.prepare(
        "UPDATE notifications SET read_at=CURRENT_TIMESTAMP WHERE read_at IS NULL").run();
      return json({ ok: true });
    }
    const notifMatch = path.match(/^\/api\/notifications\/(\d+)\/read$/);
    if (notifMatch && method === "PATCH") {
      if (accR.role === "assistant") {
        const n = await env.DB.prepare("SELECT s.group_id FROM notifications n JOIN students s ON s.id=n.student_id WHERE n.id=?").bind(Number(notifMatch[1])).first();
        if (!n || !canGroup(accR, n.group_id)) return json({ok:false,error:"403: esa notificación no es de tus grupos"},403);
      }
      await env.DB.prepare(
        "UPDATE notifications SET read_at=CURRENT_TIMESTAMP WHERE id=?")
        .bind(Number(notifMatch[1])).run();
      return json({ ok: true });
    }

    // Actividad en vivo de las sesiones: filtro por grupo y sesión.
    if (path === "/api/activity" && method === "GET") {
      await ensureActivitySchema(env);
      const gid = posInt(url.searchParams.get("group"));
      const snum = posInt(url.searchParams.get("session"));
      const where = [], binds = [];
      if (accR.role === "assistant") {
        if (!accR.allowedGroups.length)
          return json({ ok: true, items: [], hoy: null });
        where.push("a.group_id IN (" + accR.allowedGroups.map(() => "?").join(",") + ")");
        binds.push(...accR.allowedGroups);
      }
      if (gid) { where.push("a.group_id=?"); binds.push(gid); }
      if (snum && snum <= 8) { where.push("a.session_num=?"); binds.push(snum); }
      const q = "SELECT a.id,a.author_name,a.session_num,a.section,a.activity_type," +
        "a.correct,a.score,a.detail,a.created_at,g.name AS grupo " +
        "FROM session_activity a LEFT JOIN groups g ON g.id=a.group_id " +
        (where.length ? "WHERE " + where.join(" AND ") + " " : "") +
        "ORDER BY a.id DESC LIMIT 60";
      const { results } = await env.DB.prepare(q).bind(...binds).all();
      const hoyWhere = where.map(w => w.replace(/^a\./, ""));
      const hoy = await env.DB.prepare(
        "SELECT COUNT(*) AS eventos, COUNT(DISTINCT author_email) AS alumnos," +
        "SUM(CASE WHEN activity_type='answer' AND correct=1 THEN 1 ELSE 0 END) AS aciertos," +
        "SUM(CASE WHEN activity_type='answer' THEN 1 ELSE 0 END) AS respuestas " +
        "FROM session_activity WHERE date(created_at,'+2 hours')=date('now','+2 hours')" +
        (hoyWhere.length ? " AND " + hoyWhere.join(" AND ") : "")).bind(...binds).first();
      return json({ ok: true, items: results, hoy });
    }
    // Grupos
    if (path === "/api/groups" && method === "GET") {
      const { results } = await env.DB.prepare(
        "SELECT g.id,g.name,g.level,g.created_at,COUNT(s.id) AS alumnos " +
        "FROM groups g LEFT JOIN students s ON s.group_id=g.id " +
        "GROUP BY g.id ORDER BY g.name").all();
      return json({ ok: true, items: accR.role==="assistant"?(results||[]).filter(r=>canGroup(accR,r.id)):results });
    }
    if (path === "/api/groups" && method === "POST") {
      const b = await body(), name = str(b.name || b.nombre, 80), level = normLevel(b.level || b.nivel);
      if (!name) return bad("Falta el nombre del grupo");
      if (!LEVELS.includes(level)) return bad("Nivel no válido (A1.1–B2.3, sin C1/C2)");
      // D59: no crear otro grupo casi igual (B1.1 vs Grupo B1.1); el
      // existente se nombra y no se borra ni se fusiona nada en silencio.
      const normG=v=>String(v||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/^grupo\s+/,"").replace(/\s+/g," ").trim();
      const { results: existing } = await env.DB.prepare(
        "SELECT id,name,level FROM groups WHERE upper(level)=?").bind(level).all();
      const dup=(existing||[]).find(g=>normG(g.name)===normG(name));
      if (dup) return json({ ok:false, error:"Ya existe el grupo «"+dup.name+"» ("+dup.level+"). Usa ese grupo; no se creó otro." },409);
      const r = await env.DB.prepare("INSERT INTO groups(name,level) VALUES(?,?)").bind(name, level).run();
      const item = await env.DB.prepare("SELECT id,name,level,created_at FROM groups WHERE id=?")
        .bind(r.meta.last_row_id).first();
      return json({ ok: true, item }, 201);
    }
    // Control de contenido por grupo (Calendario BI/UX): D1 es la verdad.
    if (path === "/api/group-content" && (method === "GET" || method === "POST" || method === "PATCH")) {
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS group_content (" +
        "group_id INTEGER NOT NULL, session_num INTEGER NOT NULL, " +
        "assigned INTEGER NOT NULL DEFAULT 0, visible INTEGER NOT NULL DEFAULT 0, " +
        "locked INTEGER NOT NULL DEFAULT 1, updated_at TEXT DEFAULT CURRENT_TIMESTAMP, " +
        "PRIMARY KEY(group_id, session_num))").run();
      if (method === "GET") {
        const gid = posInt(url.searchParams.get("group_id"));
        if (!gid) return bad("Falta group_id");
        if (!canGroup(accR, gid))
          return json({ ok: false, error: "403: ese grupo no está asignado a tu cuenta assistant" }, 403);
        const group = await env.DB.prepare("SELECT id,name,level FROM groups WHERE id=?").bind(gid).first();
        if (!group) return notFound("El grupo");
        const { results } = await env.DB.prepare(
          "SELECT session_num,assigned,visible,locked,updated_at FROM group_content " +
          "WHERE group_id=? ORDER BY session_num").bind(gid).all();
        return json({ ok: true, group, items: results || [] });
      }
      const b = await body();
      const gid = posInt(b.group_id);
      if (!canGroup(accR,gid)) return json({ok:false,error:"403: ese grupo no está asignado a tu cuenta assistant"},403);
      if (!gid) return bad("Falta group_id");
      const group = await env.DB.prepare("SELECT id,name,level FROM groups WHERE id=?").bind(gid).first();
      if (!group) return notFound("El grupo");
      const items = Array.isArray(b.items) ? b.items : [b];
      if (!items.length || items.length > 8) return bad("Envía entre 1 y 8 sesiones");
      const stmts = [];
      for (const it of items) {
        const n = posInt(it.session_num);
        if (!n || n > 8) return bad("Sesión no válida (1–8)");
        stmts.push(env.DB.prepare(
          "INSERT INTO group_content(group_id,session_num,assigned,visible,locked,updated_at) " +
          "VALUES(?,?,?,?,?,CURRENT_TIMESTAMP) ON CONFLICT(group_id,session_num) DO UPDATE SET " +
          "assigned=excluded.assigned,visible=excluded.visible,locked=excluded.locked," +
          "updated_at=CURRENT_TIMESTAMP")
          .bind(gid, n, it.assigned ? 1 : 0, it.visible ? 1 : 0, it.locked ? 1 : 0));
      }
      await env.DB.batch(stmts);
      const { results } = await env.DB.prepare(
        "SELECT session_num,assigned,visible,locked,updated_at FROM group_content " +
        "WHERE group_id=? ORDER BY session_num").bind(gid).all();
      return json({ ok: true, group, items: results || [] });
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
        "assessment_score","assessment_total","assessment_detail","request_source","requested_at","access_message",
        "suggested_level","payment_total","payment_currency","payment_plan",
        "payment_first_status","payment_second_status","payment_notes"]
        .filter(c=>stuCols.includes(c)).map(c=>",s."+c).join("");
      const { results } = await env.DB.prepare(
        "SELECT s.id,s.full_name,s.email,s.level,s.group_id,s.title,s.status,s.registered_at,g.name AS grupo" +
        extraCols+" " +
        "FROM students s LEFT JOIN groups g ON g.id=s.group_id WHERE " + where.join(" AND ") +
        " ORDER BY s.id DESC LIMIT 200").bind(...binds).all();
      return json({ ok: true, items: accR.role==="assistant"
        ? stripPayments((results||[]).filter(r=>canGroup(accR,r.group_id))) : results });
    }
    if (path === "/api/students" && method === "POST") {
      const b = await body();
      const full_name = str(b.full_name || b.name || b.nombre, 120);
      const email = normEmail(str(b.email || b.correo, 160));
      let level = normLevel(b.level || b.nivel || "B1.1");
      const status = oneOf(str(b.status, 20), ["pending","active","suspended","finished"], "pending");
      if (!full_name) return bad("Falta el nombre del estudiante");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return bad("Correo no válido");
      if (!LEVELS.includes(level)) return bad("Nivel no válido (A1.1–B2.3, sin C1/C2)");
      if (!status) return bad("Estado no válido");
      if (status==="live") return json({ok:false,error:"409: una clase en vivo solo empieza con Iniciar sesión"},409);
      const g = await resolveGroup(b); if (g.error) return bad(g.error);
      if (g.level) level = g.level;
      if (status === "active" && !g.id)
        return bad("Alumno activo necesita grupo: elige el grupo B1.1");
      const dup = await studentByEmail(env, email);
      if (dup) return json({ ok: false, error: "409: ya existe un alumno con este correo (" +
        dup.status + "); edítalo en su tarjeta" }, 409);
      const pay = paymentFields(b, null); if (pay.error) return bad(pay.error);
      const phone = str(b.phone || b.whatsapp, 20).replace(/[^0-9+]/g, "") || null;
      const age = b.age === undefined || b.age === "" || b.age === null ? null : Number(b.age);
      if (age !== null && (!Number.isInteger(age) || age < 10 || age > 99))
        return bad("Edad no válida (10–99)");
      const r = await env.DB.prepare(
        "INSERT INTO students(full_name,email,level,group_id,title,status,phone,age,program," +
        "request_source,requested_at,payment_total,payment_currency,payment_plan," +
        "payment_first_status,payment_second_status,payment_notes) " +
        "VALUES(?,?,?,?,?,?,?,?,?,'manual',CURRENT_TIMESTAMP,?,?,?,?,?,?)")
        .bind(full_name, email, level, g.id, str(b.title || b.titulo, 80) || null, status,
          phone, age, str(b.program, 40) || null, pay.payment_total, pay.payment_currency,
          pay.payment_plan, pay.payment_first_status, pay.payment_second_status,
          pay.payment_notes).run();
      const item = await env.DB.prepare(
        "SELECT s.id,s.full_name,s.email,s.level,s.group_id,s.title,s.status,g.name AS grupo " +
        "FROM students s LEFT JOIN groups g ON g.id=s.group_id WHERE s.id=?").bind(r.meta.last_row_id).first();
      await notifyTeacher(env, "alumno_manual", "Alumno añadido por Mo",
        full_name + " · " + level + (g.name ? " · " + g.name : ""), r.meta.last_row_id);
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
        email: email === undefined ? normEmail(cur.email) : normEmail(str(email, 160)),
        level: level === undefined ? normLevel(cur.level) : normLevel(level),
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
        if (g.level) next.level = g.level;
      } else if (next.group_id) {
        const g = await env.DB.prepare("SELECT level FROM groups WHERE id=?")
          .bind(next.group_id).first();
        if (g) next.level = normLevel(g.level);
      }
      if (next.status === "active" && !next.group_id)
        return bad("Alumno activo necesita grupo: elige el grupo B1.1");
      const dup = await studentByEmail(env, next.email);
      if (dup && dup.id !== id)
        return json({ ok: false, error: "409: ya existe un alumno con este correo; edítalo en su tarjeta" }, 409);
      const pay = paymentFields(b, cur); if (pay.error) return bad(pay.error);
      await env.DB.prepare(
        "UPDATE students SET full_name=?,email=?,level=?,group_id=?,title=?,status=?," +
        "payment_total=?,payment_currency=?,payment_plan=?,payment_first_status=?," +
        "payment_second_status=?,payment_notes=?,updated_at=CURRENT_TIMESTAMP WHERE id=?")
        .bind(next.full_name, next.email, next.level, next.group_id, next.title, next.status,
          pay.payment_total, pay.payment_currency, pay.payment_plan,
          pay.payment_first_status, pay.payment_second_status, pay.payment_notes, id).run();
      const item = await env.DB.prepare(
        "SELECT s.id,s.full_name,s.email,s.level,s.group_id,s.title,s.status,g.name AS grupo " +
        "FROM students s LEFT JOIN groups g ON g.id=s.group_id WHERE s.id=?").bind(id).first();
      if (cur.status !== "active" && next.status === "active")
        await notifyTeacher(env, "acceso_aprobado", "Acceso activado",
          next.full_name + " · " + next.level + (item.grupo ? " · " + item.grupo : ""), id);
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
      return json({ ok: true, items: accR.role==="assistant"
        ? (results||[]).filter(r=>canGroup(accR,r.group_id)) : results });
    }
    const naiveOk=(v)=>{const m=String(v||"").match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/);if(!m)return false;const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5],+(m[6]||0)));return d.getUTCFullYear()===+m[1]&&d.getUTCMonth()===+m[2]-1&&d.getUTCDate()===+m[3]&&+m[4]<=23&&+m[5]<=59;}; // D36 Cairo wall format only
    if (path === "/api/sessions" && method === "POST") {
      const b = await body();
      const topic = str(b.topic || b.title || b.tema, 200);
      const starts_at = str(b.starts_at || b.date || b.fecha, 40);
      const status = oneOf(str(b.status, 20), ["scheduled","live","done","cancelled","postponed"], "scheduled");
      if (!topic) return bad("Falta el tema de la clase");
      if (!naiveOk(starts_at)) return bad("Fecha y hora no válidas (formato El Cairo AAAA-MM-DDTHH:mm)");
      if (!status) return bad("Estado no válido");
      if (status==="live") return json({ok:false,error:"409: una clase en vivo solo empieza con Iniciar sesión"},409);
      const g = await resolveGroup(b); if (g.error) return bad(g.error);
      if (!g.id) return bad("Elige el grupo de la clase");
      if (b.zoom_url && !/^https:\/\/([a-z0-9-]+\.)?zoom\.us\//i.test(str(b.zoom_url,500))) return bad("El enlace Zoom debe ser https://…zoom.us/…");
      const ends_at = str(b.ends_at, 40) || null;
      if (ends_at && (!naiveOk(ends_at) || ends_at <= starts_at))
        return bad("La hora de fin debe ser después del inicio");
      if (g.id && ["scheduled","live","postponed"].includes(status)) {
        const clash = await env.DB.prepare(
          "SELECT id,topic,starts_at FROM class_sessions WHERE group_id=? AND status IN ('scheduled','live','postponed') " +
          "AND datetime(replace(starts_at,'T',' ')) < COALESCE(datetime(replace(?,'T',' ')), datetime(replace(?,'T',' '), '+120 minutes')) AND COALESCE(datetime(replace(ends_at,'T',' ')), datetime(replace(starts_at,'T',' '), '+120 minutes')) > datetime(replace(?,'T',' ')) LIMIT 1")
          .bind(g.id, ends_at, starts_at, starts_at).first();
        if (clash) return json({ ok:false, error:"409: ese grupo ya tiene una clase en ese horario: " + clash.topic }, 409);
      }
      const r = await env.DB.prepare(
        "INSERT INTO class_sessions(group_id,starts_at,ends_at,topic,zoom_url,status) VALUES(?,?,?,?,?,?)")
        .bind(g.id, starts_at, ends_at, topic, str(b.zoom_url, 500) || null, status).run();
      if (g.id && status === "scheduled")
        await notifyStudents(env, { audience_type: "group", group_id: g.id,
          type: "clase_programada", title: "Clase programada: " + topic,
          body: "Tu clase es el " + starts_at.slice(0, 16).replace("T", " ") +
            " (hora de El Cairo). Prepárate para hablar.",
          link: "/calendario/", dedupe_key: "session-" + r.meta.last_row_id + "-scheduled" });
      const item = await env.DB.prepare(
        "SELECT cs.id,cs.group_id,cs.starts_at,cs.ends_at,cs.topic,cs.zoom_url,cs.status,g.name AS grupo " +
        "FROM class_sessions cs LEFT JOIN groups g ON g.id=cs.group_id WHERE cs.id=?").bind(r.meta.last_row_id).first();
      return json({ ok: true, item }, 201);
    }

    const sesPatch = path.match(/^\/api\/sessions\/(\d+)$/);
    if (sesPatch && method === "PATCH") {
      // Aplazar / cancelar / reprogramar: avisa al grupo en la campana.
      const id = Number(sesPatch[1]), b = await body();
      const ses = await env.DB.prepare("SELECT * FROM class_sessions WHERE id=?").bind(id).first();
      if (!ses) return notFound("La sesión");
      const status = b.status === undefined ? ses.status
        : oneOf(str(b.status, 20), ["scheduled", "live", "done", "cancelled", "postponed"], null);
      if (!status) return bad("Estado no válido");
      // D40 transition contract: done terminal; cancelled reactivates only
      // to scheduled; no arbitrary status jumps.
      const TRANSITIONS={scheduled:["scheduled","postponed","cancelled","done"],live:["live","done","postponed","cancelled"],postponed:["postponed","scheduled","cancelled"],cancelled:["cancelled","scheduled"],done:["done"]};
      if(!(TRANSITIONS[ses.status]||[]).includes(status))
        return json({ok:false,error:"409: no se puede pasar de "+ses.status+" a "+status},409);
      const zoom_url = b.zoom_url === undefined ? ses.zoom_url : (str(b.zoom_url,500)||null);
      if (zoom_url && !/^https:\/\/([a-z0-9-]+\.)?zoom\.us\//i.test(zoom_url)) return bad("El enlace Zoom debe ser https://…zoom.us/…");
      const starts_at = b.starts_at === undefined ? ses.starts_at : str(b.starts_at, 40);
      if (b.starts_at!==undefined && !naiveOk(starts_at)) return bad("Fecha y hora no válidas (formato El Cairo AAAA-MM-DDTHH:mm)");
      const ends_at = b.ends_at === undefined ? ses.ends_at : (str(b.ends_at, 40) || null);
      if (b.ends_at!==undefined && ends_at && (!naiveOk(ends_at) || ends_at <= starts_at)) return bad("La hora de fin debe ser después del inicio");
      const topic = b.topic === undefined && b.title === undefined && b.tema === undefined
        ? ses.topic : str(b.topic || b.title || b.tema, 200);
      if (!topic) return bad("Falta el tema de la clase");
      let group_id = ses.group_id;
      if (b.group_id !== undefined || b.group !== undefined || b.grupo !== undefined) {
        const g = await resolveGroup(b); if (g.error) return bad(g.error);
        group_id = g.id;
      }
      if (group_id && ["scheduled","live","postponed"].includes(status)) {
        const clash = await env.DB.prepare(
          "SELECT id,topic FROM class_sessions WHERE group_id=? AND id<>? AND status IN ('scheduled','live','postponed') " +
          "AND datetime(replace(starts_at,'T',' ')) < COALESCE(datetime(replace(?,'T',' ')), datetime(replace(?,'T',' '), '+120 minutes')) AND COALESCE(datetime(replace(ends_at,'T',' ')), datetime(replace(starts_at,'T',' '), '+120 minutes')) > datetime(replace(?,'T',' ')) LIMIT 1")
          .bind(group_id, id, ends_at, starts_at, starts_at).first();
        if (clash) return json({ ok:false, error:"409: ese grupo ya tiene una clase en ese horario: " + clash.topic }, 409);
      }
      await env.DB.prepare(
        "UPDATE class_sessions SET status=?,starts_at=?,ends_at=?,topic=?,group_id=?,zoom_url=? WHERE id=?")
        .bind(status, starts_at, ends_at, topic, group_id, zoom_url, id).run();
      const changed = status !== ses.status || starts_at !== ses.starts_at
        || topic !== ses.topic || group_id !== ses.group_id;
      if (changed) {
        const titles = { postponed: "Clase aplazada: ", cancelled: "Clase cancelada: ",
          scheduled: "Clase reprogramada: ", done: "Clase hecha: ", live: "Clase en vivo: " };
        const audiences = [...new Set([ses.group_id, group_id].filter(Boolean))];
        for (const gid of audiences) {
          await notifyStudents(env, { audience_type: "group", group_id: gid,
            type: "clase_" + status,
            title: (titles[status] || "Cambio de clase: ") + topic,
            body: status === "cancelled" ? "Esta clase no se hace. Mo te avisa la nueva fecha."
              : "Fecha: " + starts_at.slice(0, 16).replace("T", " ") + " (hora de El Cairo).",
            link: "/calendario/",
            dedupe_key: "session-" + id + "-" + gid + "-" + status + "-" + starts_at + "-" + topic });
        }
      }
      const item = await env.DB.prepare(
        "SELECT cs.id,cs.group_id,cs.starts_at,cs.ends_at,cs.topic,cs.zoom_url,cs.status,g.name AS grupo " +
        "FROM class_sessions cs LEFT JOIN groups g ON g.id=cs.group_id WHERE cs.id=?").bind(id).first();
      return json({ ok: true, item });
    }
    const startMatch = path.match(/^\/api\/sessions\/(\d+)\/start$/);
    if (startMatch && method === "PATCH") {
      const id = Number(startMatch[1]), b = await body();
      const part = Number(b.part || b.parte || 1) === 2 ? 2 : 1;
      const ses = await env.DB.prepare("SELECT * FROM class_sessions WHERE id=?").bind(id).first();
      if (!ses) return notFound("La sesión");
      if (!["scheduled","live","postponed"].includes(ses.status)) return json({ ok: false, error: "409: la sesión está " + ses.status + " y no puede empezar" }, 409);
      const alreadyLive = ses.status === "live"; // D46 duplicate start = enter, no re-notify
      let zoom = "";
      try {
        const row = await env.DB.prepare("SELECT value FROM settings WHERE key=?")
          .bind("zoom_url" + part).first();
        zoom = row && row.value ? row.value : "";
      } catch (e) { if (!/no such table/i.test(String(e && e.message || e))) throw e; }
      zoom = zoom || ses.zoom_url || "";
      if (!/^https:\/\/([a-z0-9-]+\.)?zoom\.us\//i.test(zoom)) return json({ ok: false, error: "409: no hay enlace Zoom válido guardado (Acceso y Zoom)" }, 409);
      let startedNow=false;
      if (!alreadyLive) { const upd=await env.DB.prepare("UPDATE class_sessions SET status='live',zoom_url=? WHERE id=? AND status IN ('scheduled','postponed')").bind(zoom, id).run(); startedNow=!!(upd&&upd.meta&&upd.meta.changes); }
      else await env.DB.prepare("UPDATE class_sessions SET zoom_url=? WHERE id=? AND status='live'").bind(zoom, id).run();
      if (startedNow && ses.group_id)
        await notifyStudents(env, { audience_type: "group", group_id: ses.group_id,
          type: "clase_en_vivo", title: "La clase empieza ahora: " + (ses.topic || ""),
          body: "Entra a Zoom con Mo y prepárate para hablar.",
          link: "/calendario/", dedupe_key: "session-" + id + "-live" });
      const item = await env.DB.prepare(
        "SELECT cs.id,cs.group_id,cs.starts_at,cs.topic,cs.zoom_url,cs.status,g.name AS grupo " +
        "FROM class_sessions cs LEFT JOIN groups g ON g.id=cs.group_id WHERE cs.id=?").bind(id).first();
      return json({ ok: true, item, zoom_url: zoom, part, already_live: alreadyLive||!startedNow });
    }
    // Tareas: publicar / ver entregas
    if (path === "/api/tasks" && method === "GET") {
      const binds = [], where = ["1=1"];
      for (const [param, col] of [["group", "g.name"], ["status", "t.status"]]) {
        const v = url.searchParams.get(param);
        if (v) { where.push(col + "=?"); binds.push(v); }
      }
      const { results } = await env.DB.prepare(
        "SELECT t.id,t.group_id,t.session_id,t.title,t.description,t.due_at,t.status,t.published_at,t.category,t.session_num,t.task_type,g.name AS grupo " +
        "FROM tasks t LEFT JOIN groups g ON g.id=t.group_id WHERE " + where.join(" AND ") +
        " ORDER BY t.id DESC LIMIT 200").bind(...binds).all();
      return json({ ok: true, items: accR.role==="assistant"
        ? (results||[]).filter(r=>canGroup(accR,r.group_id)) : results });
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
      if (status === "published" && !g.id)
        return bad("Tarea publicada necesita grupo: sin grupo ningún alumno la ve");
      const dueAt = str(b.due_at || b.due, 40) || null;
      if (dueAt && !/^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2})?$/.test(dueAt))
        return bad("Fecha de entrega no válida (AAAA-MM-DD)");
      const category = oneOf(str(b.category,30).toLowerCase(),
        ["grammar","vocab","escucha","lectura","conversación","escritura","otro"], null);
      if (b.category && !category) return bad("Categoría de tarea no válida");
      const taskType = oneOf(str(b.task_type,40).toLowerCase(),
        ["audio","oral","escrita","grammar","vocab","escucha","lectura","conversación","otro"], null);
      if (b.task_type && !taskType) return bad("Tipo de entrega no válido (audio/escrita)");
      const r = await env.DB.prepare(
        "INSERT INTO tasks(group_id,session_id,title,description,due_at,status,published_at,category,session_num,task_type) " +
        "VALUES(?,?,?,?,?,?,CASE WHEN ?='published' THEN CURRENT_TIMESTAMP END,?,?,?)")
        .bind(g.id, session_id, title, str(b.description || b.instructions || b.descripcion, 2000) || null,
          str(b.due_at || b.due, 40) || null, status, status,
          category, posInt(b.session_num), taskType).run();
      const item = await env.DB.prepare(
        "SELECT t.id,t.group_id,t.session_id,t.title,t.description,t.due_at,t.status,t.published_at,t.category,t.session_num,t.task_type,g.name AS grupo " +
        "FROM tasks t LEFT JOIN groups g ON g.id=t.group_id WHERE t.id=?").bind(r.meta.last_row_id).first();
      if (g.id && status === "published")
        await notifyStudents(env, { audience_type: "group", group_id: g.id,
          type: "tarea_nueva", title: "Tarea nueva: " + title,
          body: (str(b.description || b.instructions || b.descripcion, 300) || "Ábrela en Mis tareas.") +
            (str(b.due_at || b.due, 40) ? " · Entrega: " + str(b.due_at || b.due, 40).slice(0, 10) : ""),
          link: "/mis-tareas/", dedupe_key: "task-" + r.meta.last_row_id });
      return json({ ok: true, item }, 201);
    }
    const subsMatch = path.match(/^\/api\/tasks\/(\d+)\/submissions$/);
    if (subsMatch && method === "GET") {
      const id = Number(subsMatch[1]);
      // D38: assistant solo entregas de tareas de sus grupos
      const taskRow = await env.DB.prepare("SELECT group_id FROM tasks WHERE id=?").bind(id).first();
      // D41: assistant no distingue tarea inexistente de tarea ajena
      // (sin oracle de existencia por id); owner/teacher sí ven 404.
      if (!taskRow) return accR.role==="assistant"
        ? json({ok:false,error:"403: esa tarea no es de tus grupos"},403)
        : notFound("La tarea");
      if (!canGroup(accR, taskRow.group_id))
        return json({ok:false,error:"403: esa tarea no es de tus grupos"},403);
      const { results } = await env.DB.prepare(
        "SELECT ts.id,ts.task_id,ts.student_id,ts.answer_text,ts.file_url,ts.audio_url,ts.status," +
        "ts.score,ts.feedback,ts.submitted_at,ts.reviewed_at,ts.audio_mime,ts.audio_size,ts.audio_duration,ts.audio_expires_at,ts.audio_deleted_at,s.full_name,s.email " +
        "FROM task_submissions ts JOIN students s ON s.id=ts.student_id WHERE ts.task_id=? " +
        // D41: assistant solo alumnos de SU grupo, aunque una entrega
        // legacy apunte a esta tarea desde otro grupo (sin fuga anidada).
        (accR.role==="assistant" ? "AND s.group_id=? " : "") +
        "ORDER BY ts.submitted_at DESC LIMIT 200")
        .bind(...(accR.role==="assistant" ? [id, taskRow.group_id] : [id])).all();
      return json({ ok: true, items: results });
    }
    // Asistencia y evaluación oral
    if (path === "/api/attendance" && method === "GET") {
      const asst = accR.role === "assistant";
      const { results } = asst && !accR.allowedGroups.length ? { results: [] }
        : await env.DB.prepare(
        "SELECT a.id,a.session_id,a.student_id,a.status,a.created_at," +
        "s.full_name,cs.topic FROM attendance a JOIN students s ON s.id=a.student_id " +
        "LEFT JOIN class_sessions cs ON cs.id=a.session_id " +
        (asst ? "WHERE cs.group_id IN (" + accR.allowedGroups.map(() => "?").join(",") + ") " : "") +
        "ORDER BY a.created_at DESC LIMIT 500")
        .bind(...(asst ? accR.allowedGroups : [])).all();
      return json({ ok: true, items: results });
    }
    if (path === "/api/evaluations" && method === "GET") {
      const asst = accR.role === "assistant";
      const { results } = asst && !accR.allowedGroups.length ? { results: [] }
        : await env.DB.prepare(
        "SELECT pe.id,pe.student_id,pe.session_id,pe.type,pe.score,pe.max_score,pe.notes," +
        "pe.evaluated_at,s.full_name FROM progress_evaluations pe " +
        "JOIN students s ON s.id=pe.student_id " +
        "LEFT JOIN class_sessions cs ON cs.id=pe.session_id " +
        (asst ? "WHERE s.group_id IN (" + accR.allowedGroups.map(() => "?").join(",") + ") " : "") +
        "ORDER BY pe.evaluated_at DESC LIMIT 500")
        .bind(...(asst ? accR.allowedGroups : [])).all();
      return json({ ok: true, items: results });
    }
    // Entregas en D1: lectura completa, importación idempotente desde
    // Firebase (sin borrar el original), corrección y borrado del profesor.
    // Columnas extra y tabla de tumbas se crean solas si faltan; si D1 no
    // permite DDL, se sigue con las columnas base y se avisa en la respuesta.
    async function ensureSubmissionSchema() {
      await cleanupExpiredAudio(env);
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
        "ts.audio_mime,ts.audio_size,ts.audio_duration,ts.audio_expires_at," +
        "ts.audio_deleted_at,EXISTS(SELECT 1 FROM submission_audio_chunks c " +
        "WHERE c.submission_id=ts.id) AS audio_available," +
        "ts.status,ts.score,ts.feedback,ts.submitted_at,ts.reviewed_at," + cols +
        "s.full_name,s.email,s.level,s.group_id,g.name AS grupo,t.title AS tarea " +
        "FROM task_submissions ts JOIN students s ON s.id=ts.student_id " +
        "LEFT JOIN groups g ON g.id=s.group_id LEFT JOIN tasks t ON t.id=ts.task_id " +
        "ORDER BY ts.submitted_at DESC LIMIT 500").all();
      return json({ ok: true, fuente: "D1", schema_extra: extra, items: accR.role==="assistant"?(results||[]).filter(r=>canGroup(accR,r.group_id)):results });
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
      await env.DB.prepare(
        "DELETE FROM submission_audio_chunks WHERE submission_id=?").bind(id).run();
      await env.DB.prepare("DELETE FROM task_submissions WHERE id=?").bind(id).run();
      return json({ ok: true, deleted: id, source_id: cur.source_id || null,
        tombstone: !!(extra && cur.source_id) });
    }
    if ((path === "/api/attendance" || path === "/api/attendance/batch") && method === "POST") {
      // D46 D1 canonical, atomic batch, no invented/future/pending records.
      const b = await body();
      const rawItems = path.endsWith("/batch") ? b.items : [b];
      if (!Array.isArray(rawItems) || !rawItems.length || rawItems.length > 100)
        return bad("Falta la lista de asistencia");
      const cairoNow = new Intl.DateTimeFormat("sv-SE",{timeZone:"Africa/Cairo",
        year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false})
        .format(new Date()).replace(" ","T");
      const seen=new Set(), prepared=[];
      for (const it of rawItems) {
        const session_id = posInt(it.session_id), student_id = posInt(it.student_id);
        const status = oneOf(str(it.status, 20), ["present","absent","late","excused"], "present");
        if (!session_id || !student_id) return bad("Faltan sesión o estudiante");
        if (!status) return bad("Estado de asistencia no válido");
        const key=session_id+":"+student_id;
        if (seen.has(key)) return bad("Asistencia duplicada en la lista");
        seen.add(key);
        const attSes=await env.DB.prepare("SELECT group_id,status,starts_at FROM class_sessions WHERE id=?").bind(session_id).first();
        if (!attSes) return bad("La sesión no existe en D1");
        if (!canGroup(accR, attSes.group_id))
          return json({ok:false,error:"403: esa sesión no es de tus grupos"},403);
        if (["cancelled","postponed"].includes(attSes.status))
          return json({ok:false,error:"409: la sesión está "+attSes.status+"; asistencia cerrada"},409);
        if (String(attSes.starts_at||"") > cairoNow)
          return json({ok:false,error:"409: la sesión todavía no empieza; no se registra asistencia anticipada"},409);
        const attStu=await env.DB.prepare("SELECT group_id,status FROM students WHERE id=?").bind(student_id).first();
        if (!attStu) return bad("El estudiante no existe en D1");
        if (attStu.status !== "active")
          return json({ok:false,error:"403: el alumno no está activo"},403);
        if (!attSes.group_id || attStu.group_id!==attSes.group_id)
          return json({ok:false,error:"403: el alumno no es del grupo de esa sesión"},403);
        prepared.push({session_id,student_id,status,notes:str(it.notes || it.notas, 1000) || null});
      }
      const stmts=prepared.map(x=>env.DB.prepare(
        "INSERT INTO attendance(session_id,student_id,status,notes) VALUES(?,?,?,?) " +
        "ON CONFLICT(session_id,student_id) DO UPDATE SET status=excluded.status,notes=excluded.notes")
        .bind(x.session_id,x.student_id,x.status,x.notes));
      if (env.DB.batch) await env.DB.batch(stmts); else for (const st of stmts) await st.run();
      const items=[];
      for (const x of prepared) items.push(await env.DB.prepare(
        "SELECT id,session_id,student_id,status,notes,created_at FROM attendance WHERE session_id=? AND student_id=?")
        .bind(x.session_id,x.student_id).first());
      return json({ ok: true, items, item: items[0] }, 201);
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

// Una sala por grupo: presencia en vivo, mensajes al instante y últimos
// 50 mensajes guardados en el almacenamiento de la propia sala.
export class GroupChatRoom {
  constructor(state, env) { this.state = state; this.env = env; }
  presence() {
    const names = new Set();
    for (const ws of this.state.getWebSockets()) {
      const a = ws.deserializeAttachment() || {};
      if (a.name) names.add(a.name);
    }
    return [...names];
  }
  broadcast(data) {
    const text = JSON.stringify(data);
    for (const ws of this.state.getWebSockets()) {
      try { ws.send(text); } catch (e) { /* conexión muerta */ }
    }
  }
  async fetch(request) {
    if ((request.headers.get("upgrade") || "").toLowerCase() !== "websocket")
      return new Response("WebSocket requerido", { status: 426 });
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    const name = decodeURIComponent(request.headers.get("x-chat-name") || "Estudiante")
      .slice(0, 60);
    const teacher = request.headers.get("x-chat-teacher") === "1";
    const room = decodeURIComponent(request.headers.get("x-chat-room") || "Tu grupo")
      .slice(0, 80);
    this.state.acceptWebSocket(server);
    server.serializeAttachment({ name, teacher, times: [] });
    server.send(JSON.stringify({ type: "history", room, messages: [],
      users: this.presence() }));
    this.broadcast({ type: "presence", users: this.presence() });
    return new Response(null, { status: 101, webSocket: client });
  }
  async webSocketMessage(ws, raw) {
    let data; try { data = JSON.parse(String(raw)); } catch { return; }
    if (data.type === "ping") { try { ws.send('{"type":"pong"}'); } catch {} return; }
    const att0 = ws.deserializeAttachment() || {};
    if (data.type === "typing") {
      this.broadcast({ type: "typing", name: att0.name || "Estudiante" }); return;
    }
    if (data.type === "saved" && data.message && data.message.id) {
      const m = data.message;
      this.broadcast({ type: "saved", message: {
        id: Number(m.id), group_id: Number(m.group_id) || null,
        name: String(m.name || att0.name || "Estudiante").slice(0, 80),
        teacher: !!att0.teacher, text: String(m.text || "").slice(0, 1000),
        image_mime: m.image_mime || null, image_size: m.image_size || null,
        image_name: m.image_name || null, created_at: m.created_at || null } });
      return;
    }
    if (data.type === "deleted" && data.id) {
      this.broadcast({ type: "deleted", id: Number(data.id) }); return;
    }
    if (data.type !== "msg") return;
    const text = String(data.text || "").trim();
    if (!text) return;
    if (text.length > 500) {
      try { ws.send(JSON.stringify({ type: "error",
        error: "Mensaje muy largo (máximo 500 letras)" })); } catch {}
      return;
    }
    const att = ws.deserializeAttachment() || {};
    const now = Date.now();
    att.times = (att.times || []).filter((t) => now - t < 60000);
    if (att.times.length >= 10) {
      try { ws.send(JSON.stringify({ type: "error",
        error: "Vas muy rápido; espera un minuto" })); } catch {}
      return;
    }
    att.times.push(now); ws.serializeAttachment(att);
    const msg = { type: "msg", name: att.name || "Estudiante",
      teacher: !!att.teacher, text, ts: now };
    const history = (await this.state.storage.get("history")) || [];
    history.push({ name: msg.name, teacher: msg.teacher, text, ts: now });
    await this.state.storage.put("history", history.slice(-50));
    this.broadcast(msg);
  }
  webSocketClose() { this.broadcast({ type: "presence", users: this.presence() }); }
  webSocketError() { this.broadcast({ type: "presence", users: this.presence() }); }
}

// ---- Puerta de servidor para páginas privadas y sesiones B1.1 ----
// La sesión completa nunca se sirve a visitante/pendiente/otro nivel: el
// Worker comprueba cookie HttpOnly (token Firebase) + D1 antes del asset.
const TEACHER_PREFIXES = ["/app/profesor/", "/app/alumnos/",
  "/app/rendimiento/", "/app/tareas/", "/app/calendario/",
  "/app/herramientas/", "/app/acceso/", "/app/bi/", "/profesor/",
  "/gestion/", "/solicitudes/"];
const B11_PREFIXES = ["/mis-tareas/", "/notificaciones/", "/comunidad/",
  "/recursos/", "/biblioteca/", "/calendario/", "/asistencia/",
  "/directorio/", "/historial/", "/pagos/", "/progreso/"];
const AUTH_PREFIXES = ["/panel/", "/perfil/", "/configuracion/"];
const INTERNAL_PREFIXES = ["/docs/", "/tools/", "/preview/", "/src/", "/public/",
  "/.agents/", "/.github/"];
// D30: la puerta clasifica la ruta CANÓNICA, nunca la cruda. Sin esto,
// variantes como //es/clase/…, /%65s/clase/…, /es%2fclase%2f…,
// /sesiones/b1/b1-1/01 (sin barra) o …/01/index.html no coincidían con
// ningún prefijo y caían a ASSETS, que normaliza y sirve el archivo:
// la seguridad dependía de que la capa de assets redirigiera (307 en
// vivo) en vez de la puerta. Decodificar, colapsar //, resolver . y ..
function canonicalPath(path) {
  let p = String(path || "/");
  for (let i = 0; i < 2; i++) {
    try { const d = decodeURIComponent(p); if (d === p) break; p = d; }
    catch { break; }
  }
  p = p.replace(/\\/g, "/");
  const trailing = p.endsWith("/") || p.endsWith("/index.html");
  const segs = [];
  for (const seg of p.split("/")) {
    if (!seg || seg === ".") continue;
    if (seg === "..") { segs.pop(); continue; }
    segs.push(seg);
  }
  if (segs[segs.length - 1] === "index.html") segs.pop();
  return "/" + segs.join("/") + (trailing && segs.length ? "/" : "");
}
const SECTION_SLUGS = ["01-escucha", "02-gramatica", "03-video",
  "04-vocabulario", "05-conversacion", "06-practica", "07-cierre"];
function protectedKind(rawPath) {
  const path = canonicalPath(rawPath);
  // fix-all-20261230: subrutas de sesión (index.html, audio) también
  // protegidas; archivos internos nunca se sirven como assets públicos.
  if (/^\/es\/clase\/b11-s0[1-8]-[^/]+(\/|$)/.test(path)) return "b11";
  // production-integration-20261230 D29 + D30: overview + independent
  // sections (con o sin barra final, index.html) carry the SAME B1.1
  // gate as es/clase; slug exacto, sesión/sección desconocida = 404.
  // D75 deny-by-default: the WHOLE session subtree (overview, sections,
  // libro, libro.pdf, any future asset) carries the B1.1 gate; unknown
  // subpaths 404 only after authorization, never public by default.
  if (/^\/sesiones\/b1\/b1-1\/0[1-8](?:\/.*)?$/i.test(path)) return "b11";
  const bare = path.replace(/\/$/, "");
  if (INTERNAL_PREFIXES.some((x) => bare === x.slice(0, -1) ||
        path.startsWith(x)) ||
      /^\/(AGENTS\.md|firestore\.rules|storage\.rules|wrangler\.jsonc)$/
        .test(bare)) return "internal";
  if (/^\/app\/teacher-[^/]+\.js$/.test(bare)) return "teacher"; // D36 shell must reach staff pages
  if (TEACHER_PREFIXES.some((x) => path === x.slice(0, -1) || path.startsWith(x)))
    return "teacher";
  if (B11_PREFIXES.some((x) => path === x.slice(0, -1) || path.startsWith(x)))
    return "b11";
  if (bare === "/app" ||
      AUTH_PREFIXES.some((x) => path === x.slice(0, -1) || path.startsWith(x)))
    return "auth";
  return null;
}
function gatePage(request, kind, state) {
  const url = new URL(request.url);
  const nextPath = url.pathname + url.search;
  const next = encodeURIComponent(nextPath);
  const denied = state && state !== "visitor";
  const title = denied
    ? (kind === "teacher" ? "Esta página es solo para el profesor"
      : "Esta parte no es de tu nivel o grupo")
    : "Entra para abrir tu sesión";
  const body = denied
    ? (kind === "teacher"
      ? "Tu sesión es válida, pero tu cuenta no tiene rol de profesor. No es un problema de tu contraseña: entra a tu panel de alumno o escríbele a Mo si te dio acceso de profesor."
      : "Tu cuenta está registrada, pero esta página es solo para el profesor o para alumnos B1.1 activos con grupo asignado. Mo activa tu nivel y tu grupo.")
    : "Comprobando tu cuenta…";
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#0F2744">
<title>Spanish with Mo · Acceso</title><link rel="icon" href="/favicon.svg">
<style>
*{box-sizing:border-box}body{margin:0;font-family:Archivo,system-ui,"Segoe UI",sans-serif;background:#FAF8F3;color:#0F2744;min-height:100svh;display:flex;flex-direction:column}
.gate-top{background:#fff;border-bottom:1px solid #E7DFC9}
.gate-top-in{max-width:1280px;margin:auto;padding:10px clamp(14px,3vw,32px);display:flex;align-items:center;gap:14px;min-height:64px}
.gate-brand{display:flex;align-items:center;gap:10px;min-height:44px;color:#0F2744;text-decoration:none;font-family:Newsreader,Georgia,serif;font-weight:700;font-size:21px;white-space:nowrap;min-width:0}
.gate-brand img{width:38px;height:38px;border-radius:9px;object-fit:cover;flex:0 0 auto}
.gate-back{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 16px;border:1px solid #D8CDA9;border-radius:999px;background:#fff;color:#0F2744;text-decoration:none;font-weight:650;font-size:14px;white-space:nowrap}
.gate-back:hover{border-color:#0F2744}
.gate-lang{max-width:118px}.gate-controls{margin-inline-start:auto;display:flex;align-items:center;gap:8px}
.gate-lang,.gate-theme{white-space:nowrap;min-height:44px;border:0;background:transparent;color:#33404F;font:inherit;font-size:14px;font-weight:600;cursor:pointer;padding:0 8px;border-radius:8px;display:inline-flex;align-items:center;gap:6px}
.gate-theme svg{width:18px;height:18px}
.gate-enter{display:inline-flex;align-items:center;min-height:44px;padding:0 10px;color:#0F2744;text-decoration:none;font-weight:700;font-size:14px}
a:focus-visible,button:focus-visible,select:focus-visible{outline:3px solid #C99A2E;outline-offset:2px}
main{flex:1;display:grid;place-items:center;padding:36px 20px;width:100%}
.gate-card{max-width:560px;width:100%;background:#fff;border:1px solid #EDE6D2;border-top:4px solid #C99A2E;border-radius:18px;padding:clamp(26px,5vw,40px);box-shadow:0 18px 44px rgba(15,39,68,.10)}
.gate-eyebrow{display:flex;align-items:center;gap:9px;margin:0 0 14px;color:#8A6A1F;font-weight:700;font-size:17px}
.gate-eyebrow svg{width:24px;height:24px}
h1{font-family:Newsreader,Georgia,serif;font-size:clamp(30px,6vw,42px);line-height:1.12;margin:0 0 14px;color:#0F2744}
#m{line-height:1.65;color:#3D4A5C;margin:0 0 26px;font-size:16px}
.gate-primary{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:54px;padding:0 20px;border-radius:12px;background:#0F2744;color:#fff;text-decoration:none;font-weight:700;font-size:16px}
.gate-primary:hover{background:#1A3A5F}.gate-primary svg{width:20px;height:20px;flex:0 0 auto}
.gate-divider{display:flex;align-items:center;gap:14px;margin:24px 0 18px;color:#5B6B7E;font-size:13px}
.gate-divider::before,.gate-divider::after{content:"";flex:1;border-top:1px solid #E7DFC9}
.gate-row{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.gate-row a{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:50px;padding:0 10px;border:1px solid #D8CDA9;border-radius:12px;background:#fff;color:#0F2744;text-decoration:none;font-weight:650;font-size:15px;text-align:center}
.gate-row a:hover{border-color:#0F2744}.gate-row svg{width:19px;height:19px;flex:0 0 auto}
.gate-foot{border-top:1px solid #E7DFC9;padding:28px 20px;text-align:center;color:#5B6B7E;font-size:14px;display:flex;flex-wrap:wrap;gap:4px 18px;align-items:center;justify-content:center}.gate-foot a{display:inline-flex;align-items:center;min-height:44px;color:#0F2744;font-weight:700}.gate-retry{display:flex;align-items:center;justify-content:center;width:100%;min-height:54px;margin-top:14px;padding:0 20px;border:0;border-radius:12px;background:#C99A2E;color:#0F2744;font:inherit;font-weight:800;cursor:pointer}.gate-retry[hidden]{display:none}
@media(max-width:640px){.gate-brand{font-size:17px}.gate-brand img{width:32px;height:32px}
.gate-top-in{gap:8px;padding:8px 12px;flex-wrap:wrap}
.gate-back{order:3;padding:0 12px}.gate-controls{gap:2px}
.gate-lang,.gate-theme{padding:0 5px;font-size:13px}.gate-enter{padding:0 5px}
.gate-row{grid-template-columns:1fr}main{padding:24px 14px}}
html[data-swm-theme=dark] body{background:#000;color:#fff}
html[data-swm-theme=dark] .gate-top{background:#000;border-color:#2b2b2b}
html[data-swm-theme=dark] .gate-brand,html[data-swm-theme=dark] .gate-enter{color:#fff}
html[data-swm-theme=dark] .gate-back,html[data-swm-theme=dark] .gate-row a{background:#111;border-color:#444;color:#fff}
html[data-swm-theme=dark] .gate-lang,html[data-swm-theme=dark] .gate-theme{color:#E5E7EB}
html[data-swm-theme=dark] .gate-card{background:#111;border-color:#2b2b2b;border-top-color:#C99A2E;box-shadow:none}
html[data-swm-theme=dark] h1{color:#fff}
html[data-swm-theme=dark] #m{color:#CBD5E1}
html[data-swm-theme=dark] .gate-eyebrow{color:#E9CE7A}
html[data-swm-theme=dark] .gate-primary{background:#fff;color:#0F2744}
html[data-swm-theme=dark] .gate-divider{color:#94A3B8}
html[data-swm-theme=dark] .gate-divider::before,html[data-swm-theme=dark] .gate-divider::after{border-color:#333}
html[data-swm-theme=dark] .gate-foot{border-color:#2b2b2b;color:#94A3B8}html[data-swm-theme=dark] .gate-foot a{color:#fff}
</style><link rel="stylesheet" href="/assets/swm-design-system.css?v=20270102-d801"></head>
<body><header class="gate-top"><div class="gate-top-in">
<a class="gate-brand" href="/"><img src="/assets/logo-mo.png" alt="" aria-hidden="true" onerror="this.onerror=null;this.src='/favicon.svg'"><span>Spanish with Mo</span></a>
<a class="gate-back" id="backBtn" href="/">← <span id="backTxt">Volver a la app</span></a>
<div class="gate-controls">
<select class="gate-lang" id="langSel" aria-label="Idioma / Language">
<option value="es">Español</option><option value="en">English</option><option value="ar">بالعربي</option></select>
<button class="gate-theme" id="themeBtn" type="button" aria-pressed="false"><span id="themeTxt">Tema: Día</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg></button>
<a class="gate-enter" id="enterBtn" href="/login/?next=${next}">Entrar</a>
</div></div></header>
<main><section class="gate-card" aria-labelledby="t">
<p class="gate-eyebrow"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg><span>Spanish with Mo</span></p>
<h1 id="t">${title}</h1><p id="m" role="status" aria-live="polite">${body}</p>
<a class="gate-primary" id="loginBtn" href="${denied ? "/panel/" : "/login/?next=" + next}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg><span id="loginTxt">${denied ? "Ir a mi panel" : "Entrar con mi correo"}</span></a>
<button class="gate-retry" id="gateRetry" type="button" hidden>Reintentar</button>
<div class="gate-divider"><span id="dividerTxt">o continúa a</span></div>
<div class="gate-row">
<a id="homeBtn" href="/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg><span id="homeTxt">Ir al inicio</span></a>
<a id="panelBtn" href="/panel/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg><span id="panelTxt">Mi panel</span></a>
<a id="levelsBtn" href="/sesiones/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/></svg><span id="levelsTxt">Ver niveles</span></a>
<a id="requestBtn" href="/es/reserva/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg><span id="requestTxt">Solicitar acceso</span></a>
</div></section></main>
<footer class="gate-foot"><span>© <span data-swm-year>2027</span> Spanish with Mo</span><a href="/contacto/">Contacto</a><a href="/privacidad/">Privacidad</a></footer>
<script>
try{
var yEl=document.querySelector("[data-swm-year]");if(yEl)yEl.textContent=new Date().getFullYear();
var themePref=localStorage.getItem("swm_theme");
var darkNow=themePref==="dark"||(themePref!=="light"&&window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches);
if(darkNow)document.documentElement.setAttribute("data-swm-theme","dark");
var themeBtn=document.getElementById("themeBtn"),themeTxt=document.getElementById("themeTxt");
function paintTheme(){var d=document.documentElement.getAttribute("data-swm-theme")==="dark";
 themeBtn.setAttribute("aria-pressed",d?"true":"false");
 themeTxt.textContent=(window.__gateTema||"Tema")+": "+(d?(window.__gateNoche||"Noche"):(window.__gateDia||"Día"));}
paintTheme();
themeBtn.addEventListener("click",function(){
 var d=document.documentElement.getAttribute("data-swm-theme")==="dark";
 if(d)document.documentElement.removeAttribute("data-swm-theme");
 else document.documentElement.setAttribute("data-swm-theme","dark");
 try{localStorage.setItem("swm_theme",d?"light":"dark")}catch(e){}
 paintTheme();});
const L=localStorage.getItem("swm_lang")||"es";
var langSel=document.getElementById("langSel");langSel.value=["es","en","ar"].includes(L)?L:"es";
langSel.addEventListener("change",function(){try{localStorage.setItem("swm_lang",langSel.value)}catch(e){}location.reload();});
const T={en:["Sign in to open your session","Checking your account…","Sign in with my email","My panel","See levels","Home","or continue to","Back to the app","Sign in","Student access center","Theme","Day","Night","Request access"],
ar:["ادخل عشان تفتح جلستك","بنراجع حسابك…","الدخول بالإيميل","لوحتي","شوف المستويات","الصفحة الرئيسية","أو كمّل إلى","ارجع للتطبيق","ادخل","مركز دخول الطلاب","الوضع","نهاري","ليلي","اطلب الدخول"]}[L];
if(T&&!${denied ? "true" : "false"}){document.documentElement.lang=L;document.documentElement.dir=L==="ar"?"rtl":"ltr";
document.getElementById("t").textContent=T[0];document.getElementById("m").textContent=T[1];
document.getElementById("loginTxt").textContent=T[2];
document.getElementById("panelTxt").textContent=T[3];
document.getElementById("levelsTxt").textContent=T[4];
if(T[5])document.getElementById("homeTxt").textContent=T[5];
if(T[6])document.getElementById("dividerTxt").textContent=T[6];
if(T[7])document.getElementById("backTxt").textContent=T[7];
if(T[8])document.getElementById("enterBtn").textContent=T[8];
if(T[13])document.getElementById("requestTxt").textContent=T[13];
window.__gateTema=T[10];window.__gateDia=T[11];window.__gateNoche=T[12];paintTheme();}
}catch(e){}
</script>
<script type="module">
(async()=>{
const m=document.getElementById("m");
const KIND=${JSON.stringify(kind)};
const STATE=${JSON.stringify(state || "visitor")};
const DENIED=STATE!=="visitor";
const NEXT=${JSON.stringify(nextPath)};
const LOGIN="/login/?next="+encodeURIComponent(NEXT);
const deadline=Date.now()+3500;
const conPlazo=(p)=>Promise.race([p,new Promise((_,rej)=>
 setTimeout(()=>rej(new Error("plazo")),Math.max(1,deadline-Date.now())))]);
// Anti-bucle: la puerta se mueve UNA sola vez por ruta en 20 s. Si el
// navegador no guarda la cookie, se queda aquí con un resultado claro y
// botones, nunca va-y-viene recargando (queja de Mohamed en el móvil).
const irUnaVez=(destino)=>{
 const key="swm_gate_auto";
 let last={};try{last=JSON.parse(sessionStorage.getItem(key)||"{}")}catch(e){}
 if(last.destino===destino&&Date.now()-Number(last.at||0)<20000){
  m.textContent="Tu cuenta sí tiene acceso, pero el navegador no guardó la cookie de sesión. Pulsa «Entrar con mi correo» una vez y volverás a esta página.";
  return false;
 }
 try{sessionStorage.setItem(key,JSON.stringify({destino,at:Date.now()}))}catch(e){}
 if(destino===NEXT&&location.pathname+location.search===NEXT)location.reload();
 else location.replace(destino);
 return true;
};
const retryBtn=document.getElementById("gateRetry");
const mostrarReintento=(texto)=>{m.textContent=texto;
 if(retryBtn){retryBtn.hidden=false;retryBtn.onclick=()=>{retryBtn.disabled=true;location.reload()}}};
if(DENIED){
 // 403: sesion valida sin rol/nivel para esta pagina. Estado explicito,
 // sin redireccion automatica ni bucle: el CTA principal va a Mi panel.
}else try{
 const [{initializeApp,getApp},{getAuth,onAuthStateChanged}]=await conPlazo(Promise.all([
  import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js"),
  import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js")]));
 const cfg={"apiKey": "AIzaSyBkmGEDq2y5RAfosAa2s8s-CXZB5AcCJ_8", "authDomain": location.hostname, "projectId": "spanish-with-mo", "storageBucket": "spanish-with-mo.firebasestorage.app", "messagingSenderId": "85190649792", "appId": "1:85190649792:web:e94c558f052ca5ef8bca25"};
 let app;try{app=initializeApp(cfg)}catch(e){app=getApp()}
 const auth=getAuth(app);
 const u=await conPlazo(new Promise(r=>{const off=onAuthStateChanged(auth,x=>{off();r(x)})}));
 if(!u){
  // 401 sin sesion: redireccion limpia a /login/ conservando destino.
  // Sin sesion Firebase no hay nada que confirmar aqui; en /login/ no
  // hay auto-navegacion sin usuario, asi que no hay bucle.
  m.textContent="No hay sesión abierta. Te llevamos a Entrar…";
  location.replace(LOGIN);
 }else{
  const t=await conPlazo(u.getIdToken());
  const ctl=new AbortController();
  const corte=setTimeout(()=>ctl.abort(),Math.max(1,deadline-Date.now()));
  const r=await fetch("/api/access-cookie",{method:"POST",signal:ctl.signal,
   headers:{Authorization:"Bearer "+t}}).finally(()=>clearTimeout(corte));
  const j=await r.json().catch(()=>({}));
  if(r.status===401){location.replace(LOGIN);return}
  if(r.status===403){
   m.textContent=KIND==="teacher"
    ?"Tu sesión es válida, pero tu cuenta no tiene rol de profesor. Pulsa «Mi panel»."
    :"Tu sesión es válida, pero esta parte no es de tu nivel o grupo. Pulsa «Mi panel».";
   return}
  if(!r.ok)throw new Error("access-cookie-"+r.status);
  const estado=j.access&&j.access.state;
  const staff=["owner","teacher","assistant"].includes(j.role);
  const activeB11=estado==="active_b11";
  if(estado==="unverified"){
   m.textContent="Tu correo no está verificado todavía: abre el enlace de Firebase o entra con Google con el mismo correo asignado.";
  }else if(staff){
   // Staff nunca queda en la puerta: su panel, o la página pedida ya con
   // la cookie puesta. Una sola vez (irUnaVez).
   irUnaVez(KIND==="auth"?(j.destination||"/app/profesor/"):NEXT);
  }else if(KIND==="teacher"){
   m.textContent="Esta cuenta es de alumno, no de profesor. Pulsa «Mi panel».";
  }else if(KIND==="b11"&&!activeB11){
   m.textContent="Tu cuenta está registrada, pero Mo todavía no activó tu nivel B1.1 y tu grupo. Pulsa «Mi panel».";
  }else{
   // Alumno en su panel/perfil o B1.1 activo: cookie puesta, recargar
   // abre la página. Una sola recarga; si la cookie no se guardó, para.
   irUnaVez(NEXT);
  }
 }
}catch(e){
 // Red/timeout/servidor: NO es 401 ni 403. Reintento visible con plazo,
 // sin loader infinito y sin afirmar que entraste.
 mostrarReintento("Sin conexión o el servidor tardó demasiado: no se pudo comprobar tu acceso. Revisa tu internet y pulsa «Reintentar».");
}
})();
</script></body></html>`;
  return new Response(html, { status: denied ? 403 : 401, headers: {
    "content-type": "text/html; charset=utf-8",
    "cache-control": "private, no-store", "vary": "Cookie" } });
}
async function protectedAsset(request, env, url, kind) {
  const token = cookieValue(request, ACCESS_COOKIE);
  const payload = token ? await verifyFirebaseTokenValue(token).catch(()=>null) : null;
  if (!payload) return gatePage(request, kind, "visitor");
  const acc = await accessFor(env, payload);
  // D30 menor privilegio en la puerta de página (la API ya lo aplicaba):
  // assistant solo sus grupos (sesiones si un grupo suyo es B1.1), nunca
  // pagos ni panel del profesor; teacher/owner todo lo suyo.
  const cpath = canonicalPath(url.pathname);
  const staffFull = acc.owner || acc.role === "teacher";
  const assistantPages = ["/app/alumnos/", "/app/tareas/",
    "/app/rendimiento/", "/app/calendario/"];
  const allowed = kind !== "internal" && (
    (kind === "auth" && acc.verified) ||
    (kind === "teacher" && (staffFull ||
      (acc.role === "assistant" && (assistantPages
        .some((x) => cpath === x.slice(0, -1) || cpath.startsWith(x)) ||
        /^\/app\/teacher-[^/]+\.js$/.test(cpath))))) ||
    (kind === "b11" && (acc.activeB11 || staffFull ||
      (acc.role === "assistant" && acc.assistantB11 &&
        !cpath.startsWith("/pagos")))));
  if (!allowed) return gatePage(request, kind, acc.state);
  // En clase + Libro candidate: the A4 libro.pdf binaries cannot travel
  // through the UTF-8-only GitHub connector, so when the PDF asset is
  // absent the gated route opens the print-ready book (Guardar como PDF)
  // instead of a 404. With a real PDF asset present it is served as-is.
  // Authorization above runs first either way; nothing leaks unauthenticated.
  if (/^\/sesiones\/b1\/b1-1\/0[1-8]\/libro\/libro\.pdf\/?$/.test(cpath)) {
    const pdf = await env.ASSETS.fetch(request);
    if (pdf.ok) {
      const out = new Response(pdf.body, pdf);
      out.headers.set("cache-control", "private, no-store");
      out.headers.set("vary", "Cookie");
      out.headers.set("x-swm-access", acc.state);
      out.headers.set("x-content-type-options", "nosniff");
      out.headers.set("referrer-policy", "same-origin");
      return out;
    }
    return Response.redirect(
      new URL(cpath.replace(/libro\.pdf\/?$/, "?print=1"), request.url), 302);
  }
  const lesson = await lessonPage(request, env,
    cpath.endsWith("/") ? cpath : cpath + "/", staffFull);
  if (lesson) { const o=new Response(lesson.body, lesson);
    o.headers.set("x-swm-access", acc.state); return o; }
  const res = await env.ASSETS.fetch(request);
  if (!staffFull && cpath.startsWith("/es/clase/b11-s08-evaluacion") && res.ok) {
    const html = stripAssessmentAnswers(await res.text())
      .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, " ");
    return new Response(html, { status: 200, headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "private, no-store", "vary": "Cookie",
      "x-swm-access": acc.state, "x-content-type-options": "nosniff",
      "referrer-policy": "same-origin" } });
  }
  const out = new Response(res.body, res);
  out.headers.set("cache-control", "private, no-store");
  out.headers.set("vary", "Cookie");
  out.headers.set("x-swm-access", acc.state);
  out.headers.set("x-content-type-options", "nosniff");
  out.headers.set("referrer-policy", "same-origin");
  return out;
}

// production-integration-20261230 D29 · Independent lesson sections in
// PRODUCTION, ported from Preview D27 only (no synthetic API/banner).
// Authorization happens in protectedAsset BEFORE this producer runs and
// before any ASSETS.fetch of the lesson source.
// <generated:lesson-shell D56 tools/sync-lesson-shell.mjs — do not edit by hand>
const LESSONS=[["b11-s01-anecdotas","Anécdotas"],["b11-s02-antes-y-ahora","Antes y ahora"],["b11-s03-metas-y-suenos","Metas y sueños"],["b11-s04-harias-tu","¿Qué harías tú?"],["b11-s05-oportunidad","Una oportunidad inesperada"],["b11-s06-quiero-que","Quiero que…"],["b11-s07-te-recomiendo-que","Te recomiendo que…"],["b11-s08-evaluacion","Mi evaluación B1.1"]];
const SECTIONS=[["01-escucha","Escucha","Escucha primero, sin leer. Después lee y habla."],["02-gramatica","Gramática","La estructura de hoy, paso a paso, con ejemplos."],["03-video","Vídeo","Personas reales hablando. Mira, escucha y responde."],["04-vocabulario","Vocabulario y lectura","Lee el texto y guarda las palabras útiles."],["05-conversacion","Conversación","Preguntar, escuchar y resumir, responder."],["06-practica","Práctica","Practica y comprueba lo que aprendiste."],["07-cierre","Cierre","Tu tarea y tu reto para la semana."]];
function stepsNav(sn,cur){
  return `<nav class="ls-steps" aria-label="Secciones de la sesión">${SECTIONS.map((s,i)=>`<a href="/sesiones/b1/b1-1/0${sn}/${s[0]}/"${i===cur?' aria-current="step"':""}>0${i+1} ${s[1]}</a>`).join("")}</nav><script>document.querySelector(".ls-steps [aria-current]")?.scrollIntoView({block:"nearest",inline:"center"})</script>`;
}
function goalStrip(sec){const g={"1":"Escucha sin leer. Después di en voz alta lo que entendiste.","2":"Nota la estructura en los ejemplos. Después crea tu frase y dila.","3":"Mira a la persona real. Después responde hablando, no solo eligiendo.","4":"Lee el texto completo, responde las preguntas y usa 3 palabras del banco en frases tuyas en voz alta.","5":"Pregunta, escucha y resume, responde. Escribe tus 3 frases antes de hablar.","6":"Intenta primero sin mirar la respuesta. Corrige después y repite en voz alta.","7":"Di tu reto de la semana en voz alta y déjalo listo para la próxima sesión."}[sec];return `<aside class="ls-goal" aria-label="Meta de esta sección"><b>Tu meta aquí:</b> ${g}</aside>`}
// </generated:lesson-shell>
const escH=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");
function extractSection(html,n){
  const re=new RegExp('<section[^>]*\\bid="s'+n+'"[^>]*>');const m=html.match(re);if(!m)return null;
  let i=m.index,depth=0;const tag=/<\/?section\b[^>]*>/g;tag.lastIndex=i;let t;
  while((t=tag.exec(html))){if(t[0].startsWith("</")){depth--;if(depth===0)return html.slice(i,tag.lastIndex)}else if(!t[0].endsWith("/>"))depth++}
  return null;
}

function extractPaso0(html){
  const m=html.match(/<section[^>]*\bid="esc0"[^>]*>/)||html.match(/<div class="reto"><h2>Paso 0[\s\S]*?<\/h2>/);
  if(!m)return "";
  const tagName=m[0].startsWith("<section")?"section":"div";
  let i=m.index,depth=0;const tag=new RegExp("<\\/?"+tagName+"\\b[^>]*>","g");tag.lastIndex=i;let t;
  while((t=tag.exec(html))){if(t[0].startsWith("</")){depth--;if(depth===0)return html.slice(i,tag.lastIndex)}else if(!t[0].endsWith("/>"))depth++}
  return "";
}

// D47 educational addendum: presentation layer only. Original lesson
// content/method/video/questions/conversation below are preserved.
function educationStrip(sec,sn){
 if(sec===3)return `<aside class="ls-goal ls-edu" aria-label="Cómo trabajar el vídeo"><b>Vídeo real · tu tarea:</b> mira a la persona, responde las preguntas del clip y después di en voz alta qué entendiste. Usa «↺ Repetir el fragmento» cuando lo necesites; no cambies de actividad hasta hablar 1 minuto.</aside>`;
 if(sec===5)return `<aside class="ls-goal ls-edu" aria-label="Conversación interactiva"><b>Habla de verdad · preguntar · escuchar y resumir · responder.</b><p>1) Escribe tus 3 frases. 2) Habla 2 minutos. 3) Tu compañero pregunta 2 veces y resume. 4) Cambiad. Corrección después, nunca dentro del turno.</p><label> Tus 3 frases antes de hablar<textarea id="d47Conv" rows="3" style="width:100%;box-sizing:border-box" placeholder="1. … 2. … 3. …"></textarea></label><p><button type="button" id="d47Timer">▶ Turno de 2 minutos</button> <span id="d47Clock" role="status" aria-live="polite">02:00</span> <button type="button" id="d47Reset">↺ Repetir turno</button></p><p><label><input type="checkbox" class="d47check"> Pregunté 2 veces</label> <label><input type="checkbox" class="d47check"> Escuché y resumí</label> <label><input type="checkbox" class="d47check"> Respondí hablando</label></p><p>Salida: 3 frases corregidas + grabación de 1 minuto. Sin nota automática inventada.</p><script>(function(){var k="swm_d47_conv_"+${sn};var t=document.getElementById("d47Conv");try{t.value=localStorage.getItem(k)||""}catch(e){}t.addEventListener("input",function(){try{localStorage.setItem(k,t.value)}catch(e){}});var left=120,id=null,c=document.getElementById("d47Clock"),b=document.getElementById("d47Timer");function paint(){c.textContent=String(Math.floor(left/60)).padStart(2,"0")+":"+String(left%60).padStart(2,"0")}b.onclick=function(){if(id){clearInterval(id);id=null;b.textContent="▶ Seguir turno";return}b.textContent="⏸ Pausar";id=setInterval(function(){left--;paint();if(left<=0){clearInterval(id);id=null;b.textContent="▶ Turno de 2 minutos";c.textContent="00:00 · Cambiad de turno"}},1000)};document.getElementById("d47Reset").onclick=function(){clearInterval(id);id=null;left=120;paint();b.textContent="▶ Turno de 2 minutos"}})();</script></aside>`;
 return "";
}
function imageFallbackScript(){
 return `<script>document.querySelectorAll("img").forEach(function(im){function fb(){if(im.dataset.d47fb)return;im.dataset.d47fb="1";var d=document.createElement("div");d.className="ls-img-fallback";d.setAttribute("role","img");d.setAttribute("aria-label",im.alt||"Imagen no disponible");d.textContent="Foto no disponible · "+(im.alt||"sigue con el texto de la tarjeta");im.replaceWith(d)}im.addEventListener("error",fb);if(im.complete&&im.naturalWidth===0&&im.src)fb()});</script>`;
}
function lessonShell(title,body,headExtra=""){
  /* D61: lesson shell root fix — Spanish lesson always es/ltr (Arabic
     only behind بالعربي); Sistema resolves from OS. Overview+sections. */
  const prefs=`<script>try{document.documentElement.lang="es";document.documentElement.dir="ltr";var t=localStorage.getItem("swm_theme")||"system";var dark=t==="dark"||(t==="system"&&window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.setAttribute("data-swm-theme",dark?"dark":"light");document.documentElement.setAttribute("data-swm-theme-pref",t)}catch(e){}</script>`;
  return `<!doctype html><html lang="es" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escH(title)} — Spanish with Mo</title><meta name="robots" content="noindex,nofollow">${prefs}${headExtra}<style>
:root{--navy:#0F2744;--cream:#FAF8F3;--gold:#C99A2E;--ink:#24344a}
body{margin:0;background:var(--cream);color:var(--ink);font-family:Archivo,system-ui,sans-serif}
html[data-swm-theme=dark] body{background:#000;color:#fff}
html[data-swm-theme=dark] .ls-card{background:#111;border-color:#2b2b2b}
html[data-swm-theme=dark] .ls-steps a{background:#111;color:#fff;border-color:#fff}
html[data-swm-theme=dark] .ls-steps a[aria-current]{background:#fff;color:#000}
html[data-swm-theme=dark] .ls-crumb a{color:#fff}
.ls-top{background:#0F2744;color:#fff;padding:6px 14px;display:flex;gap:10px;align-items:center;flex-wrap:nowrap}.ls-top .ctx{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13px}.ls-wrap section h1,.ls-wrap .paso-seccion h1{font-size:clamp(21px,5.5vw,27px)!important;line-height:1.2}.ls-wrap section h2{font-size:clamp(18px,5vw,22px)}.ls-top .ctx{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13px}.ls-wrap>section h1,.ls-wrap>.paso-seccion h1{font-size:clamp(21px,5.5vw,27px);line-height:1.2}.ls-wrap>section h2,.ls-wrap>.paso-seccion h2{font-size:clamp(18px,5vw,22px)}
.ls-top a{color:#fff;text-decoration:none;font-weight:800;display:inline-flex;align-items:center;gap:10px;min-height:44px}
.ls-top img{width:40px;height:40px;object-fit:contain}
.ls-top .ctx{opacity:.85;font-weight:600}
.ls-theme{margin-inline-start:auto;min-height:44px;min-width:44px;border:2px solid var(--gold);background:transparent;color:#fff;border-radius:999px;font-weight:800;cursor:pointer;padding:8px 14px}
.ls-wrap{max-width:1080px;margin:0 auto;padding:16px 14px 40px;font-size:16px;line-height:1.6}.ls-wrap>h1{font-size:clamp(23px,6vw,30px);line-height:1.2;margin:10px 0}.ls-goal{background:#fff;border:1px solid #e3ddcf;border-inline-start:4px solid var(--gold);border-radius:12px;padding:12px 14px;margin:12px 0}.ls-goal b{color:var(--navy)}.ls-goal ol{margin:6px 0 0;padding-inline-start:20px}html[data-swm-theme=dark] .ls-goal{background:#111}html[data-swm-theme=dark] .ls-goal b{color:#E3C565}/*d31-lesson-density*/ .libro-lectura,.carta.lectura{max-width:68ch;margin-inline:auto}.parrafo-lectura{font-size:16px;line-height:1.75}.hl-vocab{background:rgba(201,154,46,.28);border-radius:4px;padding:0 2px}@media(max-width:640px){.ls-card{padding:16px}.ls-card .num{font-size:22px}.ls-steps a{padding:8px 10px;font-size:14px}}
.ls-crumb{font-size:14px;margin:0 0 8px}.ls-crumb a{color:var(--navy);font-weight:700;display:inline-flex;align-items:center;min-height:44px;padding:0 4px}
.ls-steps{display:flex;gap:8px;overflow-x:auto;padding:10px 2px;scrollbar-width:thin}
.ls-steps a{flex:0 0 auto;min-height:44px;display:inline-flex;align-items:center;padding:8px 14px;border:2px solid var(--navy);border-radius:999px;color:var(--navy);text-decoration:none;font-weight:700;background:#fff}
.ls-steps a[aria-current]{background:var(--navy);color:#fff;border-color:var(--gold)}
.ls-cards{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));margin-top:14px}.ls-card h2{font-size:20px;margin:4px 0}.ls-card p{margin:6px 0 10px}
.ls-flow{list-style:none;margin:18px 0;padding:0;display:grid;gap:10px}.ls-flow a{display:grid;grid-template-columns:52px 1fr auto;gap:12px;align-items:center;background:#fff;border:1px solid #e3ddcf;border-inline-start:4px solid #C99A2E;border-radius:14px;padding:14px 16px;color:#24344a;text-decoration:none;min-height:64px}.ls-flow .num{font-size:22px;font-weight:900;color:#8A6A1F}.ls-flow b{color:#0F2744}.ls-flow small{display:block;color:#52657A;margin-top:2px}.ls-flow-time{background:#EAF1F8;color:#0F2744;border-radius:999px;padding:4px 9px;font-size:12px;font-weight:800;white-space:nowrap}.session-material{display:flex;flex-wrap:wrap;gap:10px;align-items:center;background:#fff;border:1px solid #e3ddcf;border-radius:14px;padding:14px 16px;margin:18px 0}.session-material a{min-height:48px;display:inline-flex;align-items:center;border-radius:12px;background:#0F2744;color:#fff;padding:11px 18px;font-weight:800;text-decoration:none}.session-material button{min-height:48px;border:0;border-radius:12px;background:#0F2744;color:#fff;padding:11px 18px;font-weight:800;cursor:pointer}.session-material button:disabled{opacity:.58;cursor:progress}.session-material [role=status]{flex:1 1 240px;color:#52657A;font-size:14px}html[data-swm-theme=dark] .ls-flow a,html[data-swm-theme=dark] .session-material{background:#111;color:#fff}html[data-swm-theme=dark] .ls-flow b{color:#E3C565}@media(max-width:560px){.ls-flow a{grid-template-columns:40px 1fr}.ls-flow-time{grid-column:2;justify-self:start}}
.ls-card{background:#fff;border:1px solid #e3ddcf;border-radius:16px;padding:20px}
.ls-card .num{font-size:24px;font-weight:900;color:#8A6A1F}
.ls-card a{display:inline-flex;min-height:44px;align-items:center;background:var(--navy);color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none;font-weight:800}
.ls-nav{display:flex;gap:12px;justify-content:space-between;flex-wrap:wrap;margin-top:36px}
.ls-nav a{min-height:48px;display:inline-flex;align-items:center;padding:10px 20px;border-radius:999px;background:var(--navy);color:#fff;text-decoration:none;font-weight:800;border:2px solid var(--gold)}
.ls-nav a.ghost{background:#fff;color:var(--navy)}
a:focus-visible,button:focus-visible{outline:3px solid var(--navy);outline-offset:3px}
[dir=rtl] .ls-arrow{display:inline-block;transform:scaleX(-1)}
section.paso,.paso-seccion{display:block!important;visibility:visible!important}
img{max-width:100%}.ls-img-fallback{border:2px dashed var(--gold);border-radius:12px;padding:18px;background:#fff;color:var(--navy);font-weight:700}.ls-edu button{min-height:44px;border-radius:999px;border:2px solid var(--navy);background:#fff;color:var(--navy);font-weight:800;padding:8px 14px;cursor:pointer}
.ls-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}.ls-tools button,.ls-tools a{min-height:44px;display:inline-flex;align-items:center;padding:8px 14px;border-radius:999px;border:2px solid #0F2744;background:#fff;color:#0F2744;font-weight:800;text-decoration:none;cursor:pointer;font:inherit}.ls-tools button[aria-pressed=true]{background:#C99A2E;border-color:#C99A2E;color:#0F2744}.ls-tools [role=status]{font-size:13px;color:#52657A}body.presentando .ls-crumb,body.presentando .ls-steps,body.presentando .ls-goal,body.presentando .ls-top,body.presentando .ls-tools>*:not(#lsPresentar):not(#lsToolsEstado){display:none}body.ls-arabe-on .arabe,body.ls-arabe-on .apoyo-arabe,body.ls-arabe-on .modo-arabe{display:block!important}.ls-panel{flex:1 1 100%;border:2px solid #0F2744;border-radius:14px;background:#FAF8F3;padding:0 14px}.ls-panel summary{min-height:44px;display:flex;align-items:center;font-weight:800;cursor:pointer}.ls-panel ul{margin:0 0 14px;padding-inline-start:20px}.ls-panel a{color:#0F2744;font-weight:800}@media(max-width:640px){.ls-top{flex-wrap:wrap}.ls-top .ctx{order:3;flex:1 1 100%}.ls-tools button,.ls-tools a{flex:1 1 auto;justify-content:center}}@media(max-width:640px){.ls-nav a{flex:1 1 0;justify-content:center;text-align:center}}
</style><link rel="stylesheet" href="/assets/swm-design-system.css?v=20270102-d801"></head><body>${body}<script src="/assets/swm-session-catalog.js?v=20261230-d51"></script><script src="/assets/swm-activity.js" defer></script><script>document.getElementById("lsTheme").addEventListener("click",function(){var cur=document.documentElement.getAttribute("data-swm-theme-pref")||"system";var next=cur==="system"?"light":cur==="light"?"dark":"system";var dark=next==="dark"||(next==="system"&&window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.setAttribute("data-swm-theme",dark?"dark":"light");document.documentElement.setAttribute("data-swm-theme-pref",next);try{localStorage.setItem("swm_theme",next)}catch(e){}})</script>${imageFallbackScript()}</body></html>`;
}

// D49 closure: extraction controls restored in the lesson shell itself.
// Presentar/Panel/بالعربي/Libro were in the original header/theme layer
// stripped during section extraction; this reuses existing destinations
// and the single session-material PDF owner, no parallel system.
function lessonTools(sn,slug,name,sec){
 return `<nav class="ls-tools" aria-label="Herramientas de la sesión"><button type="button" id="lsPresentar" aria-pressed="false">Presentar</button><button type="button" id="lsArabe" aria-pressed="false" lang="ar">بالعربي</button><a href="/sesiones/b1/b1-1/0${sn}/libro/">Libro de estudio</a><a href="/sesiones/b1/b1-1/0${sn}/libro/libro.pdf" download>Descargar libro PDF</a><span role="status" aria-live="polite" id="lsToolsEstado"></span><details class="ls-panel" id="lsPanel"><summary>Panel · Tu sesión</summary><ul><li>Sesión actual: <b>B1.1 · Sesión ${sn} · ${escH(name)}</b></li><li>Paso actual: <b>0${sec} · ${SECTIONS[sec-1][1]}</b></li><li><a href="/sesiones/b1/b1-1/0${sn}/">Ver la ruta completa de la sesión</a></li><li><a href="/sesiones/">Volver a Mis sesiones</a></li></ul></details></nav><script src="/assets/swm-lesson-tools.js?v=20261230-d60" defer></script>`;
}

function stripAssessmentAnswers(html){
  // D60: Arabic helps (details.ar-det, summary بالعربي) are NOT answer
  // keys; the old .resp sweep deleted all 111 of them in S08. Protect
  // them verbatim while keys/models/retro/data-* are stripped below.
  const arabicHelps=[];
  let out=String(html||"").replace(/<details\b[^>]*class="[^"]*\bar-det\b[^"]*"[^>]*>[\s\S]*?<\/details\s*>/gi,(m)=>{arabicHelps.push(m);return `<!--swm-ar-det-${arabicHelps.length-1}-->`;}),prev;
  do{prev=out;
    out=out.replace(/<details\b[^>]*class="[^"]*\bresp\b[^"]*"[^>]*>[\s\S]*?<\/details\s*>/gi," ");
    out=out.replace(/<details\b[^>]*>\s*<summary\b[^>]*>\s*Ver opciones[\s\S]*?<\/summary>([\s\S]*?)<\/details\s*>/gi,(m,inner)=>inner.replace(/<([a-z][\w-]*)\b[^>]*class="[^"]*\bretro\b[^"]*"[^>]*>[\s\S]*?<\/\1\s*>/gi," "));
    out=out.replace(/<details\b[^>]*>\s*<summary\b[^>]*>\s*(?:Ver respuesta|Ver la forma|Ver la frase)[\s\S]*?<\/details\s*>/gi," ");
    out=out.replace(/<([a-z][\w-]*)\b[^>]*class="[^"]*\bpv-respuesta\b[^"]*"[^>]*>[\s\S]*?<\/\1\s*>/gi," ");
  }while(out!==prev);
  out=out.replace(/\sdata-(?:ok|opcion)="[^"]*"/gi,"");
  return out.replace(/<!--swm-ar-det-(\d+)-->/g,(m,i)=>arabicHelps[+i]||" ");
}
async function lessonPage(request,env,path,staffFull=false){
  const m=path.match(/^\/sesiones\/b1\/b1-1\/0([1-8])\/(?:(0[1-7])-[a-z-]+\/)?$/);
  if(!m)return null;
  const sn=+m[1],[slug,name]=LESSONS[sn-1];
  const crumb=`<p class="ls-crumb"><a href="/niveles/">Niveles</a> › <a href="/unidades/">B1.1</a> › <a href="/sesiones/b1/b1-1/">Sesiones</a> › Sesión ${sn}</p>`;
  const top=`<header class="ls-top"><a href="/"><img src="/assets/logo-mo.png" alt="">Spanish with Mo</a><span class="ctx">B1.1 · Sesión ${sn} · ${escH(name)}</span><a href="/sesiones/" style="margin-inline-start:auto">Salir a Mis sesiones</a><button class="ls-theme" id="lsTheme" type="button" aria-label="Cambiar tema claro u oscuro">◐</button></header>`;
  const hdrs={"content-type":"text/html; charset=utf-8","cache-control":"private, no-store","vary":"Cookie","x-robots-tag":"noindex, nofollow","x-content-type-options":"nosniff","referrer-policy":"same-origin"};
  if(!m[2]){
    const minutes=[15,30,15,20,25,10,5];
    const cards=SECTIONS.map((s,i)=>`<li><a href="/sesiones/b1/b1-1/0${sn}/${s[0]}/" aria-label="Abrir 0${i+1} ${s[1]}, ${minutes[i]} minutos"><span class="num">0${i+1}</span><span><b>${s[1]}</b><small>${s[2]}</small></span><span class="ls-flow-time">${minutes[i]} min</span></a></li>`).join("");
    const body=`${top}<main class="ls-wrap">${crumb}<h1>Sesión ${sn} · ${escH(name)}</h1><p>Tu ruta de hoy: 7 pasos en 120 minutos, de la escucha a hablar. Cada sección es su propia página.</p><ol class="ls-flow" aria-label="Ruta de aprendizaje de la sesión, 120 minutos">${cards}</ol><div class="session-material"><a class="ls-mode-book" href="/sesiones/b1/b1-1/0${sn}/libro/">Libro de estudio · repasar después de clase</a><a href="/sesiones/b1/b1-1/0${sn}/libro/libro.pdf" download>Descargar libro PDF (A4)</a><span role="status">En clase = sesión en vivo con tu profesor. Libro = tu libro para estudiar solo, en el móvil o impreso, sin respuestas.</span></div></main>`;
    return new Response(lessonShell(`Sesión ${sn} · ${name}`,body),{headers:hdrs});
  }
  const sec=+m[2][1];
  const src=await env.ASSETS.fetch(new Request(new URL(`/es/clase/${slug}/`,request.url)));
  if(!src.ok)return new Response(lessonShell("Sección pendiente",`${top}<main class="ls-wrap">${crumb}<h1>0${sec} ${SECTIONS[sec-1][1]}</h1><p>Esta sección está pendiente de contenido aprobado. No hay contenido inventado.</p><p><a href="/sesiones/b1/b1-1/0${sn}/">← Volver a la sesión</a></p></main>`),{status:503,headers:hdrs});
  const html=await src.text();
  let section=extractSection(html,sec);
  if(sec===1&&section)section=extractPaso0(html)+section;
  if(!section)return new Response(lessonShell("Sección pendiente",`${top}<main class="ls-wrap">${crumb}<h1>0${sec} ${SECTIONS[sec-1][1]}</h1><p>Esta sección está pendiente de contenido aprobado. No hay contenido inventado.</p><p><a href="/sesiones/b1/b1-1/0${sn}/">← Volver a la sesión</a></p></main>`),{status:503,headers:hdrs});
  // relative media (audio-historia.mp3 etc.) must resolve to the gated source dir
  section=section.replace(/(src|href)="(?!https?:|\/|#|data:|mailto:)([^"]+)"/g,`$1="/es/clase/${slug}/$2"`);
  let head=(html.match(/<head[^>]*>([\s\S]*?)<\/head>/i)||[])[1]||"";
  head=head.replace(/<title>[\s\S]*?<\/title>/i,"").replace(/<script[^>]*(?:session-router|swm-session-shell|swm-theme)[^>]*><\/script>/gi,"");
  const bodyHtml=(html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)||[])[1]||"";
  let scripts=[...bodyHtml.matchAll(/<script(?![^>]*(?:session-router|swm-session-shell|swm-theme))[^>]*>[\s\S]*?<\/script>/gi)].map(x=>x[0]).join("\n");
  // D57: Sesión 8 is assessment. Student HTML must not carry answer
  // keys/models one click away; teacher/owner keep the full source.
  if(sn===8&&!staffFull){section=stripAssessmentAnswers(section);
    if(sec===5||sec===6)scripts="";}
  const prev=sec>1?`<a href="/sesiones/b1/b1-1/0${sn}/${SECTIONS[sec-2][0]}/"><span class="ls-arrow" aria-hidden="true">←</span> Anterior: 0${sec-1} ${SECTIONS[sec-2][1]}</a>`:`<a class="ghost" href="/sesiones/b1/b1-1/0${sn}/"><span class="ls-arrow" aria-hidden="true">←</span> Volver a la sesión</a>`;
  const next=sec<7?`<a href="/sesiones/b1/b1-1/0${sn}/${SECTIONS[sec][0]}/">Siguiente: 0${sec+1} ${SECTIONS[sec][1]} <span class="ls-arrow" aria-hidden="true">→</span></a>`:`<a href="/sesiones/b1/b1-1/0${sn}/">Fin de la sesión · Volver <span class="ls-arrow" aria-hidden="true">→</span></a>`;
  const rewrite=`<script>(function(){var base="/sesiones/b1/b1-1/0${sn}/";var routes=${JSON.stringify(SECTIONS.map(s=>s[0]))};document.querySelectorAll('a[href^="#"]').forEach(function(a){var h=a.getAttribute("href");var m=h.match(/^#s([1-7])$/)||h.match(/^#\\/0([1-7])-/);if(m)a.setAttribute("href",base+routes[+m[1]-1]+"/")})})();</script>`;
  const guard=`<script>(function(){var g=document.getElementById.bind(document);document.getElementById=function(id){var e=g(id);if(e)return e;var d=document.createElement(/pizarra|board|canvas/i.test(id)?"canvas":"div");d.id=id;d.hidden=true;d.setAttribute("aria-hidden","true");(document.body||document.documentElement).appendChild(d);return d}})();</script>`;
  const body=`${top}<main class="ls-wrap">${crumb}${stepsNav(sn,sec-1)}${lessonTools(sn,slug,name,sec)}<h1>0${sec} · ${SECTIONS[sec-1][1]}</h1>${sec===4?"":goalStrip(sec)+educationStrip(sec,sn)}${section}<nav class="ls-nav" aria-label="Anterior y siguiente">${prev}${next}</nav></main>${guard}${scripts}${rewrite}`;
  return new Response(lessonShell(`Sesión ${sn} · 0${sec} ${SECTIONS[sec-1][1]}`,body,head),{headers:hdrs});
}

export default {
  async scheduled(event, env, ctx) {
    // Cron diario: borra audios de más de 40 días aunque nadie entre.
    ctx.waitUntil(cleanupExpiredAudio(env));
  },
  async fetch(request, env) {
    const url = new URL(request.url);
    // Handler de Firebase Auth en el MISMO dominio del sitio (solución
    // oficial): con authDomain en firebaseapp.com, Chrome bloquea el
    // almacenamiento de terceros y la página de Google queda en blanco
    // (popup y redirect). Se sirve /__/auth/* desde el proyecto Firebase
    // a través de este Worker; el navegador lo ve como mismo origen.
    if (url.pathname.startsWith("/__/auth/") ||
        url.pathname.startsWith("/__/firebase/")) {
      const target = "https://spanish-with-mo.firebaseapp.com" +
        url.pathname + url.search;
      const init = { method: request.method, headers: request.headers,
        redirect: "manual" };
      if (request.method !== "GET" && request.method !== "HEAD")
        init.body = await request.arrayBuffer();
      try {
        const r = await fetch(target, init);
        const out = new Response(r.body, r);
        out.headers.set("cache-control", "no-store");
        return out;
      } catch (e) {
        return new Response(
          "<!doctype html><html lang=\"es\"><meta charset=\"utf-8\">" +
          "<title>Spanish with Mo · Acceso</title>" +
          "<body style=\"font-family:system-ui,sans-serif;padding:32px;color:#0F2744\">" +
          "<h1>No se pudo abrir Google</h1>" +
          "<p>El servicio de acceso de Google no respondió. " +
          "Vuelve y entra con tu correo y contraseña, que funciona igual.</p>" +
          "<p><a href=\"/login/\">Volver a Entrar</a></p></body></html>",
          { status: 502, headers: { "content-type": "text/html; charset=utf-8",
            "cache-control": "no-store" } });
      }
    }
    if (url.pathname.startsWith("/api/")) {
      try { return await api(request, env, url); }
      catch (e) { await track(env, "error",
          url.pathname.split("/").slice(0, 3).join("/"));
        return json({ ok: false, error: "500: error interno; inténtalo otra vez" }, 500); }
    }
    const media = (request.method==="GET"||request.method==="HEAD") ? swmMediaResponse(url.pathname) : null;
    if (media) return media;
    const kind = protectedKind(url.pathname);
    if (kind) {
      try { return await protectedAsset(request, env, url, kind); }
      catch (e) { return gatePage(request, kind, "error"); }
    }
    const res = await env.ASSETS.fetch(request);
    // Página 404 con identidad: un enlace mal escrito no debe terminar en
    // el 404 pelado de Assets. Solo navegación HTML (GET/HEAD); la API ya
    // respondió JSON arriba y las rutas protegidas pasaron por su puerta.
    if (res.status === 404 &&
        (request.method === "GET" || request.method === "HEAD")) {
      const accept = request.headers.get("accept") || "";
      if (accept.includes("text/html") ||
          !/\.[a-z0-9]+$/i.test(url.pathname)) {
        const page = await env.ASSETS.fetch(new URL("/404.html", url));
        if (page.ok) {
          return new Response(
            request.method === "HEAD" ? null : page.body,
            { status: 404, headers: {
              "content-type": "text/html; charset=utf-8",
              "cache-control": "no-store, no-cache, must-revalidate",
              "x-swm-build": "v3-20261228" } });
        }
      }
    }
    const out = new Response(res.body, res);
    out.headers.set("x-swm-build", "v3-20261228");
    out.headers.set("x-content-type-options", "nosniff");
    out.headers.set("referrer-policy", "same-origin");
    const ct = out.headers.get("content-type") || "";
    if (ct.includes("text/html") || url.pathname.endsWith("/") || !/\.[a-z0-9]+$/i.test(url.pathname)) {
      out.headers.set("cache-control", "no-store, no-cache, must-revalidate");
    } else if (/\.(css|js|json|webmanifest)$/i.test(url.pathname)) {
      out.headers.set("cache-control", "no-cache, must-revalidate");
    }
    return out;
  },
};
