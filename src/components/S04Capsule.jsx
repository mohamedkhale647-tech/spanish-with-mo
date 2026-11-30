import { S04_SECTIONS } from "@/content/session04";
import { X, Printer } from "lucide-react";
import { createPortal } from "react-dom";
// Cápsula del día (student version). Built ONLY from the existing Sesión 04 "Taller de gramática" text, verbatim: observation lines, rules and examples.
// No exercise prompts, no answers, no keys. Teacher-with-solutions version is not part of this component.
const PRINT_CSS = `@media print{body>*:not([data-testid=capsule]){display:none!important}[data-testid=capsule],[data-testid=capsule] *{visibility:visible!important}[data-testid=capsule]{position:static!important;overflow:visible!important;background:none!important;padding:0!important}[data-testid=capsule-sheet]{position:static!important;width:100%;max-width:none!important;box-shadow:none!important}body{height:auto!important}.no-print{display:none!important}@page{size:A4;margin:16mm}}`;
export default function S04Capsule({ onClose }) {
  const sec = S04_SECTIONS.find((s) => s.key === "taller");
  const screens = (sec?.screens || []).map((sc) => ({ title: sc.title, blocks: (sc.blocks || []).filter((b) => b.type === "p" || b.type === "list").filter((b) => !(b.type === "p" && /^(observa|completa)[:.]?$/i.test((b.text || "").trim()))) })).filter((s) => s.blocks.length).filter((s) => /^[A-D]\./.test(s.title));
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Cápsula del día" data-testid="capsule" className="fixed inset-0 z-[110] overflow-y-auto bg-slate-900/40 p-3 sm:p-8">
      <style>{PRINT_CSS}</style>
      <div data-testid="capsule-sheet" className="mx-auto max-w-2xl rounded-2xl bg-white p-5 text-[#173B63] shadow-xl">
        <div className="no-print flex items-center justify-between gap-2"><button type="button" onClick={() => window.print()} data-testid="capsule-print" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#173B63] px-4 text-sm font-semibold text-white"><Printer className="h-4 w-4" />Imprimir / PDF</button><button type="button" aria-label="Cerrar cápsula" onClick={onClose} className="flex h-11 w-11 items-center justify-center"><X /></button></div>
        <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-[#8A6D12]">Sesión 04 · Cápsula del día</p>
        <h1 className="mt-1 text-2xl font-semibold">Tomar decisiones: lo esencial</h1>
        <p className="mt-1 text-sm text-slate-600">Resumen de la gramática de hoy, con las frases del taller. Sin ejercicios.</p>
        {screens.map((s) => (
          <section key={s.title} className="mt-5 break-inside-avoid border-t pt-3">
            <h2 className="text-lg font-semibold">{s.title}</h2>
            {s.blocks.map((b, i) => b.type === "list" ? <ul key={i} className="mt-2 list-disc space-y-1 ps-5 text-[15px]">{b.items.map((t) => <li key={t}>{t}</li>)}</ul> : <p key={i} className="mt-2 text-[15px]">{b.text}</p>)}
          </section>
        ))}
        <p className="mt-6 border-t pt-3 text-xs text-slate-500">Spanish with Mo · Learn Spanish. Build Your Future.</p>
      </div>
    </div>,
    document.body
  );
}
