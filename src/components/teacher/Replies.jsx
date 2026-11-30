import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

// Teacher view (English labels kept short). Student replies to notices, grouped by notice and student. The teacher can answer; the answer shows in the student's notice.
const rows = (r) => (Array.isArray(r) ? r : r?.items ?? []);
const when = (iso) => { try { return new Date(iso).toLocaleString("es", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Cairo" }); } catch { return ""; } };
export default function Replies() {
  const [all, setAll] = useState(null); const [txt, setTxt] = useState({}); const [err, setErr] = useState("");
  const load = () => base44.entities.NoticeReply.list().then((r) => setAll(rows(r))).catch(() => setAll([]));
  useEffect(() => { load(); const t = setInterval(load, 10000); return () => clearInterval(t); }, []);
  const threads = Object.values((all || []).reduce((o, m) => { const k = m.notice_id + "|" + m.user_email; (o[k] = o[k] || { k, notice_id: m.notice_id, title: m.notice_title, email: m.user_email, msgs: [] }).msgs.push(m); return o; }, {}));
  threads.forEach((t) => t.msgs.sort((a, b) => String(a.created_date).localeCompare(String(b.created_date))));
  threads.sort((a, b) => String(b.msgs[b.msgs.length - 1].created_date).localeCompare(String(a.msgs[a.msgs.length - 1].created_date)));
  const send = async (t) => { const v = (txt[t.k] || "").trim(); if (!v) return; setErr(""); try { await base44.entities.NoticeReply.create({ notice_id: t.notice_id, notice_title: t.title, user_email: t.email, from: "teacher", text: v.slice(0, 500) }); setTxt({ ...txt, [t.k]: "" }); load(); } catch { setErr("No se pudo enviar (reglas v15 sin publicar)."); } };
  return (
    <div data-testid="replies-panel">
      {all === null && <p className="text-xs text-brand-muted">Cargando…</p>}
      {all && threads.length === 0 && <p className="text-sm text-brand-muted">Todavía no hay respuestas de estudiantes.</p>}
      <ul className="space-y-4">{threads.map((t) => (
        <li key={t.k} className="rounded-2xl border border-brand-line p-3" data-testid="reply-thread">
          <p className="text-xs font-semibold text-brand-cream">{t.email} · {t.title}</p>
          <div className="mt-2 space-y-1.5">{t.msgs.map((m) => m.from === "teacher"
            ? <div key={m.id} className="flex justify-end"><div className="max-w-[85%] rounded-2xl bg-[#0E3A6E] px-3 py-1.5 text-xs text-white">{m.text}<span className="block text-[10px] text-white/60">{when(m.created_date)}</span></div></div>
            : <div key={m.id} className="flex justify-start"><div className="max-w-[85%] rounded-2xl bg-[#EDE8DA] px-3 py-1.5 text-xs text-[#172B42]" data-testid="student-reply">{m.text}<span className="block text-[10px] text-[#718096]">{when(m.created_date)}</span></div></div>)}</div>
          <div className="mt-2 flex gap-1.5"><input value={txt[t.k] || ""} onChange={(e) => setTxt({ ...txt, [t.k]: e.target.value })} onKeyDown={(e) => { if (e.key === "Enter") send(t); }} placeholder="Responder…" className="min-w-0 flex-1 rounded-full border border-brand-line px-3 py-2 text-xs" /><button type="button" onClick={() => send(t)} className="rounded-full bg-[#0E3A6E] px-3 text-xs font-semibold text-white">Enviar</button></div>
        </li>))}</ul>
      {err && <p className="mt-2 text-xs text-[#b3261e]">{err}</p>}
    </div>);
}
