import { Link } from "@tanstack/react-router";
import { PRICING, SHOW_PRICES, finalPrice, formatPrice } from "@/lib/pricing";
import { CONTACT, getWhatsAppUrl } from "@/lib/contact";
import { AskWhatsApp } from "@/components/ContactButtons";
import { useT } from "@/lib/i18n";

const nf = (n) => formatPrice(n);
export default function PricingBoxes() {
  const { t, lang } = useT();
  const Price = ({ children }) => <span dir="ltr">{children}</span>;
  return (
    <section id="planes" className="px-5 py-14 lg:px-8" data-testid="pricing">
      <div className="mx-auto w-full max-w-6xl">
        <h2 className="font-display text-3xl text-brand-cream sm:text-4xl">{t("Elige tu plan")}</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {PRICING.fullLevel.map((p) => (
            <div key={p.id} className={`rounded-2xl border bg-white p-5 shadow-sm ${p.featured ? "border-brand-amber ring-2 ring-brand-amber" : "border-brand-line"}`} data-testid="plan-full">
              <span className="inline-block rounded-full bg-[#F6F0D8] px-3 py-1 text-xs font-semibold text-[#8A6D12]"><span dir="ltr">{p.badge[lang]}</span></span>
              <h3 className="mt-3 font-display text-2xl text-brand-cream">{p.title[lang]}</h3>
              {SHOW_PRICES ? (<div className="mt-3"><p className="text-sm text-brand-muted line-through"><Price>{nf(p.originalPrice, lang)} {PRICING.currency}</Price></p><p className="text-3xl font-bold text-brand-cream"><Price>{nf(p.finalPrice, lang)} {PRICING.currency}</Price></p></div>) : <p className="mt-3 text-base text-brand-muted">{t("Precio por WhatsApp")}</p>}
              <Link to="/placement" search={{ g: "", plan: p.id }} className="mt-4 inline-flex rounded-full bg-brand-amber px-5 py-2.5 text-sm font-semibold text-[#0F2A44]" data-testid="plan-reservar">{t("Reservar")}</Link>
            </div>))}
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" data-testid="plan-boxes">
          {PRICING.boxes.map((b) => (
            <div key={b.id} className="rounded-2xl border border-brand-line bg-white p-4 shadow-sm">
              <h4 className="font-display text-xl text-brand-cream">{b.id}</h4>
              {SHOW_PRICES ? (b.discount > 0 ? <p className="mt-1 text-sm"><s className="text-brand-muted"><Price>{nf(b.price, lang)}</Price></s> <b className="text-base text-brand-cream"><Price>{nf(finalPrice(b.price, b.discount), lang)} {PRICING.currency}</Price></b> <span dir="ltr" className="inline-block text-xs text-[#8A6D12]">-{nf(b.discount, lang)}%</span></p> : <p className="mt-1 text-base font-bold text-brand-cream"><Price>{nf(b.price, lang)} {PRICING.currency}</Price></p>) : <p className="mt-1 text-sm text-brand-muted">{t("Precio por WhatsApp")}</p>}
            </div>))}
        </div>
        <p className="mt-3 text-sm text-brand-muted">{t("Cada box = 9 sesiones")}</p>
        <div className="mt-4"><AskWhatsApp /></div>
      </div>
    </section>);
}
