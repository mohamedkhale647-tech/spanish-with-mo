// Public group seats. Firestore: public_groups/{gid} {level,startDate,days,time,seats,booked,active}; seat_bookings/{uid} {gid,name,email,level}.
// Booking runs in ONE transaction (re-reads the counter, refuses when full, one booking per signed-in visitor); rules re-check both writes.
import { auth, db } from "@/lib/firebase";
import { signInAnonymously } from "firebase/auth";
import { collection, doc, onSnapshot, runTransaction, getDocs, serverTimestamp } from "firebase/firestore";
import { DEMO } from "@/lib/swm";

const ls = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const seed = [
  { id: "demo-a11", level: "A1.1", startDate: "2026-12-06", daysArr: [0, 2], time: "20:00", seats: 12, booked: 9, active: true },
  { id: "demo-a21", level: "A2.1", startDate: "2026-12-12", daysArr: [6, 1], time: "19:00", seats: 10, booked: 4, active: true },
  { id: "demo-b11", level: "B1.1", startDate: "2026-12-07", daysArr: [5, 0], time: "21:00", seats: 8, booked: 7, active: true },
];
const demoGet = () => ls("swm_demo_pg", seed);
export const seatsLeft = (g) => Math.max(0, (g.seats || 0) - (g.booked || 0));

// cb(list) is called now and on every change (Firestore real-time; demo polls localStorage)
export function watchGroups(cb) {
  if (DEMO) { const f = () => cb(demoGet()); f(); const t = setInterval(f, 1000); return () => clearInterval(t); }
  return onSnapshot(collection(db, "public_groups"), (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() })).filter((g) => g.active !== false)), () => cb([]));
}
export async function bookSeat(gid, p) {
  if (DEMO) {
    const all = demoGet(); const g = all.find((x) => x.id === gid); if (!g) throw new Error("gone"); if (g.booked >= g.seats) throw new Error("full");
    if (ls("swm_demo_booked", "")) throw new Error("already");
    g.booked += 1; localStorage.setItem("swm_demo_pg", JSON.stringify(all)); localStorage.setItem("swm_demo_booked", JSON.stringify(gid));
    const bk = ls("swm_demo_bookings", []); bk.push({ id: "b" + Date.now(), gid, name: p.name, email: p.email, level: p.level }); localStorage.setItem("swm_demo_bookings", JSON.stringify(bk)); return;
  }
  let u = auth.currentUser; if (!u) u = (await signInAnonymously(auth)).user;
  await runTransaction(db, async (tx) => {
    const gref = doc(db, "public_groups", gid); const g = await tx.get(gref);
    if (!g.exists()) throw new Error("gone");
    const d = g.data(); if ((d.booked || 0) >= d.seats) throw new Error("full");
    const bref = doc(db, "seat_bookings", u.uid); if ((await tx.get(bref)).exists()) throw new Error("already");
    tx.set(bref, { gid, name: String(p.name).slice(0, 79), email: String(p.email).slice(0, 119), level: p.level, createdAt: serverTimestamp() });
    tx.update(gref, { booked: (d.booked || 0) + 1 });
  });
}
export async function listBookings() {
  if (DEMO) return ls("swm_demo_bookings", []);
  return (await getDocs(collection(db, "seat_bookings"))).docs.map((d) => ({ id: d.id, ...d.data() }));
}
