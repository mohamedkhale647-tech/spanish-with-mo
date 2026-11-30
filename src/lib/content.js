// Session content per sublevel. Firestore: settings/content (PUBLIC read, teacher write; prices only present while show_price is ON)
// and settings/content_private (teacher only: everything incl. hidden prices). DEMO = localStorage only.
import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { DEMO } from "@/lib/swm";

const ls = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const key = (sub, n) => `${sub}-${n}`;

// Public view: { "A1.1-1": { d: 2, t: "...", x: "...", p: 150 (only if shown) } }
export async function getPublicContent() {
  if (DEMO) return ls("swm_demo_content_public", {});
  try { const s = await getDoc(doc(db, "settings", "content")); return s.exists() ? (s.data().items || {}) : {}; } catch { return {}; }
}
// Teacher view: { "A1.1-1": { d, t, x, p, show } }
export async function getPrivateContent() {
  if (DEMO) return ls("swm_demo_content_private", {});
  try { const s = await getDoc(doc(db, "settings", "content_private")); return s.exists() ? (s.data().items || {}) : {}; } catch { return {}; }
}
// Prices: NEVER public, never in settings/content or content_private. Owner-only doc settings/owner_prices {items:{key:number}} (hidden field, visible_for_owner_only).
export async function getOwnerPrices() {
  if (DEMO) return ls("swm_demo_owner_prices", {});
  try { const s = await getDoc(doc(db, "settings", "owner_prices")); return s.exists() ? (s.data().items || {}) : {}; } catch { return {}; }
}
// rows: [{n, d, t, x, p}] for one sublevel. duration_hours defaults to 2 when empty (old sessions), so saving never fails on it.
export async function saveSub(sub, rows, owner = false) {
  const priv = await getPrivateContent();
  for (let n = 1; n <= 9; n++) delete priv[key(sub, n)];
  const prices = owner ? await getOwnerPrices() : null;
  if (owner) for (let n = 1; n <= 9; n++) delete prices[key(sub, n)];
  for (const r of rows) {
    const empty = !r.d && !r.t?.trim() && !r.x?.trim() && !r.p;
    if (empty) continue;
    let d = Number(r.d); if (!(d > 0)) d = 2;
    if (d > 12) throw new Error("duration");
    priv[key(sub, r.n)] = { d, t: String(r.t || "").trim().slice(0, 120), x: String(r.x || "").trim().slice(0, 500) };
    if (owner && r.p !== "" && r.p != null) { const p = Number(r.p); if (!(p >= 0 && p <= 1000000)) throw new Error("price"); prices[key(sub, r.n)] = p; }
  }
  const pub = {};
  for (const [k, v] of Object.entries(priv)) pub[k] = { d: v.d, t: v.t, x: v.x };
  if (DEMO) { localStorage.setItem("swm_demo_content_private", JSON.stringify(priv)); if (owner) { localStorage.setItem("swm_demo_content_public", JSON.stringify(pub)); localStorage.setItem("swm_demo_owner_prices", JSON.stringify(prices)); } return; }
  await setDoc(doc(db, "settings", "content_private"), { items: priv });
  if (owner) { await setDoc(doc(db, "settings", "owner_prices"), { items: prices }); await setDoc(doc(db, "settings", "content"), { items: pub }); }
}
export const hoursText = (d) => (d === 1 ? "1 hora" : `${String(d).replace(".", ",")} horas`);
// Totals for one sublevel: 9 sessions; hours = sum of set durations, 2 hours for sessions without a duration. No price.
export function totals(sub, items) {
  let h = 0; for (let n = 1; n <= 9; n++) h += items[key(sub, n)]?.d || 2;
  return { hours: h };
}
export const itemKey = key;

// One owner-only price (e.g. a group): merged into settings/owner_prices. Never written to public_groups or any public doc.
export async function setOwnerPrice(k, p) {
  const prices = await getOwnerPrices(); prices[k] = Number(p);
  if (DEMO) { localStorage.setItem("swm_demo_owner_prices", JSON.stringify(prices)); return; }
  await setDoc(doc(db, "settings", "owner_prices"), { items: prices });
}
