// Live classroom data layer.
// Real mode: Firestore  live_rooms/{room}  (+ subcollections strokes, answers, hands). Needs rules v14.6 (NOT published, the owner publishes).
// Demo mode (VITE_PREVIEW): one localStorage store shared by the tabs of THIS browser only. Nothing leaves the device.
import { collection, doc, onSnapshot, orderBy, query, setDoc, deleteDoc, getDocs, writeBatch, updateDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { getAuthState } from "@/lib/AuthContext";

export const DEMO = !!import.meta.env.VITE_PREVIEW;
export const ROOM_DEFAULT = { penAll: false, writers: [], answersOn: false, askUid: "", askName: "", speakUid: "", speakName: "" };
export const ANSWER_KINDS = ["Hipótesis", "Ticket de salida", "Ejercicio"];
// Dark board (#0F1A2E). Colour ids are the same in the app and in the Firestore rules.
export const BOARD_BG = "#0F1A2E";
export const COLORS = { white: "#FFFFFF", gold: "#C9A227", lightBlue: "#7FB3FF", lightGreen: "#8FE388", lightRed: "#FF8A8A" };
export const PALETTE = ["white", "gold", "lightBlue", "lightGreen", "lightRed"];
export const FLUSH_MS = 500; // strokes are sent in batches, not per point
export const MAX_H = 12000; // logical height cap of the infinite board (about 17 screens)
export const WIDTHS = { thin: 3, medium: 6, thick: 12 };
export const ERASER_W = 40;
export const MAX_PTS = 300; // numbers per chunk (150 points)

export function whoAmI() {
  const st = getAuthState();
  const uid = DEMO ? st.user?.id : auth.currentUser?.uid;
  const name = String(st.profile?.name || st.user?.full_name || "").slice(0, 60) || "Alumno";
  return { uid: uid || "", name: st.user?.role === "admin" ? "Profesor" : name, teacher: st.user?.role === "admin" };
}
export const roomOf = (group) => "g" + (String(group || "A").trim().toUpperCase().slice(-1) || "A");
export const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

// ---------------- demo store ----------------
const SK = "swm_live_demo_v1";
const lst = new Set();
const dread = () => { try { return JSON.parse(localStorage.getItem(SK)) || {}; } catch { return {}; } };
const dget = (room) => { const s = dread(); return s[room] || { room: { ...ROOM_DEFAULT }, strokes: [], answers: [], hands: {} }; };
const dset = (room, v) => { const s = dread(); s[room] = v; localStorage.setItem(SK, JSON.stringify(s)); lst.forEach((f) => f()); };
if (DEMO && typeof window !== "undefined") window.addEventListener("storage", (e) => { if (e.key === SK) lst.forEach((f) => f()); });
const dsub = (fn) => { lst.add(fn); fn(); return () => lst.delete(fn); };

// ---------------- room doc (teacher controls) ----------------
export function subscribeRoom(room, cb, onErr) {
  if (DEMO) return dsub(() => cb({ ...ROOM_DEFAULT, ...dget(room).room }));
  return onSnapshot(doc(db, "live_rooms", room), (s) => cb({ ...ROOM_DEFAULT, ...(s.exists() ? s.data() : {}) }), (e) => onErr && onErr(e));
}
export async function patchRoom(room, patch) {
  if (DEMO) { const v = dget(room); v.room = { ...ROOM_DEFAULT, ...v.room, ...patch }; dset(room, v); return; }
  await setDoc(doc(db, "live_rooms", room), patch, { merge: true });
}

// ---------------- strokes (batched chunks) ----------------
// A chunk = {id, g (stroke group), uid, name, tool, color, w, pts:[x,y,x,y...] (0..1000 x, 0..700 y), t}. Sent every ~0.5 s while drawing, not per point.
export function subscribeStrokes(room, cb, onErr) {
  if (DEMO) { let seen = new Set(), first = true; return dsub(() => { const all = dget(room).strokes.slice().sort((a, b) => a.t - b.t); const ids = new Set(all.map((x) => x.id)); const removed = [...seen].some((i) => !ids.has(i)); const added = all.filter((x) => !seen.has(x.id)); seen = ids; cb({ docs: all, added, reset: removed || first }); first = false; }); }
  let first = true;
  return onSnapshot(query(collection(db, "live_rooms", room, "strokes"), orderBy("t")), (snap) => {
    const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const removed = snap.docChanges().some((c) => c.type === "removed");
    const added = snap.docChanges().filter((c) => c.type === "added").map((c) => ({ id: c.doc.id, ...c.doc.data() }));
    cb({ docs, added, reset: first || removed }); first = false;
  }, (e) => onErr && onErr(e));
}
export async function addStroke(room, s) {
  if (DEMO) { const v = dget(room); v.strokes.push(s); dset(room, v); return; }
  const { id, ...rest } = s; await setDoc(doc(db, "live_rooms", room, "strokes", id), rest);
}
export async function deleteStrokes(room, ids) {
  if (!ids.length) return;
  if (DEMO) { const v = dget(room); v.strokes = v.strokes.filter((x) => !ids.includes(x.id)); dset(room, v); return; }
  for (let i = 0; i < ids.length; i += 400) { const b = writeBatch(db); ids.slice(i, i + 400).forEach((id) => b.delete(doc(db, "live_rooms", room, "strokes", id))); await b.commit(); }
}
export async function clearStrokes(room) {
  if (DEMO) { const v = dget(room); v.strokes = []; dset(room, v); return; }
  const snap = await getDocs(collection(db, "live_rooms", room, "strokes"));
  await deleteStrokes(room, snap.docs.map((d) => d.id));
}

// ---------------- answers (visible to all with names, only while the teacher switch is ON) ----------------
export function subscribeAnswers(room, cb, onErr) {
  if (DEMO) return dsub(() => cb(dget(room).answers.slice().sort((a, b) => a.t - b.t)));
  return onSnapshot(query(collection(db, "live_rooms", room, "answers"), orderBy("t")), (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))), (e) => onErr && onErr(e));
}
export async function addAnswer(room, { uid, name, kind, text }) {
  const row = { uid, name: String(name).slice(0, 60), kind, text: String(text).trim().slice(0, 500), pinned: false, t: Date.now() };
  if (DEMO) { const v = dget(room); v.answers.push({ id: newId(), ...row }); dset(room, v); return; }
  await setDoc(doc(db, "live_rooms", room, "answers", newId()), row);
}
export async function pinAnswer(room, id, pinned) {
  if (DEMO) { const v = dget(room); v.answers = v.answers.map((a) => (a.id === id ? { ...a, pinned } : a)); dset(room, v); return; }
  await updateDoc(doc(db, "live_rooms", room, "answers", id), { pinned });
}

// ---------------- presence + raised hand (NOT video) ----------------
export function subscribeHands(room, cb, onErr) {
  if (DEMO) return dsub(() => cb(Object.values(dget(room).hands)));
  return onSnapshot(collection(db, "live_rooms", room, "hands"), (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))), (e) => onErr && onErr(e));
}
export async function setHand(room, uid, name, up) {
  const row = { uid, name: String(name).slice(0, 60), up: !!up, t: Date.now() };
  if (DEMO) { const v = dget(room); v.hands[uid] = { id: uid, ...row }; dset(room, v); return; }
  await setDoc(doc(db, "live_rooms", room, "hands", uid), row);
}
export async function removeHand(room, uid) {
  if (DEMO) { const v = dget(room); delete v.hands[uid]; dset(room, v); return; }
  await deleteDoc(doc(db, "live_rooms", room, "hands", uid));
}
