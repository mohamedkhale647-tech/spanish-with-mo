import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { listJobs, addJob, removeJob } from "@/lib/swm2";
import { useAuth } from "@/lib/AuthContext";
import { DEMO } from "@/lib/swm";

export const Route = createFileRoute("/_authed/teacher/jobs")({ ssr: false, head: () => ({ meta: [{ title: "Jobs · Spanish with Mo" }] }), component: Page });

function Page() {
  const { user } = useAuth();
  const [js, setJs] = useState([]); const [f, setF] = useState({ title: "", city: "", text: "" }); const [err, setErr] = useState("");
  const load = () => listJobs().then(setJs);
  useEffect(() => { if (user?.role === "admin") load(); }, [user]);
  if (user?.role !== "admin") return <p className="py-10 text-center">Teacher only.</p>;
  const c = "mt-1 w-full rounded-xl border border-brand-line bg-white px-3 py-2.5 text-base";
  const add = async () => { setErr(""); if (f.title.trim().length < 3) { setErr("Title required."); return; } try { await addJob(f); setF({ title: "", city: "", text: "" }); load(); } catch { setErr("Could not save (rules for jobs may not be published yet)."); } };
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold">Jobs</h1>
      <p className="text-sm text-brand-muted">Job announcements are PUBLIC (shown on the Jobs page). {DEMO && "DEMO: this browser only."}</p>
      <label className="mt-4 block">Title<input className={c} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
      <label className="mt-3 block">City<input className={c} value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} /></label>
      <label className="mt-3 block">Details<textarea rows={3} className={c} value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} /></label>
      {err && <p role="alert" className="mt-2 text-sm text-[#b3261e]">{err}</p>}
      <button type="button" onClick={add} className="mt-3 rounded-full bg-[#0E3A6E] px-6 py-2.5 font-semibold text-white">Add job</button>
      <div className="mt-5 space-y-2">{js.map((j) => <div key={j.id} className="flex items-center justify-between rounded-xl border border-brand-line p-3"><span><b>{j.title}</b> · {j.city}</span><button type="button" className="text-sm underline" onClick={async () => { await removeJob(j.id); load(); }}>Remove</button></div>)}</div>
    </div>);
}
