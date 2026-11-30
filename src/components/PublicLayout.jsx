import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import LangSwitch from "@/components/LangSwitch";
import ContactButtons from "@/components/ContactButtons";
import Community from "@/components/Community";
import { useT } from "@/lib/i18n";
import { setJoin } from "@/lib/joinFlag";
import { CONTACT } from "@/lib/contact";

export default function PublicLayout({ children }) {
  const { t } = useT();
  return (
    <div className="flex min-h-screen flex-col bg-brand-ink">
      <header className="sticky top-0 z-40 border-b border-brand-line bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-2 px-4 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/assets/logo-mo.png" alt="Spanish with Mo" className="h-9 w-9 rounded-full object-cover" />
            <span className="leading-none">
              <span className="block font-display text-[16px] tracking-tight text-brand-cream">Spanish with Mo</span>
              <span className="mt-1 block text-[9px] uppercase tracking-[0.22em] text-brand-muted">{t("Academia de español")}</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-7 text-sm text-brand-muted md:flex">
            <Link to="/niveles" className="hover:text-brand-cream">{t("Niveles")}</Link>
            <Link to="/placement" className="hover:text-brand-cream">{t("Prueba de nivel")}</Link>
            <Link to="/jobs" className="hover:text-brand-cream">{t("Empleos")}</Link>
            <Link to="/contact" className="hover:text-brand-cream">{t("Contacto")}</Link>
          </nav>
          <div className="flex items-center gap-2">
            <LangSwitch />
            <Link to="/login" onClick={setJoin} data-testid="join-top" className="inline-flex items-center gap-1.5 rounded-full bg-brand-cream px-4 py-2 text-sm font-medium text-white">
              Únete · Join<ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-brand-line bg-white">
        <div className="mx-auto w-full max-w-6xl px-5 py-10 text-sm text-brand-muted lg:px-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="font-display text-base text-brand-cream">Spanish with Mo</p>
              <p className="mt-1 text-xs">{t("Clases en vivo por Zoom · Niveles {l} - Test diagnóstico", { l: CONTACT.levelsLabel })}</p>
              <ContactButtons className="mt-3" />
            </div>
            <div className="max-w-xs"><Community compact /></div>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-5 text-xs">
            <Link to="/join" className="hover:text-brand-cream">{t("Pedir acceso")}</Link>
            <Link to="/login" onClick={setJoin} className="hover:text-brand-cream">Join</Link>
            <span className="text-brand-muted/60">© {new Date().getFullYear()} Spanish with Mo</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
