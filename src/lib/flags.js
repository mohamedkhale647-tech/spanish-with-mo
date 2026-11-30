// Owner-controlled switches and the team list. Firestore: settings/flags (public read, owner write), team/{email} (owner write).
import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc, getDocs, collection, deleteDoc } from "firebase/firestore";
import { DEMO } from "@/lib/swm";
const ls = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
export async function getFlags() {
  if (DEMO) return ls("swm_demo_flags", { showCurriculum: false });
  try { const s = await getDoc(doc(db, "settings", "flags")); return { showCurriculum: false, ...(s.exists() ? s.data() : {}) }; } catch { return { showCurriculum: false }; }
}
export async function setCurriculum(on) {
  if (DEMO) { localStorage.setItem("swm_demo_flags", JSON.stringify({ showCurriculum: !!on })); return; }
  await setDoc(doc(db, "settings", "flags"), { showCurriculum: !!on });
}
export async function listTeam() {
  if (DEMO) return ls("swm_demo_team", []);
  return (await getDocs(collection(db, "team"))).docs.map((d) => ({ id: d.id, ...d.data() }));
}
export async function addTeacher({ name, email, groups }) {
  const e = email.trim().toLowerCase(); if (!/^\S+@\S+\.\S+$/.test(e)) throw new Error("email");
  const rec = { email: e, role: "teacher", active: true, name: String(name || "").trim().slice(0, 60), groups: String(groups || "").trim().slice(0, 60) };
  if (DEMO) { const a = ls("swm_demo_team", []).filter((x) => x.id !== e); a.push({ id: e, ...rec }); localStorage.setItem("swm_demo_team", JSON.stringify(a)); return; }
  await setDoc(doc(db, "team", e), rec);
}
export async function removeTeacher(id) {
  if (DEMO) { localStorage.setItem("swm_demo_team", JSON.stringify(ls("swm_demo_team", []).filter((x) => x.id !== id))); return; }
  await deleteDoc(doc(db, "team", id));
}
// Sensitive actions (price, delete, team, publish, curriculum switch) are for the owner only. In this app the owner is the verified owner-email teacher check (role "admin").
export const isOwner = (user) => user?.role === "admin";
