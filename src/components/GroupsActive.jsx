import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { watchGroups, seatsLeft } from "@/lib/seats";
import { useT } from "@/lib/i18n";
import { fmtDate, groupWhen } from "@/lib/dates";

export default function GroupsActive() {
  const [gs, setGs] = useState(null); const { t, lang } = useT();
  useEffect(() => watchGroups(setGs), []);
  return (
    <section id="grupos" className="px-5 py-14 lg:px-8" data-testid="groups-active">
      <div className="mx-auto w-full max-w-6xl">
        <h2 className="font-display text-3xl text-brand-cream sm:text-4xl">{t("Grupos activos ahora")}</h2>
        {gs && !gs.length && <p className="mt-6 text-lg text-brand-muted">{t("Pronto abriremos nuevos grupos.")}</p>}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(gs || []).map((g) => {
            const left = seatsLeft(g);
            return (
              <div key={g.id} className="rounded-2xl border border-brand-line bg-white p-5 shadow-sm" data-testid="group-card">
                <p className="font-display text-3xl text-brand-cream">{g.level}</p>
                <p className="mt-2 text-base text-brand-cream">{t("Empieza")}: {fmtDate(g.startDate, lang)}</p>
                <p className="text-sm text-brand-muted">{groupWhen(g, lang)}</p>
                <p className={`mt-1 text-base font-semibold ${left <= 2 ? "text-[#B3261E]" : "text-[#1F6B5E]"}`} data-testid="seats-left">{left > 0 ? (left === 1 ? t("Queda 1 lugar") : t("Quedan {n} lugares", { n: left })) : t("Completo")}</p>
                <Link to="/g/$gid" params={{ gid: g.id }} className="mt-4 inline-block rounded-full border border-brand-cream/40 px-4 py-2 text-sm font-semibold text-brand-cream hover:bg-brand-cream/5" data-testid="ver-grupo">{t("Ver grupo")}</Link>
              </div>);
          })}
        </div>
      </div>
    </section>);
}
