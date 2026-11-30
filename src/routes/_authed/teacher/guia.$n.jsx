import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { getGuide, saveGuide } from "@/lib/guides";
import { STEPS } from "@/components/S04Book";

// Private Teacher Guide for B1.1 Sesión 04. Not part of the Student Book. Role gate here + Firestore rule (session_guides: read = isTeacher, write = isOwner).
export const Route = createFileRoute("/_authed/teacher/guia/$n")({ ssr: false, head: () => ({ meta: [{ title: "Guía del profesor · Sesión 04" }] }), component: Page });
const FIELDS = [["tiempo", "Tiempo"], ["objetivo", "Objetivo"], ["guion", "Guion exacto del profesor (español)"], ["preguntas", "Preguntas para hacer"], ["esperadas", "Respuestas esperadas"], ["explicacion", "Explicación"], ["dificultades", "Dificultades comunes"], ["pistas", "Pistas graduales"], ["correccion", "Sugerencias de corrección"], ["transicion", "Transición"]];
const id = "B1.1-S04-secciones";

function Page() {
  const { n } = Route.useParams(); const { user } = useAuth();
  const [f, setF] = useState(null); const [open, setOpen] = useState(1); const [msg, setMsg] = useState("");
  const admin = user?.role === "admin"; const owner = admin;
  useEffect(() => { if (admin) getGuide(id).then((x) => setF(x ?? {})); }, [admin]);
  if (n !== "4") return <p className="p-6">Guía no disponible.</p>;
  if (!admin) return <div className="mx-auto max-w-md px-5 py-16 text-center" data-testid="no-guide"><p className="font-display text-xl">Esta página es solo para el profesor.</p><Link to="/sessions" className="mt-4 inline-block underline">← Sesiones</Link></div>;
  if (f === null) return <p className="p-6">…</p>;
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const importFile = async (e) => { setMsg(""); const file = e.target.files?.[0]; if (!file) return; try { const d = JSON.parse(await file.text()); const flat = d.fields || d; if (typeof flat !== "object" || Array.isArray(flat)) throw new Error("bad"); setF((x) => ({ ...x, ...flat })); setMsg("Importado solo en esta pantalla (no se ha guardado en ningún sitio)."); } catch { setMsg("Archivo no válido (se espera un JSON con claves como 1_guion)."); } };
  const save = async () => { setMsg(""); try { await saveGuide(id, f); setMsg("Guardado en Firebase (solo propietario)."); } catch { setMsg("No se pudo guardar (solo el propietario)."); } };
  return (
    <div className="mx-auto max-w-xl px-4 py-5" data-testid="guia-s04">
      <Link to="/sesion/$sub/$n" params={{ sub: "B1.1", n: "4" }} className="text-sm underline">← Libro del estudiante</Link>
      <h1 className="mt-3 font-display text-2xl text-[#173B63]">Guía del profesor · B1.1 Sesión 04</h1>
      <p className="mt-2 rounded-xl bg-[#FFF4D6] p-3 text-sm text-[#173B63]">Privada. Ningún estudiante la ve. Los campos están vacíos hasta que Mo los escriba o los importe. Nada de esto es texto de Mo todavía.</p>
      <div className="mt-3 flex flex-wrap items-center gap-3"><label className="rounded-xl border border-dashed p-3 text-sm">Importar archivo JSON (local): <input type="file" accept="application/json,.json" onChange={importFile} data-testid="guia-import" /></label>{owner && <button type="button" onClick={save} className="min-h-11 rounded-full bg-[#173B63] px-5 py-2.5 text-sm font-semibold text-white" data-testid="guia-save">Guardar guía</button>}</div>
      {msg && <p className="mt-2 text-sm" role="status">{msg}</p>}
      <div className="mt-4 space-y-2">{STEPS.map((name, i) => { const s = i + 1; return (
        <section key={s} className="rounded-2xl border border-[#E6E1D6] bg-white" data-testid={"guia-sec-" + s}>
          <button type="button" onClick={() => setOpen(open === s ? 0 : s)} className="flex min-h-12 w-full items-center justify-between px-4 py-3 text-left font-semibold text-[#173B63]" aria-expanded={open === s}>{s}. {name}<span>{open === s ? "−" : "+"}</span></button>
          {open === s && <div className="space-y-3 px-4 pb-4">{FIELDS.map(([k, l]) => (<div key={k}><p className="text-xs font-semibold uppercase tracking-wide text-[#718096]">{l}</p><textarea rows={k === "tiempo" ? 1 : 3} value={f[s + "_" + k] || ""} onChange={(e) => set(s + "_" + k, e.target.value)} readOnly={!owner} placeholder="[Pendiente]" className="mt-1 w-full rounded-xl border border-[#d9d4c8] bg-white p-3 text-base text-[#172B42]" /></div>))}</div>}
        </section>); })}</div>
    </div>);
}
