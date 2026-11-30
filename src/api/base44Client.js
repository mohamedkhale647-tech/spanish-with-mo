// Same call shape as the Base44 SDK entities, backed by Firestore (collections ent_<Name>).
// If Firestore refuses (rules not published yet), data falls back to this browser only.
import { collection, doc, getDoc, getDocs, addDoc, updateDoc, deleteDoc, query, where, FieldPath } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { getAuthState } from "@/lib/AuthContext";

const lkey = (n) => "swm_ent_" + n;
const lread = (n) => { try { return JSON.parse(localStorage.getItem(lkey(n))) || []; } catch { return []; } };
const lwrite = (n, rows) => localStorage.setItem(lkey(n), JSON.stringify(rows));
const lid = () => "l" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const match = (row, q) => Object.entries(q || {}).every(([k, v]) => row[k] === v);
const denied = (e) => e && (e.code === "permission-denied" || e.code === "unauthenticated" || e.code === "failed-precondition");
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

// Student list comes from our students/{uid} profiles (created when a student claims a numeric code).
const asAccess = (d) => ({ id: d.id, email: (d.email || "").toLowerCase(), full_name: d.name, level: d.level, group: d.group, status: "active", code: d.code, sid: d.sid, phone: d.phone });
// Owner items (material, task, feedback). Audience = a student email or "level:B1.1". Students read only their own two audiences.
async function teacherItemsForMe() {
  const st = getAuthState();
  const aud = [String(st.user?.email || "").toLowerCase()];
  if (st.profile?.level) aud.push("level:" + st.profile.level);
  try {
    const parts = await Promise.all(aud.map((a) => getDocs(query(collection(db, "ent_TeacherItem"), where("audience", "==", a)))));
    return parts.flatMap((p) => p.docs.map((d) => ({ id: d.id, ...d.data() })));
  } catch (e) { if (denied(e)) return []; throw e; }
}
function accessList() {
  const all = async () => (await getDocs(collection(db, "students"))).docs.map((d) => asAccess({ id: d.id, ...d.data() }));
  return {
    list: async () => { try { return await all(); } catch (e) { if (denied(e)) return []; throw e; } },
    filter: async (q = {}) => { try { return (await all()).filter((r) => match(r, q)); } catch (e) { if (denied(e)) return []; throw e; } },
    create: async () => { throw new Error("Los alumnos se añaden con su código personal (página Student codes del sitio principal)."); },
    update: async () => { throw new Error("not-supported"); },
    delete: async () => { throw new Error("not-supported"); },
  };
}
function entity(name) {
  if (name === "AccessList" && !import.meta.env.VITE_PREVIEW) return accessList();
  const col = "ent_" + name;
  const run = async (fs, local, write = false) => {
    if (import.meta.env.VITE_PREVIEW) return local();
    try { return await fs(); } catch (e) { if (denied(e) && !write) return local(); throw e; }
  };
  return {
    list: () => name === "ClassSlot" && getAuthState().user?.role !== "admin" && getAuthState().profile ? entity("ClassSlot").filter({ group: getAuthState().profile.group, level: getAuthState().profile.level }) : name === "TeacherItem" && getAuthState().user?.role !== "admin" && !import.meta.env.VITE_PREVIEW ? teacherItemsForMe() : run(async () => (await getDocs(collection(db, col))).docs.map((d) => ({ id: d.id, ...d.data() })), async () => lread(name)),
    filter: (q = {}) => {
      const st = getAuthState();
      const qq = { ...q };
      if (st.user && st.user.role !== "admin" && name !== "LessonConfig" && name !== "Notification" && name !== "NoticeReply" && name !== "LiveQuestion" && name !== "ClassSlot") qq.created_by_id = st.user.id;
      return run(
        async () => (await getDocs(query(collection(db, col), ...Object.entries(qq).map(([k, v]) => where(k, "==", v))))).docs.map((d) => ({ id: d.id, ...d.data() })),
        async () => lread(name).filter((r) => match(r, q))
      );
    },
    create: (data) => {
      const now = new Date().toISOString();
      const row = clean({ created_date: now, updated_date: now, created_by_id: getAuthState().user?.id, ...data });
      return run(async () => ({ id: (await addDoc(collection(db, col), row)).id, ...row }), async () => { const r = { id: lid(), ...row }; lwrite(name, [...lread(name), r]); return r; }, true);
    },
    update: (id, data) => {
      const patch = clean({ ...data, updated_date: new Date().toISOString() });
      return run(async () => { await updateDoc(doc(db, col, id), patch); return { id, ...patch }; }, async () => { let out = null; lwrite(name, lread(name).map((r) => (r.id === id ? (out = { ...r, ...patch }) : r))); return out; }, true);
    },
    // Per-student hide: sets hiddenFor.<email> = true (FieldPath keeps the dots of the email address intact). Only this one key is written.
    hideFor: (id, email) => { const t = new Date().toISOString(); return run(async () => { await updateDoc(doc(db, col, id), new FieldPath("hiddenFor", email), true, "updated_date", t); return true; }, async () => { lwrite(name, lread(name).map((r) => (r.id === id ? { ...r, hiddenFor: { ...(r.hiddenFor || {}), [email]: true }, updated_date: t } : r))); return true; }, true); },
    delete: (id) => run(async () => { await deleteDoc(doc(db, col, id)); return true; }, async () => { lwrite(name, lread(name).filter((r) => r.id !== id)); return true; }, true),
  };
}
// Voice clips live in Firestore documents (no Storage, no billing). Max ~60 s, kept 40 days.
export const CLIP_DAYS = 40;
const toB64 = (blob) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(blob); });
async function uploadClip({ file, seconds }) {
  const data = await toB64(file);
  if (data.length > 800000) throw new Error("clip-too-large");
  const u = getAuthState().user;
  const row = { created_by_id: u.id, student_email: u.email, student_name: u.full_name || u.email, created_date: new Date().toISOString(), seconds: seconds || 0, data };
  if (import.meta.env.VITE_PREVIEW) { const id = lid(); localStorage.setItem("swm_clip_" + id, JSON.stringify(row)); return { file_uri: "clip:" + id }; }
  const ref = await addDoc(collection(db, "voice_clips"), row);
  return { file_uri: "clip:" + ref.id };
}
async function clipUrl({ file_uri }) {
  const id = String(file_uri).replace(/^clip:/, "");
  if (import.meta.env.VITE_PREVIEW) return { signed_url: JSON.parse(localStorage.getItem("swm_clip_" + id)).data };
  const s = await getDoc(doc(db, "voice_clips", id));
  if (!s.exists()) throw new Error("gone");
  return { signed_url: s.data().data };
}
export async function purgeOldClips() {
  const cutoff = new Date(Date.now() - CLIP_DAYS * 86400000).toISOString();
  const snap = await getDocs(query(collection(db, "voice_clips"), where("created_date", "<", cutoff)));
  await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));
  return snap.size;
}
export const base44 = {
  entities: new Proxy({}, { get: (_, name) => entity(String(name)) }),
  integrations: { Core: {
    UploadPrivateFile: uploadClip,
    CreateFileSignedUrl: clipUrl,
  } },
};
