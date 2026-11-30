import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { listGroups, createGroup, WEEKDAYS, listStudents, addToGroup, LEVELS4 } from "@/lib/swm2";
import { listBookings } from "@/lib/seats";
import { useAuth } from "@/lib/AuthContext";
import { DEMO } from "@/lib/swm";

export const Route = createFileRoute("/_authed/teacher/groups")({ ssr: false, head: () => ({ meta: [{ title: "Groups · Spanish with Mo" }] }), component: Page });

const plus7 = () => { const d = new Date(Date.now() + 7 * 864e5); return d.toISOString().slice(0, 10); };
const c = "mt-1 w-full rounded-xl border border-brand-line bg-white px-3 py-2.5 text-base";
function Page() {
  const { user } = useAuth();
  const [bk, setBk] = useState([]);
  const [gs, setGs] = useState([]); const [st, setSt] = useState([]); const [err, setErr] = useState("");
  const [f, setF] = useState({ name: "", level: "B1.1", daysArr: [], time: "14:00", zoom: "", seats: 8, startDate: plus7(), task: "", price: "" });
  const load = () => Promise.all([listGroups(), listStudents(), listBookings().catch(() => [])]).then(([a, b, c]) => { setGs(a); setSt(b); setBk(c); }).catch(() => setErr("Could not load groups (rules for groups may not be published yet)."));
  useEffect(() => { if (user?.role === "admin") load(); }, [user]);
  if (user?.role !== "admin") return <p className="py-10 text-center">Teacher only.</p>;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const create = async () => { setErr(""); if (f.name.trim().length < 2 || !f.daysArr.length) { setErr("Name and at least one day are required."); return; } if (!f.startDate || f.startDate < plus7()) { setErr("Start date must be at least 7 days after today (publish date + 7)."); return; } try { await createGroup(f); setF({ ...f, name: "" }); await load(); } catch { setErr("Could not create the group."); } };
  const add = async (g, sid) => { const s = st.find((x) => x.id === sid); if (!s) return; try { await addToGroup(g, s); await load(); } catch (e) { setErr(e.message === "full" ? "That group is full." : "Could not add the student."); } };
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold">Groups</h1>
      {DEMO && <p className="text-sm text-brand-muted">DEMO data in this browser only.</p>}
      {err && <p role="alert" className="mt-2 text-sm text-[#b3261e]">{err}</p>}
      <div className="mt-4 rounded-2xl border border-brand-line p-4">
        <p className="font-semibold">Create group</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label>Name<input className={c} value={f.name} onChange={set("name")} /></label>
          <label>Level<select className={c} value={f.level} onChange={set("level")}>{LEVELS4.map((l) => <option key={l}>{l}</option>)}</select></label>
          <div>Days<div className="mt-1 flex flex-wrap gap-2">{WEEKDAYS.map(([n, l]) => <label key={n} className="flex items-center gap-1 rounded-lg border border-brand-line px-2 py-1.5 text-sm"><input type="checkbox" checked={f.daysArr.includes(n)} onChange={(e) => setF({ ...f, daysArr: e.target.checked ? [...f.daysArr, n] : f.daysArr.filter((x) => x !== n) })} />{l}</label>)}</div></div>
          <label>Time<input type="time" className={c} value={f.time} onChange={set("time")} /></label>
          <label>Zoom link (https)<input className={c} value={f.zoom} onChange={set("zoom")} /></label>
          <label>Max seats<input type="number" className={c} value={f.seats} onChange={set("seats")} /></label>
          <label>Start date (min today + 7)<input type="date" min={plus7()} className={c} value={f.startDate} onChange={set("startDate")} /></label>
          <label>Price per student (EGP) - owner only, never shown<input type="number" min="0" className={c} value={f.price} onChange={set("price")} /></label>
          <label>Task of the day (optional)<input className={c} value={f.task} onChange={set("task")} /></label>
        </div>
        <button type="button" onClick={create} className="mt-3 rounded-full bg-[#0E3A6E] px-6 py-2.5 font-semibold text-white">Create group</button>
      </div>
      <div className="mt-6 rounded-2xl border border-brand-line p-4" data-testid="bookings">
        <p className="font-semibold">Seat reservations (from the site)</p>
        {!bk.length && <p className="text-sm text-brand-muted">None yet.</p>}
        {bk.map((b) => <p key={b.id} className="text-sm">{b.name} · {b.email} · level {b.level} · group {(gs.find((g) => g.id === b.gid) || {}).name || b.gid}</p>)}
        <p className="mt-1 text-xs text-brand-muted">A reservation is a held seat only. Money is coordinated on WhatsApp.</p>
      </div>
      <div className="mt-5 space-y-3">
        {gs.map((g) => (
          <div key={g.id} className="rounded-xl border border-brand-line p-4" data-testid="group-row">
            <p className="text-lg"><b>{g.name}</b> · {g.level} · {g.days} {g.time} · starts {g.startDate || "TBC"} · seats {(g.members || []).length}/{g.seats}</p>
            <p className="text-sm text-brand-muted">Members: {(g.members || []).join(", ") || "none"}</p>
            <select className={c + " max-w-xs"} defaultValue="" onChange={(e) => { add(g, e.target.value); e.target.value = ""; }}>
              <option value="">Add student…</option>
              {st.filter((s) => !(g.members || []).includes(s.sid)).map((s) => <option key={s.id} value={s.id}>{s.name} · {s.sid} · {s.level}</option>)}
            </select>
          </div>))}
      </div>
    </div>);
}
