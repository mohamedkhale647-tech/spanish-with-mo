import { useState } from "react";
import { ChevronDown, Plus, Minus } from "lucide-react";

// Closed-by-default card. VITE_CARD_VARIANT picks the look for the preview comparison (1, 2, 3).
const V = String(import.meta.env.VITE_CARD_VARIANT || "1");
export default function Collapsible({ id, title, hint, icon, num, className = "", children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  const tile = V === "2" ? "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0F2A44] text-[#C9A227]" : V === "3" ? "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#C9A227]/50 bg-[#C9A227]/10 text-[#8A6D12] text-xs font-bold" : "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C9A227]/15 text-[#8A6D12]";
  const shell = V === "2"
    ? `overflow-hidden rounded-3xl bg-white transition-all ${open ? "shadow-[0_18px_40px_-20px_rgba(15,42,68,.45)] ring-1 ring-[#0F2A44]/15" : "shadow-[0_4px_14px_-8px_rgba(15,42,68,.25)] ring-1 ring-brand-line"}`
    : V === "3"
    ? `overflow-hidden rounded-xl bg-white transition-all ${open ? "ring-2 ring-[#C9A227] shadow-[0_10px_28px_-16px_rgba(15,42,68,.4)]" : "ring-1 ring-brand-line"}`
    : `relative overflow-hidden rounded-2xl bg-white transition-all ${open ? "shadow-[0_14px_32px_-18px_rgba(15,42,68,.4)] ring-1 ring-[#C9A227]/60" : "shadow-[0_2px_10px_-6px_rgba(15,42,68,.25)] ring-1 ring-brand-line"}`;
  const head = V === "2" ? (open ? "bg-[#0F2A44] text-white" : "bg-white") : V === "3" ? (open ? "bg-[#C9A227]/10" : "") : (open ? "bg-[#C9A227]/10" : "");
  const titleCls = V === "2" && open ? "text-white" : "text-[#0F2A44]";
  const hintCls = V === "2" && open ? "text-white/70" : "text-brand-muted";
  const chev = V === "2"
    ? <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${open ? "bg-[#C9A227] text-[#0F2A44]" : "bg-[#0F2A44]/8 text-[#0F2A44]"}`}>{open ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}</span>
    : <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${open ? "bg-[#C9A227] text-[#0F2A44]" : "bg-brand-line/50 text-[#0F2A44]"}`}><ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} /></span>;
  return (
    <section data-testid={id} data-open={open ? "1" : "0"} className={`${shell} ${className}`}>
      {V === "1" && <span className={`absolute inset-y-0 left-0 w-1 ${open ? "bg-[#C9A227]" : "bg-transparent"}`} />}
      <button type="button" aria-expanded={open} data-testid={id ? id + "-toggle" : undefined} onClick={() => setOpen(!open)} className={`flex min-h-16 w-full items-center justify-between gap-3 px-4 py-3.5 text-left sm:px-5 ${head}`}>
        <span className="flex min-w-0 items-center gap-3">
          <span className={tile}>{V === "3" ? num : icon}</span>
          <span className="min-w-0"><span className={`block text-[15px] font-bold leading-snug ${titleCls}`}>{title}</span>{hint && <span className={`mt-0.5 block text-[12px] ${hintCls}`}>{hint}</span>}</span>
        </span>
        {chev}
      </button>
      {open && <div className="border-t border-brand-line/70 px-4 pb-5 pt-4 sm:px-5">{children}</div>}
    </section>
  );
}
