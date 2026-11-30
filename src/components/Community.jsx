import { useAuth } from "@/lib/AuthContext";
import { useEffect, useState } from "react";
import { Users, X, BookOpen, UserRound, ChevronDown } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
// Real groups: students grouped by the level/group saved in their real record. Read-only. No chat, nothing is written.
export default function Community({ onClose, compact }) {
  const [shown, setShown] = useState(false);
  if (compact || !onClose) return <><button type="button" onClick={() => setShown(true)} className="rounded-full border border-current px-4 py-2 text-sm">Ver comunidad</button>{shown && <Community onClose={() => setShown(false)} />}</>;
  return <CommunityDialog onClose={onClose} />;
}
function CommunityDialog({ onClose }) {
  const { user, profile } = useAuth();
  const isAdmin = user?.role === "admin";
  const [rows, setRows] = useState(null), [open, setOpen] = useState(null), [err, setErr] = useState(false);
  useEffect(() => { if (!isAdmin) return; base44.entities.AccessList.list().then((r) => setRows(Array.isArray(r) ? r : r?.items ?? [])).catch(() => { setErr(true); setRows([]); }); }, [isAdmin]);
  const groups = {};
  (rows || []).forEach((r) => { const k = [r.level || "Sin nivel", r.group && "Grupo " + r.group].filter(Boolean).join(" · "); (groups[k] = groups[k] || []).push(r); });
  const keys = Object.keys(groups).sort();
  return <div role="dialog" aria-modal="true" aria-label="Comunidad" data-testid="community" className="fixed inset-0 z-[100] overflow-y-auto bg-slate-900/30 p-3 sm:p-8"><div className="mx-auto max-w-3xl rounded-2xl bg-white p-5 text-[#173B63] shadow-xl">
    <header className="flex items-center justify-between"><h1 className="flex items-center gap-2 text-2xl font-semibold"><Users />Comunidad</h1><button type="button" aria-label="Cerrar comunidad" onClick={onClose} className="h-11 w-11"><X /></button></header>
    <p className="mt-3 text-sm text-slate-600">Grupos reales según el nivel y el grupo guardados en la ficha de cada estudiante. Elige un grupo y abre el perfil de cada alumno. Todavía no hay chat compartido.</p>
    {isAdmin ? (rows === null ? <p className="mt-4 text-sm">…</p> : err ? <p className="mt-4 text-sm">No se pudo leer la lista de estudiantes (permisos).</p> : keys.length === 0 ? <p className="mt-4 text-sm" data-testid="community-empty">No hay estudiantes registrados todavía.</p> :
      <ul className="mt-5 space-y-3">{keys.map((k) => <li key={k} className="rounded-2xl border p-4" data-testid="community-group"><button type="button" onClick={() => setOpen(open === k ? null : k)} className="flex min-h-11 w-full items-center justify-between text-start"><span className="flex items-center gap-2 text-lg font-semibold"><Users className="h-5 w-5" />{k} <span className="rounded-full bg-slate-100 px-2 text-sm font-normal">{groups[k].length}</span></span><ChevronDown className="h-5 w-5" /></button>
        {open === k && <ul className="mt-2 divide-y">{groups[k].map((r) => <li key={r.id}><Link to="/teacher/students/$email" params={{ email: r.email }} onClick={onClose} className="flex min-h-11 items-center gap-2 text-sm"><UserRound className="h-4 w-4" /><span className="min-w-0 flex-1"><b>{r.full_name || r.email}</b><span className="block break-all text-xs text-slate-500">{r.email}</span></span></Link></li>)}</ul>}
        <Link to="/sessions" onClick={onClose} className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg bg-slate-100 px-3 text-sm"><BookOpen className="h-4 w-4" />Materiales del nivel</Link></li>)}</ul>)
    : <div className="mt-5 rounded-2xl border p-4"><h2 className="flex items-center gap-2 text-lg font-semibold"><Users className="h-5 w-5" />{[profile?.level, profile?.group && "Grupo " + profile.group].filter(Boolean).join(" · ") || "Tu grupo"}</h2><p className="mt-2 text-xs text-slate-500">Tu nivel y grupo según tu ficha.</p><Link to="/sessions" onClick={onClose} className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg bg-slate-100 px-3 text-sm"><BookOpen className="h-4 w-4" />Ver sesiones y materiales</Link></div>}
  </div></div>;
}
