import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { listWaitlist, DEMO } from "@/lib/swm";
import { isOwner } from "@/lib/flags";

export const Route = createFileRoute("/_authed/teacher/waitlist")({ ssr: false, head: () => ({ meta: [{ title: "Lista de espera" }] }), component: Page });

const when = (v) => { const d = v?.seconds ? new Date(v.seconds * 1000) : v ? new Date(v) : null; return d && !isNaN(d) ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(d) : "-"; };
function Page() {
  const { user } = useAuth();
  const [rows, setRows] = useState(null); const [err, setErr] = useState("");
  useEffect(() => { if (isOwner(user)) listWaitlist().then(setRows).catch(() => setErr("Could not load the waitlist.")); }, [user]);
  if (!isOwner(user)) return <p className="py-10 text-center">Owner only.</p>;
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold">Waitlist <span dir="rtl" className="text-brand-muted">· قائمة الانتظار</span></h1>
      <p className="mt-1 text-sm text-brand-muted">Booking requests. No payment on the site. Level and score come from the placement test, not typed.</p>
      {DEMO && <p className="mt-1 text-sm text-brand-muted">DEMO data in this browser only.</p>}
      {err && <p className="mt-3 text-sm text-[#b3261e]">{err}</p>}
      {rows && !rows.length && <p className="mt-4">No requests yet.</p>}
      <div className="mt-4 space-y-3" data-testid="waitlist">
        {(rows || []).map((r) => (
          <div key={r.id} className="rounded-xl border border-brand-line bg-white p-4" data-testid="waitlist-row">
            <p className="text-lg"><b>{r.name}</b></p>
            <p className="text-base">Result: <b>{r.level}</b> · {r.score ?? "-"}/100 · Plan: <b>{r.plan || "-"}</b> · {when(r.createdAt)}</p>
            <p className="text-sm text-brand-muted">{r.whatsapp || "-"} · {r.email || "-"}</p>
            {r.whatsapp && <a href={"https://wa.me/" + String(r.whatsapp).replace(/\D/g, "")} target="_blank" rel="noreferrer" className="mt-2 inline-flex rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-[#0F2A44]" data-testid="waitlist-wa"><span dir="rtl">كلمه واتساب</span></a>}
          </div>))}
      </div>
    </div>);
}
