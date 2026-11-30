import { useEffect, useState } from "react";
import { UserX } from "lucide-react";
import { toast } from "sonner";
import { listAbsences, markAbsenceSeen } from "@/lib/absence";

// Teacher view (English). Reads "absences". Only the owner can mark an item as seen.
export default function Absences() {
  const [rows, setRows] = useState(null);
  const load = () => listAbsences().then(setRows).catch(() => setRows(false));
  useEffect(() => { load(); }, []);
  const seen = async (id) => { try { await markAbsenceSeen(id); load(); } catch { toast.error("Could not mark as seen"); } };
  const unseen = Array.isArray(rows) ? rows.filter((r) => !r.seen).length : 0;
  return (
    <section className="rounded-3xl border border-brand-line bg-white p-5 sm:p-6" data-testid="absences-card">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-display text-xl text-brand-cream"><UserX className="h-5 w-5" /> Absences</h2>
        {unseen > 0 && <span className="rounded-full bg-[#C62828] px-2.5 py-1 text-xs font-semibold text-white" data-testid="absences-unseen">{unseen} new</span>}
      </div>
      {rows === null && <p className="mt-3 text-sm text-brand-muted">Loading…</p>}
      {rows === false && <p className="mt-3 text-sm text-brand-muted">Sin registros de asistencia.</p>}
      {Array.isArray(rows) && rows.length === 0 && <p className="mt-3 text-sm text-brand-muted">No absences reported.</p>}
      {Array.isArray(rows) && rows.length > 0 && (
        <ul className="mt-4 space-y-3">
          {rows.map((r) => (
            <li key={r.id} className="rounded-2xl border border-brand-line p-3 text-sm" data-testid="absence-row">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-brand-cream">{r.name || "(no name)"}</span>
                <span className="text-xs text-brand-muted">{r.date}</span>
              </div>
              <p className="mt-1 text-xs text-brand-muted">{r.level} · Group {r.group} · {r.session}</p>
              <p className="mt-2 whitespace-pre-wrap text-brand-cream">{r.reason}</p>
              <div className="mt-2 flex items-center justify-between">
                <span className={"text-xs font-semibold " + (r.seen ? "text-brand-muted" : "text-[#C62828]")}>{r.seen ? "Seen" : "Not seen yet"}</span>
                {!r.seen && <button type="button" onClick={() => seen(r.id)} className="min-h-10 rounded-full border border-brand-line px-4 text-xs font-semibold">Mark as seen</button>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
