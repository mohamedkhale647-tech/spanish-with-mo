import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { PRICING, SHOW_PRICES, finalPrice, formatPrice } from "@/lib/pricing";
import { useT } from "@/lib/i18n";

// Reservar -> test -> result -> THIS (choose plan, send a booking request) -> Join after Mo confirms.
// No payment here and nothing opens WhatsApp or email. The request is saved like a normal signup request.
export default function ProcessSteps({ res, plan }) {
  const { t, lang } = useT();
  const lvl = String(res.sub).split(".")[0];
  const full = PRICING.fullLevel.find((p) => p.id === lvl + "-full");
  const box = PRICING.boxes.find((b) => b.id === res.sub);
  const opts = [full && { id: full.id, label: full.title[lang] || full.title.es, price: full.finalPrice }, box && { id: box.id, label: box.id, price: finalPrice(box.price, box.discount) }].filter(Boolean);
  const [sel, setSel] = useState(opts.find((o) => o.id === plan)?.id || opts[0]?.id || "");
  return (
    <div className="mt-6 rounded-2xl border border-brand-line bg-white p-4 text-brand-cream" data-testid="process">
      <p className="text-sm font-semibold uppercase tracking-widest text-brand-muted">{t("Tu proceso")}</p>
      <p className="mt-3 font-semibold">1. {t("Elige tu plan")}</p>
      <div className="mt-2 space-y-2">
        {opts.map((o) => (
          <label key={o.id} className={"flex items-center justify-between gap-3 rounded-xl border p-3 " + (sel === o.id ? "border-brand-amber ring-2 ring-brand-amber" : "border-brand-line")}>
            <span className="flex items-center gap-2"><input type="radio" name="plan" checked={sel === o.id} onChange={() => setSel(o.id)} />{o.label}</span>
            {SHOW_PRICES && <span dir="ltr" className="font-semibold">{formatPrice(o.price)} {PRICING.currency}</span>}
          </label>))}
      </div>
      <p className="mt-4 font-semibold">2. {t("Solicitar reserva")}</p>
      <p className="mt-1 text-sm text-brand-muted">{t("Envías tus datos. Mo revisa tu solicitud. No se paga en esta página.")}</p>
      <Link to="/signup" search={{ lvl: res.sub, score: res.score, plan: sel }} className="mt-2 inline-flex rounded-full bg-brand-amber px-6 py-2.5 font-semibold text-[#0F2A44]" data-testid="request-booking">{t("Solicitar reserva")}</Link>
      <p className="mt-4 font-semibold">3. Join</p>
      <p className="mt-1 text-sm text-brand-muted">{t("Cuando Mo confirme, recibes tu código y entras a tu grupo con Join.")}</p>
    </div>);
}
