import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { stripUrls, isZoom } from "@/lib/clean";

// Student notifications. X hides one notice only for this student (the teacher's copy is never touched). Hidden ids are kept on this device, and also written to the notice (field "hidden") when the rules allow it.
const KEY = (e) => "swm_hidden_notices_" + String(e || "").toLowerCase();
const getHid = (e) => { try { return JSON.parse(localStorage.getItem(KEY(e)) || "[]"); } catch { return []; } };
const when = (iso) => { try { return new Date(iso).toLocaleString("es", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Cairo" }); } catch { return ""; } };
const rows = (r) => (Array.isArray(r) ? r : r?.items ?? []);

function Thread({ n, me }) {
  const [msgs, setMsgs] = useState(null); const [text, setText] = useState(""); const [err, setErr] = useState("");
  const load = () => base44.entities.NoticeReply.filter({ notice_id: n.id, user_email: me }).then((r) => setMsgs(rows(r).filter((x) => String(x.user_email).toLowerCase() === me).sort((a, b) => String(a.created_date).localeCompare(String(b.created_date))))).catch(() => setMsgs([]));
  useEffect(() => { load(); }, [n.id]);
  const send = async () => {
    const t = text.trim(); if (!t) return; setErr("");
    try { await base44.entities.NoticeReply.create({ notice_id: n.id, notice_title: n.title, user_email: me, from: "student", text: t.slice(0, 500) }); setText(""); load(); }
    catch { setErr("Todavía no se pueden enviar respuestas: faltan las reglas v15 (las publica el profesor)."); }
  };
  return (
    <div className="mt-2 space-y-1.5" data-testid="thread">
      <div className="flex justify-end"><div className="max-w-[85%] rounded-2xl rounded-ee-sm bg-[#0E3A6E] px-3 py-1.5 text-xs text-white"><b>{stripUrls(n.title)}</b>{stripUrls(n.body) ? <span className="block">{stripUrls(n.body)}</span> : null}<span className="block text-[10px] text-white/60">{when(n.created_date)}</span></div></div>
      {(msgs || []).map((m) => m.from === "teacher"
        ? <div key={m.id} className="flex justify-end"><div className="max-w-[85%] rounded-2xl rounded-ee-sm bg-[#0E3A6E] px-3 py-1.5 text-xs text-white">{m.text}<span className="block text-[10px] text-white/60">Mo · {when(m.created_date)}</span></div></div>
        : <div key={m.id} className="flex justify-start"><div className="max-w-[85%] rounded-2xl rounded-es-sm bg-[#EDE8DA] px-3 py-1.5 text-xs text-[#172B42]" data-testid="my-reply">{m.text}<span className="block text-[10px] text-[#718096]">{when(m.created_date)}</span></div></div>)}
      <div className="flex gap-1.5 pt-1"><input data-testid="reply-input" value={text} maxLength={500} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") send(); }} placeholder="Escribe tu respuesta..." className="min-w-0 flex-1 rounded-full border border-brand-line px-3 py-2 text-xs" /><button type="button" data-testid="reply-send" onClick={send} className="rounded-full bg-[#0E3A6E] px-3 text-xs font-semibold text-white">Enviar</button></div>
      {err && <p className="text-[11px] text-[#b3261e]" data-testid="reply-err">{err}</p>}
    </div>
  );
}

export default function NotificationsPanel({ items, onChanged, onClose }) {
  const { user } = useAuth(); const me = String(user?.email || "").toLowerCase();
  const [hid, setHid] = useState(() => getHid(me)); const [open, setOpen] = useState(null);
  useEffect(() => { setHid(getHid(me)); }, [me]);
  const save = (h) => { setHid(h); try { localStorage.setItem(KEY(me), JSON.stringify(h)); } catch { /* ignore */ } };
  const isAdmin = user?.role === "admin"; const raw = String(user?.email || "");
  // Teacher/admin always sees everything (no hide filter). A student sees a notice unless hiddenFor[his email] is true.
  const shown0 = isAdmin ? items : items.filter((n) => !hid.includes(n.id) && !(n.hiddenFor && n.hiddenFor[raw] === true));
  const shown = (() => { const seen = new Set(); return shown0.filter((n) => { const k = [n.title, n.body, n.link, n.kind].join("|"); if (seen.has(k)) return false; seen.add(k); return true; }); })(); // display only: same notice repeated shows once
  const mark = async (n) => { if (isAdmin) { await base44.entities.Notification.delete(n.id).catch(() => {}); return; } if (!n.is_read) await base44.entities.Notification.update(n.id, { is_read: true }).catch(() => {}); await base44.entities.Notification.hideFor(n.id, raw).catch(() => {}); };
  const hideOne = async (n) => { if (!isAdmin) save([...hid, n.id]); await mark(n); onChanged && onChanged(); };
  const hideAll = async () => { if (!isAdmin) save([...new Set([...hid, ...shown0.map((n) => n.id)])]); await Promise.all(shown0.map(mark)); onChanged && onChanged(); toast.success("Avisos borrados (solo en tu cuenta)."); };
  const openOne = async (n) => {
    setOpen(open === n.id ? null : n.id);
    if (!n.is_read) { try { await base44.entities.Notification.update(n.id, { is_read: true }); } catch { /* keep */ } onChanged && onChanged(); }
  };
  return (
    <div data-testid="notif-panel">
      <div className="flex items-center justify-between px-2 pb-1"><span className="text-[11px] font-semibold uppercase tracking-wider text-brand-muted">Avisos</span><span className="flex items-center gap-2">{shown.length > 0 && <button type="button" data-testid="notif-clear-all" onClick={hideAll} className="rounded-full border border-brand-line px-3 py-1 text-[11px] font-semibold">Borrar todas</button>}{onClose && <button type="button" data-testid="notif-close" aria-label="Cerrar avisos" onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-line text-[#0E3A6E]"><X className="h-5 w-5" /></button>}</span></div>
      {shown.length === 0 ? <p className="px-3 py-3 text-xs text-brand-muted">Sin avisos. Aquí llegan el inicio de la clase y el enlace de Zoom.</p> : shown.slice(0, 30).map((n) => (
        <div key={n.id} className="rounded-xl px-2 py-1.5 hover:bg-black/5" data-testid="notif-item">
          <div className="flex items-start gap-2">
            <span className={"mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full " + (n.is_read ? "bg-transparent" : "bg-[#0E3A6E]")} data-testid={n.is_read ? "notif-read" : "notif-unread"} />
            <button type="button" onClick={() => openOne(n)} className="min-w-0 flex-1 text-start"><span className={`block text-xs ${n.is_read ? "text-brand-muted" : "font-bold text-brand-cream"}`}>{stripUrls(n.title) || (isZoom(n.link) ? "La clase empezó: entra a Zoom ahora" : "Aviso")}</span>{stripUrls(n.body) && <span className="block break-words text-[12px] leading-snug text-brand-muted">{stripUrls(n.body)}</span>}<span className="block text-[10px] text-brand-muted">{when(n.created_date)}</span></button>
            <button type="button" data-testid="notif-x" aria-label="Borrar este aviso" onClick={() => hideOne(n)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-brand-muted hover:bg-black/10"><X className="h-4 w-4" /></button>
          </div>
          {open === n.id && <>{/^https:\/\//i.test(n.link || "") && <a href={n.link} target="_blank" rel="noreferrer" className="mt-1 ms-5 inline-block rounded-full bg-[#0E3A6E] px-3 py-1 text-[11px] font-semibold text-white">{isZoom(n.link) ? "Entrar a Zoom" : "Abrir enlace"}</a>}<div className="ms-5"><Thread n={n} me={me} /></div></>}
        </div>
      ))}
    </div>
  );
}
