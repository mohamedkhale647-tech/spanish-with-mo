import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { listTeam, addTeacher, removeTeacher, isOwner } from "@/lib/flags";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/teacher/team")({ ssr: false, head: () => ({ meta: [{ title: "Studio · Teachers" }] }), component: Page });

function Page() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]); const [f, setF] = useState({ name: "", email: "", groups: "" }); const [err, setErr] = useState(""); const [ok, setOk] = useState("");
  const load = () => listTeam().then(setRows).catch(() => setErr("Could not read the list (rules not published yet)."));
  useEffect(() => { if (isOwner(user)) load(); }, [user]);
  if (!isOwner(user)) return <p className="py-10 text-center">Owner only.</p>;
  const c = "mt-1 w-full rounded-xl border border-brand-line bg-white px-3 py-2.5 text-base";
  const add = async () => { setErr(""); setOk(""); try { await addTeacher(f); setOk("Saved. No email was sent."); setF({ name: "", email: "", groups: "" }); load(); } catch (e) { setErr(e.message === "email" ? "Enter a valid email." : "Could not save."); } };
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold">Teachers</h1>
      <p className="mt-1 text-sm text-brand-muted">Owner only. A teacher is never the owner: no prices, no publishing, no adding teachers.</p>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-brand-line">
        <table className="w-full text-start text-sm" data-testid="team-table">
          <thead className="bg-brand-raised"><tr><th className="p-3 text-start">Nombre</th><th className="p-3 text-start">Email</th><th className="p-3 text-start">Grupos</th><th className="p-3 text-start">Estado</th><th className="p-3 text-start"></th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.id} className="border-t border-brand-line"><td className="p-3">{r.name || "-"}</td><td className="p-3">{r.email}</td><td className="p-3">{r.groups || "-"}</td><td className="p-3">{r.active === false ? "Inactivo" : "Activo"}</td><td className="p-3"><button type="button" className="underline" onClick={async () => { await removeTeacher(r.id); load(); }}>Remove</button></td></tr>)}
          {!rows.length && <tr><td className="p-3 text-brand-muted" colSpan={5}>No teachers yet.</td></tr>}</tbody>
        </table>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <label>Nombre<input className={c} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
        <label>Email<input type="email" autoComplete="off" className={c} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
        <label>Grupos<input className={c} value={f.groups} onChange={(e) => setF({ ...f, groups: e.target.value })} placeholder="A, B" /></label>
      </div>
      {err && <p role="alert" className="mt-2 text-sm text-[#b3261e]">{err}</p>}
      {ok && <p className="mt-2 text-sm text-[#0E3A6E]">{ok}</p>}
      <button type="button" onClick={add} className="mt-4 rounded-full bg-[#0E3A6E] px-7 py-3 font-semibold text-white">Add teacher</button>
    </div>);
}
