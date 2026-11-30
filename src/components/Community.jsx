import { useContact } from "@/components/ContactButtons";
import { useT } from "@/lib/i18n";
import { getCommunityUrl } from "@/lib/contact";
export default function Community({ compact = false }) {
  const s = useContact(); const { t } = useT();
  const link = getCommunityUrl(s?.communityLink) || "";
  return (
    <section className={compact ? "mt-6 rounded-2xl border border-brand-line bg-white p-5" : "px-5 py-12 lg:px-8"} data-testid="community">
      <div className={compact ? "" : "mx-auto w-full max-w-6xl rounded-2xl border border-brand-line bg-white p-6 shadow-sm"}>
        <h2 className="font-display text-2xl text-brand-cream">{t("Únete a la comunidad")}</h2>
        <p className="mt-1 text-sm text-brand-muted">{t("Solo anuncios · Solo Mo envía mensajes · Lanzamientos y novedades")}</p>
        {link ? <a href={link} target="_blank" rel="noreferrer" className="mt-3 inline-flex rounded-full bg-brand-amber px-5 py-2.5 text-sm font-semibold text-[#0F2A44]">Join WhatsApp Community</a> : <p className="mt-3 text-sm text-brand-muted">{t("El enlace llegará pronto.")}</p>}
      </div>
    </section>);
}
