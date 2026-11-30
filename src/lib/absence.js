// Student absence with a reason. Real mode: Firestore collection "absences/{YYYY-MM-DD_uid}" (rules v14.5, create-only, once per day).
// Demo mode (VITE_PREVIEW): this browser only (localStorage). Nothing is sent anywhere.
import { collection, doc, getDoc, getDocs, setDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { getAuthState } from "@/lib/AuthContext";

const DEMO = !!import.meta.env.VITE_PREVIEW;
const LK = "swm_absences_demo";
const lread = () => { try { return JSON.parse(localStorage.getItem(LK)) || []; } catch { return []; } };
export const cairoDay = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
export const REASON_MIN = 3, REASON_MAX = 300;

export async function myAbsence(date = cairoDay()) {
  const st = getAuthState();
  if (DEMO) return lread().find((a) => a.date === date && a.email === String(st.user?.email || "").toLowerCase()) || null;
  const u = auth.currentUser; if (!u) return null;
  try { const s = await getDoc(doc(db, "absences", date + "_" + u.uid)); return s.exists() ? { id: s.id, ...s.data() } : null; } catch { return null; }
}

export async function sendAbsence({ reason, session, date = cairoDay() }) {
  const r = String(reason || "").trim();
  if (r.length < REASON_MIN) throw new Error("short");
  if (r.length > REASON_MAX) throw new Error("long");
  const st = getAuthState(); const p = st.profile || {};
  const email = String(st.user?.email || "").toLowerCase();
  const row = { name: String(p.name || st.user?.full_name || "").slice(0, 60), group: String(p.group || "").slice(0, 20), level: String(p.level || "").slice(0, 20), date, session: String(session || "B1.1-S04").slice(0, 20), reason: r, seen: false };
  if (DEMO) { const all = lread(); if (all.some((a) => a.date === date && a.email === email)) throw new Error("exists"); all.push({ id: date + "_demo", uid: "demo", email, ...row, at: new Date().toISOString() }); localStorage.setItem(LK, JSON.stringify(all)); return row; }
  const u = auth.currentUser; if (!u) throw new Error("auth");
  await setDoc(doc(db, "absences", date + "_" + u.uid), { uid: u.uid, email, ...row, at: serverTimestamp() });
  return row;
}

// Teacher side (rules: teachers read, only the owner can mark seen).
export async function listAbsences() {
  if (DEMO) return lread().slice().sort((a, b) => String(b.at).localeCompare(String(a.at)));
  const rows = (await getDocs(collection(db, "absences"))).docs.map((d) => ({ id: d.id, ...d.data() }));
  return rows.sort((a, b) => String(b.date).localeCompare(String(a.date)));
}
export async function markAbsenceSeen(id) {
  if (DEMO) { localStorage.setItem(LK, JSON.stringify(lread().map((a) => (a.id === id ? { ...a, seen: true } : a)))); return; }
  await updateDoc(doc(db, "absences", id), { seen: true });
}
