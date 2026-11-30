import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getPrivateContent, getOwnerPrices, saveSub, itemKey } from "@/lib/content";
import { LEVELS } from "@/content/sessions";
import { useAuth } from "@/lib/AuthContext";
import { DEMO } from "@/lib/swm";

export const Route = createFileRoute("/_authed/teacher/edit-sessions")({ ssr: false, head: () => ({ meta: [{ title: "Editar sesión · Spanish with Mo" }] }), component: Page });

const SUBS = LEVELS.flatMap((l) => l.subs);
const c = "mt-1 w-full rounded-xl border border-brand-line bg-white px-3 py-2.5 text-base";
function Page() {
  const { user } = useAuth();
  const [sub, setSub] = useState("A1.1"); const [all, setAll] = useState({}); const [prices, setPrices] = useState({}); const [rows, setRows] = useState([]); const [msg, setMsg] = useState(""); const [err, setErr] = useState("");
  useEffect(() => { if (user?.role === "admin") getPrivateContent().then(setAll); if (user?.role === "admin") getOwnerPrices().then(setPrices); }, [user]);
  useEffect(() => { setRows(Array.from({ length: 9 }, (_, i) => { const it = all[itemKey(sub, i + 1)] || {}; return { n: i + 1, d: it.d ?? 2, t: it.t ?? "", x: it.x ?? "", p: prices[itemKey(sub, i + 1)] ?? "" }; })); }, [sub, all, prices]);
  if (user?.role !== "admin") return <p className="py-10 text-center">Teacher only.</p>;
  const up = (i, k, v) => setRows(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  const save = async () => {
    setErr(""); setMsg("");
    const ts = rows.map((r) => r.t.trim().toLowerCase()).filter(Boolean); const dup = ts.find((x, i) => ts.indexOf(x) !== i); if (dup) { setErr("Two sessions have the same title (\"" + dup + "\"). Every session needs a different title."); return; }
        try { await saveSub(sub, rows.map((r) => (r.t.trim() || r.x.trim() || r.p !== "" ? r : { ...r, d: "" })), true); setAll(await getPrivateContent()); setPrices(await getOwnerPrices()); setMsg("Saved. The site shows it now."); } catch (e) { setErr(e.message === "duration" ? "Duration must be between 0 and 12 hours." : e.message === "price" ? "Price must be a number." : "Could not save (rules for settings/content may not be published yet)."); }
  };
  return (
    <div className="mx-auto max-w-2xl">
      <Link to="/teacher/settings" className="text-sm underline">← Settings</Link>
      <h1 className="mt-1 text-2xl font-bold">Edit sessions</h1>
      <p className="mt-1 text-sm text-brand-muted">Titles, descriptions and hours are public. Every session needs its own title. Public prices come from src/lib/pricing.js (SHOW_PRICES). This price field is visible to the owner only and is not shown on the site. Hours default to 2.</p>
      <label className="mt-4 block">Subnivel<select className={c} value={sub} onChange={(e) => { setSub(e.target.value); setMsg(""); setErr(""); }}>{SUBS.map((s) => <option key={s}>{s}</option>)}</select></label>
      <div className="mt-4 space-y-4">
        {rows.map((r, i) => (
          <div key={r.n} className="rounded-2xl border border-brand-line p-4" data-testid="edit-row">
            <p className="font-semibold">Sesión {r.n}</p>
            <label className="mt-2 block text-sm">duration_hours (default 2)<input type="number" step="0.5" min="0" className={c} value={r.d} onChange={(e) => up(i, "d", e.target.value)} /></label>
            <label className="mt-2 block text-sm">title<input className={c} value={r.t} onChange={(e) => up(i, "t", e.target.value)} /></label>
            <label className="mt-2 block text-sm">description<input className={c} value={r.x} onChange={(e) => up(i, "x", e.target.value)} /></label>
            <label className="mt-2 block text-sm">price_per_session (EGP) - owner only, never shown<input type="number" min="0" className={c} value={r.p} onChange={(e) => up(i, "p", e.target.value)} /></label>
          </div>))}
      </div>
      {err && <p role="alert" className="mt-3 text-sm text-[#b3261e]">{err}</p>}
      {msg && <p className="mt-3 text-sm text-[#0E3A6E]">{msg}</p>}
      <button type="button" onClick={save} className="mt-4 rounded-full bg-[#0E3A6E] px-7 py-3 font-semibold text-white">Guardar {sub}</button>
    </div>);
}
