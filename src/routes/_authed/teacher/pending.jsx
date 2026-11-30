import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { listRequests } from "@/lib/swm";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/teacher/pending")({
  ssr: false,
  head: () => ({ meta: [{ title: "Pending · Spanish with Mo" }] }),
  component: Page,
});

function Page() {
  const { user } = useAuth();
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => { if (user?.role === "admin") listRequests().then(setRows).catch(() => setErr("Could not load requests.")); }, [user]);
  if (user?.role !== "admin") return <p className="py-10 text-center">Teacher only.</p>;
  const pend = (rows || []).filter((x) => x.status === "pending");
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold">Pending requests <span dir="rtl" className="text-brand-muted">· طلبات معلقة</span></h1>
      <p className="mt-2 text-sm text-brand-muted">Access codes no longer exist. To let a student in, use "Permitir Gmail" on the teacher home page (Gmail, name, group, level).</p>
      {err && <p className="mt-3 text-sm text-[#b3261e]">{err}</p>}
      {rows && !pend.length && <p className="mt-4">No pending requests.</p>}
      <div className="mt-4 space-y-3">
        {pend.map((r) => (
          <div key={r.id} className="rounded-xl border border-brand-line p-4">
            <p className="text-lg"><b>{r.name}</b> · {r.age ? r.age + "y · " : ""}{r.level} · {r.country}</p>
            <p className="text-base">Email: {r.email} · WhatsApp: {r.whatsapp} · Test score: {r.score ?? "-"}/100</p>
          </div>))}
      </div>
    </div>);
}
