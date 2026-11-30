import useDismiss from "@/hooks/useDismiss";
import { useState } from "react";
import { setLang, useT } from "@/lib/i18n";
export default function LangSwitch() {
  const { lang } = useT(); const [open, setOpen] = useState(false); useDismiss(open, () => setOpen(false), "[data-popup=langsw]");
  const items = [["es", "Español"], ["en", "English"], ["ar", "العربية"]];
  return (
    <div className="relative" data-popup="langsw">
      <button type="button" aria-label="Language" onClick={() => setOpen(!open)} className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-line text-lg" data-testid="lang-btn">🌍</button>
      {open && <div className="absolute end-0 z-50 mt-2 w-36 rounded-xl border border-brand-line bg-white p-1 shadow-lg" data-testid="lang-menu">
        {items.map(([k, n]) => <button key={k} type="button" onClick={() => { setLang(k); setOpen(false); }} className={`block w-full rounded-lg px-3 py-2 text-start text-sm text-[#0F2A44] ${lang === k ? "bg-[#F6F0D8] font-semibold" : ""}`}>{n}</button>)}
      </div>}
    </div>);
}
