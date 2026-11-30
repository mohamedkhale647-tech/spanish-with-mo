import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import { SESSIONS } from "@/content/sessions";
import { SESIONES } from "@/content/sesionPage";
import S04HTML from "@/content/s04-student-material.html?raw";
import { listGoogleStudents, GOOGLE_GROUPS } from "@/lib/swm";

// Always-visible search under the header. It only indexes what a user can really open: sessions, the text of Sesión 03 and 04, notices, and (teacher) students, groups and added materials.
const norm = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const strings = (o, out = []) => { if (typeof o === "string") { if (o.trim().length > 2) out.push(o.trim()); } else if (Array.isArray(o)) o.forEach((x) => strings(x, out)); else if (o && typeof o === "object") Object.values(o).forEach((x) => strings(x, out)); return out; };
function staticIndex() {
  const idx = [];
  SESSIONS.forEach((s) => idx.push({ kind: "Sesión", title: `${s.level} · Sesión ${s.number}: ${s.title}`, text: [s.title, s.grammar, s.level].join(" "), go: s.level === "B1.1" && (s.number === 3 || s.number === 4) ? { to: `/sesion/B1.1/${s.number}` } : { to: "/sessions" } }));
  Object.values(SESIONES).forEach((S) => {
    if (S.html) return;
    const t = `B1.1 · Sesión ${String(S.n).padStart(2, "0")}`;
    strings({ ...S, gaps: undefined, html: undefined }).forEach((x) => idx.push({ kind: "Contenido", title: t, text: x, go: { to: `/sesion/B1.1/${S.n}` } }));
  });
  try {
    const doc = new DOMParser().parseFromString(S04HTML, "text/html"); let head = "B1.1 · Sesión 04";
    doc.querySelectorAll("h1,h2,h3,h4,p,li,td").forEach((el) => { const x = (el.textContent || "").replace(/\s+/g, " ").trim(); if (!x) return; if (/^H[1-4]$/.test(el.tagName)) { head = x; idx.push({ kind: "Sección", title: x, text: x, go: { to: "/sesion/B1.1/4" } }); } else idx.push({ kind: "Contenido", title: head, text: x, go: { to: "/sesion/B1.1/4" } }); });
  } catch { /* ignore */ }
  return idx;
}
const snippet = (text, q) => { const t = norm(text); const i = t.indexOf(q); if (i < 0 || text.length < 90) return text.slice(0, 110); const a = Math.max(0, i - 35); return (a > 0 ? "…" : "") + text.slice(a, a + 110) + "…"; };

export default function GlobalSearch({ isAdmin, notices = [] }) {
  const box = useRef(null);
  const [q, setQ] = useState(""); const [focus, setFocus] = useState(false); const [hid, setHid] = useState({});
  useEffect(() => { const f = (e) => { if (box.current && !box.current.contains(e.target)) setFocus(false); }; document.addEventListener("pointerdown", f); return () => document.removeEventListener("pointerdown", f); }, []); const [dyn, setDyn] = useState([]);
  const nav = useNavigate();
  const base = useMemo(staticIndex, []);
  useEffect(() => {
    if (!isAdmin) return; let alive = true;
    (async () => {
      const out = [];
      try { (await listGoogleStudents()).forEach((x) => out.push({ kind: "Estudiante", title: x.name || x.id, text: [x.name, x.id, x.groupLabel, x.level].join(" "), sub: x.id + " · " + (x.groupLabel || x.level), go: { to: "/teacher/students/$email", params: { email: x.id } } })); } catch { /* rules */ }
      try { const r = await base44.entities.AccessList.list(); (Array.isArray(r) ? r : r?.items ?? []).forEach((x) => out.push({ kind: "Estudiante", title: x.full_name || x.email, text: [x.full_name, x.email, x.sid, x.level].join(" "), sub: x.email, go: { to: "/teacher/students/$email", params: { email: x.email } } })); } catch { /* none */ }
      GOOGLE_GROUPS.forEach(([l, g]) => out.push({ kind: "Grupo", title: `${l} Grupo ${g}`, text: `${l} grupo ${g}`, go: { to: "/teacher" } }));
      try { const r = await base44.entities.TeacherItem.list(); (Array.isArray(r) ? r : r?.items ?? []).forEach((x) => out.push({ kind: x.kind === "task" ? "Tarea" : "Material", title: x.title, text: [x.title, x.body].join(" "), go: { to: "/tasks" } })); } catch { /* none */ }
      if (alive) setDyn(out);
    })();
    return () => { alive = false; };
  }, [isAdmin]);
  const nIdx = useMemo(() => notices.map((n) => ({ kind: "Aviso", title: n.title, text: [n.title, n.body].join(" "), go: { to: "/dashboard" } })), [notices]);
  const nq = norm(q.trim());
  const res = useMemo(() => {
    if (!nq) return [];
    const all = [...dyn, ...nIdx, ...base]; const seen = new Set(); const out = [];
    const order = ["Estudiante", "Grupo", "Sesión", "Sección", "Aviso", "Material", "Tarea", "Contenido"];
    all.filter((x) => norm(x.text + " " + x.title).includes(nq)).sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind)).forEach((x) => { const k = x.kind + x.title + x.text.slice(0, 40); if (!seen.has(k)) { seen.add(k); out.push(x); } });
    return out.filter((x) => !hid[x.kind + x.title + x.text.slice(0, 40)]).slice(0, 10);
  }, [nq, dyn, nIdx, base, hid]);
  const total = nq ? [...dyn, ...nIdx, ...base].filter((x) => norm(x.text + " " + x.title).includes(nq)).length : 0;
  const pick = (r) => { setQ(""); setFocus(false); nav(r.go); };
  return (
    <div className="no-print sticky top-16 z-30 border-b border-brand-line bg-brand-ink/95 backdrop-blur-md" data-testid="global-search" ref={box}>
      <div className="relative mx-auto w-full max-w-[1400px] px-4 py-2 md:px-6">
        <div className="relative">
          <Search className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-brand-muted" />
          <input data-testid="gs-input" type="text" value={q} onChange={(e) => { setQ(e.target.value); setFocus(true); }} onFocus={() => setFocus(true)} onKeyDown={(e) => { if (e.key === "Escape") { setQ(""); e.currentTarget.blur(); } if (e.key === "Enter" && res[0]) pick(res[0]); }} placeholder="Buscar sesiones, palabras, expresiones, materiales, avisos…" aria-label="Buscar" className="w-full rounded-full border border-brand-line bg-white py-2.5 ps-10 pe-10 text-sm outline-none focus:border-[#C9A227]" />
          {q && <button type="button" data-testid="gs-clear" aria-label="Borrar búsqueda" onMouseDown={(e) => e.preventDefault()} onClick={() => setQ("")} className="absolute end-2 top-1.5 flex h-8 w-8 items-center justify-center rounded-full text-brand-muted hover:bg-black/5"><X className="h-4 w-4" /></button>}
        </div>
        {nq && focus && (
          <div className="absolute inset-x-4 top-[52px] z-50 max-h-[60vh] overflow-y-auto rounded-2xl border-2 border-[#0F2A44]/20 bg-white p-1.5 shadow-2xl md:inset-x-6" data-testid="gs-results"><div className="flex items-center justify-between px-3 py-1"><span className="text-[11px] font-semibold uppercase tracking-wider text-brand-muted">Resultados</span><button type="button" data-testid="gs-close" aria-label="Cerrar resultados" onClick={() => { setQ(""); setFocus(false); }} className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F2A44] text-white"><X className="h-4 w-4" /></button></div>
            {res.length === 0 ? <p className="px-3 py-3 text-sm text-brand-muted" data-testid="gs-empty">No hay resultados</p> : <>
              {res.map((r, i) => (
                <div key={i} className="flex items-start gap-1 rounded-xl hover:bg-black/5">
                  <button type="button" data-testid="gs-result" onClick={() => pick(r)} className="block min-w-0 flex-1 rounded-xl px-3 py-2 text-start">
                    <span className="me-2 rounded-full bg-[#0F2A44]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#0F2A44]">{r.kind}</span>
                    <span className="text-sm font-medium text-brand-cream">{r.title}</span>
                    {r.sub ? <span className="block text-[11px] text-brand-muted">{r.sub}</span> : r.kind === "Contenido" ? <span className="block text-[11px] text-brand-muted">{snippet(r.text, nq)}</span> : null}
                  </button>
                  <button type="button" data-testid="gs-dismiss" aria-label="Quitar este resultado" onClick={() => setHid({ ...hid, [r.kind + r.title + r.text.slice(0, 40)]: 1 })} className="mt-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-brand-muted hover:bg-black/10"><X className="h-4 w-4" /></button>
                </div>
              ))}
              {total > res.length && <p className="px-3 py-1.5 text-[11px] text-brand-muted">{total} resultados en total: escribe más letras para afinar.</p>}
            </>}
          </div>
        )}
      </div>
    </div>
  );
}
