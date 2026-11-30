import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getFlags, setCurriculum, isOwner } from "@/lib/flags";
import { useAuth } from "@/lib/AuthContext";
import { DEMO } from "@/lib/swm";

export const Route = createFileRoute("/_authed/teacher/levels")({ ssr: false, head: () => ({ meta: [{ title: "Niveles · Spanish with Mo" }] }), component: Page });

function Page() {
  const { user } = useAuth();
  const [on, setOn] = useState(false); const [err, setErr] = useState("");
  useEffect(() => { if (isOwner(user)) getFlags().then((f) => setOn(!!f.showCurriculum)); }, [user]);
  if (!isOwner(user)) return <p className="py-10 text-center">Owner only.</p>;
  const toggle = async () => { setErr(""); try { await setCurriculum(!on); setOn(!on); } catch { setErr("Could not save (rules for settings/flags may not be published yet)."); } };
  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-2xl font-bold">Niveles</h1>
      <p className="mt-1 text-sm text-brand-muted">{DEMO && "DEMO: this browser only. "}Only the owner can change this switch.</p>
      <div className="mt-5 rounded-2xl border border-brand-line p-5">
        <p className="text-lg font-semibold">Show Curriculum: {on ? "ON" : "OFF"}</p>
        <p className="mt-1 text-sm text-brand-muted">OFF (default): students see "Próximamente / قريبا" instead of the sessions of each sublevel. ON: the 8 sessions, hours and shown prices appear.</p>
        <button type="button" role="switch" aria-checked={on} onClick={toggle} data-testid="curr-toggle" className={`mt-4 rounded-full px-7 py-3 font-semibold ${on ? "bg-[#0E3A6E] text-white" : "bg-black/10 text-[#0F2A44]"}`}>{on ? "ON - click to hide" : "OFF - click to show"}</button>
      </div>
      {err && <p role="alert" className="mt-3 text-sm text-[#b3261e]">{err}</p>}
    </div>);
}
