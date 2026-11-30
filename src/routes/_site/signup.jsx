import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { COUNTRIES, submitRequest, DEMO } from "@/lib/swm";
import ContactButtons from "@/components/ContactButtons";
import { TIERS } from "@/content/placement";

export const Route = createFileRoute("/_site/signup")({
  validateSearch: (s) => ({ lvl: typeof s.lvl === "string" ? s.lvl : "", score: Number(s.score) || 0, plan: typeof s.plan === "string" ? s.plan : "" }),
  head: () => ({ meta: [{ title: "Inscripción · Spanish with Mo" }] }),
  component: Page,
});

const inp = "mt-1 w-full rounded-xl border border-brand-line bg-white px-4 py-3 text-lg text-[#0F2A44]";
function Page() {
  const { lvl, score, plan } = Route.useSearch();
  const [f, setF] = useState({ name: "", email: "", whatsapp: "", country: "Egipto", age: "", level: TIERS.includes(lvl) ? lvl : "A1.1" });
  const [state, setState] = useState("idle");
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const valid = f.name.trim().length > 1 && /^\S+@\S+\.\S+$/.test(f.email.trim()) && f.whatsapp.replace(/\D/g, "").length >= 8;
  const send = async () => {
    setState("sending"); setErr("");
    try { await submitRequest({ ...f, score, plan }); setState("done"); }
    catch { setState("idle"); setErr("No se pudo enviar ahora. Inténtalo de nuevo en unos minutos o escribe a Mo por WhatsApp."); }
  };
  if (state === "done") return (
    <div className="mx-auto max-w-xl px-5 py-14" data-testid="signup-done">
      <h1 className="text-3xl font-bold text-brand-cream">¡Solicitud enviada!</h1>
      <p className="mt-3 text-lg text-brand-cream/80">Mo revisa tu solicitud y te envía tu código de acceso. Con ese código entras con Join.</p>
      <p className="mt-4 text-base text-brand-cream">No se paga en esta página. Mo te explica los siguientes pasos.</p>
      <ContactButtons className="mt-3" />
            <Link to="/" className="mt-6 inline-block rounded-full bg-brand-amber px-7 py-3 text-lg font-semibold text-[#0F2A44]">Volver al inicio</Link>
    </div>);
  return (
    <div className="mx-auto max-w-xl px-5 py-10">
      <h1 className="text-3xl font-bold text-brand-cream">Inscripción</h1>
      {score > 0 && <p className="mt-2 text-base text-brand-cream/80">Resultado de tu prueba: {score}/100 · nivel sugerido {lvl}</p>}
      <div className="mt-5 grid gap-4">
        <label className="text-base text-brand-cream">Nombre<input className={inp} value={f.name} onChange={set("name")} /></label>
        <label className="text-base text-brand-cream">Correo<input type="email" className={inp} value={f.email} onChange={set("email")} /></label>
        <label className="text-base text-brand-cream">WhatsApp (con código de país)<input inputMode="tel" className={inp} value={f.whatsapp} onChange={set("whatsapp")} placeholder="+__ ___ ____" /></label>
        <label className="text-base text-brand-cream">Edad<input type="number" inputMode="numeric" min="5" max="99" className={inp} value={f.age} onChange={set("age")} /></label>
        <label className="text-base text-brand-cream">País<select className={inp} value={f.country} onChange={set("country")}>{COUNTRIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label className="text-base text-brand-cream">Nivel<select className={inp} value={f.level} onChange={set("level")}>{TIERS.map((c) => <option key={c}>{c}</option>)}</select></label>
      </div>
      {plan && <p className="mt-4 rounded-xl bg-[#F6F0D8] p-3 text-base text-[#0F2A44]">Plan elegido: {plan}. No se paga en esta página.</p>}
      {err && <p role="alert" className="mt-3 text-base text-[#b3261e]">{err}</p>}
      <button type="button" disabled={!valid || state === "sending"} onClick={send} className="mt-6 w-full rounded-full bg-brand-amber px-7 py-3.5 text-lg font-semibold text-[#0F2A44] disabled:opacity-40">{state === "sending" ? "Enviando…" : "Enviar solicitud"}</button>
    </div>);
}
