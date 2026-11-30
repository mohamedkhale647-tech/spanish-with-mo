import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Clapperboard } from "lucide-react";

export const Route = createFileRoute("/_authed/cinema")({
  ssr: false,
  head: () => ({ meta: [{ title: "Cine · Spanish with Mo" }] }),
  component: Cinema,
});
const LV = ["A1", "A2", "B1", "B2", "C1", "C2"];
const FIELDS = ["Título y miniatura", "Fuente y enlace (legal)", "Nivel y tema", "Vocabulario y verbos útiles", "Expresiones y frases de ejemplo", "Preguntas de comprensión y escucha", "Frases para hablar", "Ejercicios relacionados"];

function Cinema() {
  const [lv, setLv] = useState("B1");
  return (
    <div className="space-y-6">
      <div><p className="text-[11px] uppercase tracking-[0.24em] text-brand-muted">Aprende con cine y vídeo</p><h1 className="mt-2 font-display text-3xl text-brand-cream">Cine</h1>
        <p className="mt-2 max-w-xl text-sm text-brand-muted">Material guiado por el profesor, no un sitio de autoestudio. Mo añade y aprueba cada vídeo; aquí aparecerá por nivel.</p></div>
      <div className="flex flex-wrap gap-2">{LV.map((l) => (<button key={l} onClick={() => setLv(l)} className={`rounded-full px-4 py-2 text-sm ${lv === l ? "bg-[#0F2A44] text-white" : "border border-brand-line bg-white text-brand-cream"}`}>{l}</button>))}</div>
      <div className="rounded-3xl border border-dashed border-brand-line bg-white p-8 text-center">
        <Clapperboard className="mx-auto h-8 w-8 text-[#8A6D12]" />
        <p className="mt-3 font-display text-lg text-brand-cream">Aún no hay vídeos en {lv}</p>
        <p className="mt-1 text-sm text-brand-muted">Estructura lista. Sin vídeos de relleno ni descargas con derechos de autor.</p>
      </div>
      <section className="rounded-3xl border border-brand-line bg-white p-5"><h2 className="font-display text-lg text-brand-cream">Cada vídeo tendrá</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">{FIELDS.map((f) => (<li key={f} className="rounded-xl bg-[#F6F3EC] px-3 py-2 text-sm text-brand-cream">{f}</li>))}</ul></section>
    </div>
  );
}
