import { useState } from "react";
// The placement test is not active yet. No questions here on purpose.
export default function TestSoon() {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-4" data-testid="test-soon">
      <button type="button" onClick={() => setOpen((v) => !v)} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-brand-line px-5 py-2.5 text-sm font-medium text-brand-cream" aria-expanded={open}>
        Test de Nivel <span className="rounded-full bg-brand-amber px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0F2A44]">Próximamente · Soon</span>
      </button>
      {open && <p className="mt-3 rounded-2xl border border-brand-line bg-white p-4 text-sm text-brand-cream" data-testid="test-soon-msg" role="status">Muy pronto. Estamos preparando tu test para darte tu nivel exacto.</p>}
    </div>
  );
}
