import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getPublicContent, totals } from "@/lib/content";
import { getFlags } from "@/lib/flags";
import { useT } from "@/lib/i18n";
import { priceLabel } from "@/lib/priceLabel";
import { LEVELS, LEVELS_HEADER } from "@/content/sessions";

export const Route = createFileRoute("/_site/nivel/$level")({
  head: () => ({ meta: [{ title: "Nivel · Spanish with Mo" }] }),
  component: () => {
    const { t } = useT();
    const { level } = Route.useParams();
    const [items, setItems] = useState({});
    const [show, setShow] = useState(false);
    useEffect(() => { getFlags().then((f) => setShow(!!f.showCurriculum)); }, []);
    useEffect(() => { getPublicContent().then(setItems); }, []);
    const l = LEVELS.find((x) => x.code === level);
    if (!l) return <p className="py-16 text-center text-brand-muted">Nivel no encontrado. <Link to="/niveles" className="underline">Volver</Link></p>;
    return (
      <div className="mx-auto max-w-4xl px-5 py-12">
        <Link to="/niveles" className="text-sm text-brand-muted underline">← Niveles</Link>
        <h1 className="mt-2 font-display text-4xl text-brand-cream">{l.code} · {l.name}</h1>
        <p className="mt-2 text-base text-brand-muted">{LEVELS_HEADER}</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-3" data-testid="sub-cards">
          {l.subs.map((s) => (
            <Link key={s} to="/subnivel/$code" params={{ code: s }} className="rounded-2xl border border-brand-line bg-brand-surface/60 p-6 transition-all hover:-translate-y-1 hover:border-brand-amber/60">
              <span className="font-display text-3xl text-brand-cream">{s}</span>
              <p className="mt-3 text-sm text-brand-muted">{show ? (() => { const t = totals(s, items); return `9 sesiones - ${String(t.hours).replace(".", ",")} horas - ${priceLabel(s)}`; })() : ""}</p>
            </Link>
          ))}
        </div>
        {!show && <p className="mt-6 text-base text-brand-muted" data-testid="soon-once">{t("Próximamente")}</p>}
      </div>
    );
  },
});
