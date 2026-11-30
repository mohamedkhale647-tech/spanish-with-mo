// Phase 1 data layer: teacher settings, signup requests, code generation.
// DEMO (VITE_PREVIEW) uses localStorage only. Real mode uses Firestore: settings/public, signup_requests/{uid}, lk.
import { auth, db } from "@/lib/firebase";
import { signInAnonymously } from "firebase/auth";
import { doc, getDoc, setDoc, getDocs, collection, writeBatch, updateDoc, serverTimestamp } from "firebase/firestore";

export const DEMO = !!import.meta.env.VITE_PREVIEW;
const ls = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const lsSet = (k, v) => localStorage.setItem(k, JSON.stringify(v));

export const COUNTRIES = ["Egipto", "Arabia Saudita", "Marruecos", "Argelia", "Emiratos Árabes Unidos", "Túnez", "Jordania", "Kuwait", "Catar", "Omán", "Baréin", "Líbano", "Irak", "Libia", "Sudán", "Palestina", "Siria", "Yemen", "Otro"];

import { CONTACT } from "@/lib/contact";
export async function getSettings() {
  const s = await getSettings0();
  return { ...s, instagram: s.instagram || CONTACT.instagramUrl, email: s.email || CONTACT.email, whatsapp: s.whatsapp || s.phone || CONTACT.whatsappNumber, communityLink: s.communityLink || CONTACT.communityLink };
}
async function getSettings0() {
  if (DEMO) return ls("swm_demo_settings", { whatsapp: "", instagram: "" });
  try { const s = await getDoc(doc(db, "settings", "public")); return s.exists() ? s.data() : {}; } catch { return {}; }
}
export async function saveSettings(v) {
  const clean = { whatsapp: String(v.whatsapp || "").replace(/\D/g, "").slice(0, 20), instagram: String(v.instagram || "").trim().slice(0, 200), email: CONTACT.email, communityLink: /^https:\/\/chat\.whatsapp\.com\//.test(String(v.communityLink || "").trim()) ? String(v.communityLink).trim().slice(0, 200) : "" };
  if (DEMO) { lsSet("swm_demo_settings", clean); return; }
  await setDoc(doc(db, "settings", "public"), clean);
}

export async function submitRequest(r) {
  const rec = { name: r.name.trim().slice(0, 80), email: r.email.trim().toLowerCase().slice(0, 120), whatsapp: String(r.whatsapp).replace(/[^\d+]/g, "").slice(0, 20), country: r.country, age: Math.max(5, Math.min(99, parseInt(r.age, 10) || 0)) || null, level: r.level, score: r.score ?? null, plan: String(r.plan || "").slice(0, 20), status: "pending" };
  if (DEMO) { const all = ls("swm_demo_requests", []); all.unshift({ ...rec, id: "demo" + Date.now(), createdAt: new Date().toISOString() }); lsSet("swm_demo_requests", all); const wl = ls("swm_demo_waitlist", []); wl.unshift({ id: "demo" + Date.now(), name: rec.name, whatsapp: rec.whatsapp, email: rec.email, level: rec.level, score: rec.score, plan: rec.plan, createdAt: new Date().toISOString() }); lsSet("swm_demo_waitlist", wl); return; }
  let u = auth.currentUser; if (!u) u = (await signInAnonymously(auth)).user;
  await setDoc(doc(db, "signup_requests", u.uid), { ...rec, createdAt: serverTimestamp() });
  // Waitlist copy: owner-only read (rules v14.2). Same anonymous uid, create-only.
  await setDoc(doc(db, "waitlist", u.uid), { name: rec.name, whatsapp: rec.whatsapp, email: rec.email, level: rec.level, score: rec.score ?? 0, plan: rec.plan, createdAt: serverTimestamp() });
}
export async function listWaitlist() {
  if (DEMO) return ls("swm_demo_waitlist", []);
  const s = await getDocs(collection(db, "waitlist"));
  return s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
}
export async function listRequests() {
  if (DEMO) return ls("swm_demo_requests", []);
  const s = await getDocs(collection(db, "signup_requests"));
  return s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
}

const AL = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const rs = (n) => Array.from(crypto.getRandomValues(new Uint32Array(n)), (v) => AL[v % AL.length]).join("");
const sha = async (s) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))), (x) => x.toString(16).padStart(2, "0")).join("");
export const newCode = () => "MO-" + rs(4) + "-" + rs(4);

// Google student allowlist (rules v14.4): allowed_students/{lowercase gmail}. Owner only (rules). Needs v14.4 published.
export const GOOGLE_GROUPS = [["B1.1", "A"], ["B1.1", "B"], ["B1.1", "C"], ["B1.2", "A"], ["B1.2", "B"], ["B2", "A"], ["B2", "B"], ["A2", "A"], ["A2", "B"], ["A1", "A"], ["A1", "B"]];
export const GOOGLE_LEVELS = ["A1", "A1.1", "A1.2", "A1.3", "A2", "A2.1", "A2.2", "A2.3", "B1.1", "B1.2", "B1.3", "B2"];
export async function allowGoogleStudent({ name, email, level = "B1.1", group = "A", groupLevel }) {
  const e = String(email || "").trim().toLowerCase();
  if (!/^[^@\s]+@gmail\.com$/.test(e)) throw { code: "notgmail" };
  const g = String(group || "").trim().toUpperCase().slice(0, 1);
  if (!g || !GOOGLE_LEVELS.includes(level)) throw { code: "badgroup" };
  if (DEMO) { const a = ls("swm_demo_allowed", []).filter((x) => x.id !== e); a.push({ id: e, name: String(name || "").trim(), level, group: g, groupLabel: (groupLevel || level) + " Grupo " + g, active: true }); lsSet("swm_demo_allowed", a); return { email: e }; }
  await setDoc(doc(db, "allowed_students", e), { name: String(name || "").replace(/\s+/g, " ").trim().slice(0, 60), level, group: g, groupLabel: (groupLevel || level) + " Grupo " + g, active: true, createdAt: serverTimestamp() });
  return { email: e };
}
export async function setGoogleStudentActive(email, active) {
  if (DEMO) return;
  await updateDoc(doc(db, "allowed_students", String(email).toLowerCase()), { active: !!active });
}
export async function listGoogleStudents() {
  if (DEMO) return ls("swm_demo_allowed", []);
  return (await getDocs(collection(db, "allowed_students"))).docs.map((d) => ({ id: d.id, ...d.data() }));
}
