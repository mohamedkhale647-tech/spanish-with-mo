import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getFlags } from "@/lib/flags";
import { getPublicContent, hoursText, totals, itemKey } from "@/lib/content";
import { useT } from "@/lib/i18n";
import { priceLabel } from "@/lib/priceLabel";
import { LEVELS, LEVELS_HEADER, SESSIONS_PER_SUB, EXISTING } from "@/content/sessions";

export const Route = createFileRoute("/_site/subnivel/$code")({
  head: () => ({ meta: [{ title: "Subnivel · Spanish with Mo" }] }),
  component: () => {
    const { t } = useT();
    const { code } = Route.useParams();
    const [items, setItems] = useState({});
    const [show, setShow] = useState(null);
    useEffect(() => { getFlags().then((f) => setShow(!!f.showCurriculum)); }, []);
    useEffect(() => { getPublicContent().then(setItems); }, []);
    const l = LEVELS.find((x) => x.subs.includes(code));
    if (!l) return <p className="py-16 text-center text-brand-muted">Subnivel no encontrado. <Link to="/niveles" className="underline">Volver</Link></p>;
    return (
      <div className="mx-auto max-w-3xl px-5 py-12">
        <Link to="/nivel/$level" params={{ level: l.code }} className="text-sm text-brand-muted underline">← {l.code}</Link>
        <h1 className="mt-2 font-display text-4xl text-brand-cream">{code}</h1>
        {show !== true && <div className="mt-8 rounded-2xl border border-brand-line bg-brand-surface/60 p-8 text-center" data-testid="curr-soon"><p className="text-2xl font-semibold text-brand-cream">{t("Próximamente")}</p></div>}
        {show === true && <>
        {(() => { const t = totals(code, items); return <p className="mt-1 text-lg font-semibold text-brand-cream" data-testid="sub-total">9 sesiones - {String(t.hours).replace(".", ",")} horas - {priceLabel(code)}</p>; })()}
        <p className="mt-2 text-base text-brand-muted">{LEVELS_HEADER}</p>
        <div className="mt-8 space-y-3" data-testid="session-cards">
          {Array.from({ length: SESSIONS_PER_SUB }, (_, i) => i + 1).map((n) => {
            const ex = EXISTING[code]?.[n]; const it = items[itemKey(code, n)]; const title = it?.t || ex?.title;
            return (
              <div key={n} className="rounded-2xl border border-brand-line bg-brand-surface/60 p-5">
                <p className="text-lg font-semibold text-brand-cream">Sesión {n}{title ? ` - ${title}` : ""}</p>
                {it?.x && <p className="mt-1 text-base text-brand-cream/80">{it.x}</p>}
                <p className="mt-1 text-sm font-semibold text-brand-cream">{hoursText(it?.d || 2)}</p>
                {ex?.href ? <a href={ex.href} className="mt-2 inline-block text-sm font-semibold text-[#8A6D12] underline">Abrir sesión</a> : null}
              </div>
            );
          })}
        </div>
        {Array.from({ length: SESSIONS_PER_SUB }, (_, i) => i + 1).some((n) => !EXISTING[code]?.[n]?.href) && <p className="mt-4 text-sm text-brand-muted" data-testid="soon-once">{t("Próximamente")}</p>}
        </>}
      </div>
    );
  },
});
