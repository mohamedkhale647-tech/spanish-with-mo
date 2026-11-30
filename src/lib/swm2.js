// Phase 2 data layer: groups, jobs, my group. DEMO (VITE_PREVIEW) = localStorage only, seeded with labelled demo data.
import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc, updateDoc, getDocs, collection, addDoc, deleteDoc, arrayUnion, increment, serverTimestamp } from "firebase/firestore";
import { DEMO } from "@/lib/swm";
import { setOwnerPrice } from "@/lib/content";
import { groupZoom } from "@/lib/zoom";

const ls = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const lsSet = (k, v) => localStorage.setItem(k, JSON.stringify(v));
export const LEVELS4 = ["A1.1", "A1.2", "A1.3", "A2.1", "A2.2", "A2.3", "B1.1", "B1.2", "B1.3"];
const dayStr = (off) => { const d = new Date(Date.now() + off * 864e5); return d.toISOString().slice(0, 10); };

const demoGroups = () => ls("swm_demo_groups", [{ id: "g-b1", name: "Grupo B1 (DEMO)", level: "B1", days: "Sáb y Dom", time: "14:00", zoom: "", seats: 8, startDate: "2026-12-05", task: "EJEMPLO: escribe 5 frases con 'si tuviera...'", members: ["MO-0001"] }]);
const demoStudents = () => ls("swm_demo_students", [{ id: "s1", sid: "MO-0001", name: "Ahmed (DEMO)", level: "B1", gid: "g-b1" }, { id: "s2", sid: "MO-0002", name: "Sara (DEMO)", level: "B1", gid: "" }, { id: "s3", sid: "MO-0003", name: "Omar (DEMO)", level: "A2", gid: "" }]);

export async function listGroups() {
  if (DEMO) return demoGroups();
  return (await getDocs(collection(db, "groups"))).docs.map((d) => ({ id: d.id, ...d.data() }));
}
export const WEEKDAYS = [[0, "Sun"], [1, "Mon"], [2, "Tue"], [3, "Wed"], [4, "Thu"], [5, "Fri"], [6, "Sat"]];
export async function createGroup(g) {
  const daysArr = (g.daysArr || []).map(Number).filter((n) => n >= 0 && n <= 6);
  const dtxt = daysArr.map((n) => WEEKDAYS[n][1]).join(" + ");
  const rec = { name: String(g.name).slice(0, 60), level: g.level, days: dtxt, daysArr, time: String(g.time).slice(0, 5), zoom: /^https:\/\//.test(g.zoom) ? g.zoom.slice(0, 300) : "", seats: Math.max(1, Math.min(50, +g.seats || 8)), startDate: g.startDate || "", task: String(g.task || "").slice(0, 300), members: [] };
  let id;
  if (DEMO) { const a = demoGroups(); id = "g" + Date.now(); a.push({ ...rec, id }); lsSet("swm_demo_groups", a); }
  else {
    const ref = await addDoc(collection(db, "groups"), { ...rec, createdAt: serverTimestamp() }); id = ref.id;
    await setDoc(doc(db, "public_groups", id), { level: rec.level, startDate: rec.startDate, days: dtxt, daysArr, time: rec.time, seats: rec.seats, booked: 0, active: true });
  }
  if (g.price !== "" && g.price != null && !isNaN(Number(g.price))) await setOwnerPrice("group-" + id, g.price);
  return id;
}
export async function listStudents() {
  if (DEMO) return demoStudents();
  return (await getDocs(collection(db, "allowed_students"))).docs.map((d) => ({ id: d.id, sid: d.id, ...d.data() }));
}
export async function addToGroup(group, student) {
  if ((group.members || []).length >= group.seats) throw new Error("full");
  if (DEMO) { lsSet("swm_demo_groups", demoGroups().map((g) => (g.id === group.id ? { ...g, members: [...new Set([...(g.members || []), student.sid])] } : g))); lsSet("swm_demo_students", demoStudents().map((s) => (s.id === student.id ? { ...s, gid: group.id } : s))); return; }
  await updateDoc(doc(db, "groups", group.id), { members: arrayUnion(student.sid) });
  await updateDoc(doc(db, "public_groups", group.id), { booked: increment(1) }).catch(() => {});
}
// The student's own group, found through his access code (gid). Demo: Ahmed in the demo group, day 12.
export async function getMyGroup(profile) {
  if (DEMO) { const g = demoGroups()[0]; return { ...g, startDate: dayStr(-11), name: "Grupo B1 (DEMO)" }; }
  if (!profile?.group) return null;
  return { id: "", name: (profile.level || "") + " · Grupo " + profile.group, days: "", time: "", zoom: groupZoom(profile.group), startDate: "", task: "" };
}
export const dayOf = (startDate) => { if (!startDate) return 0; const d = Math.floor((new Date(new Date().toDateString()) - new Date(startDate + "T00:00:00")) / 864e5) + 1; return d; };

const demoJobs = () => ls("swm_demo_jobs", [{ id: "j1", title: "Call Center (Cairo)", text: "DEMO: se busca personal con español B1.", city: "El Cairo" }, { id: "j2", title: "Turismo (Hurghada)", text: "DEMO: guía y recepción con español.", city: "Hurghada" }]);
export async function listJobs() {
  if (DEMO) return demoJobs();
  try { return (await getDocs(collection(db, "jobs"))).docs.map((d) => ({ id: d.id, ...d.data() })); } catch { return []; }
}
export async function addJob(j) {
  const rec = { title: String(j.title).slice(0, 80), city: String(j.city || "").slice(0, 60), text: String(j.text || "").slice(0, 400) };
  if (DEMO) { lsSet("swm_demo_jobs", [...demoJobs(), { ...rec, id: "j" + Date.now() }]); return; }
  await addDoc(collection(db, "jobs"), { ...rec, createdAt: serverTimestamp() });
}
export async function removeJob(id) {
  if (DEMO) { lsSet("swm_demo_jobs", demoJobs().filter((x) => x.id !== id)); return; }
  await deleteDoc(doc(db, "jobs", id));
}

export const PAY_LABELS = [];
export async function setPayLabel() {}

export async function getMyAccount(profile) {
  if (DEMO) return { sid: "demo@gmail.com", level: "B1.1", pay: "" };
  return profile ? { sid: profile.email || "", level: profile.level, pay: "" } : null;
}
