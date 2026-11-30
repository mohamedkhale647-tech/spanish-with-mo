import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

export default function PublicLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-brand-ink">
      <header className="sticky top-0 z-40 border-b border-brand-line bg-brand-ink/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 lg:px-8">
          <Link to="/" className="group flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-amber/40 bg-brand-amber/10 font-display text-sm text-brand-amber">
              M
            </span>
            <span className="leading-none">
              <span className="block font-display text-[17px] tracking-tight text-brand-cream">
                Spanish with Mo
              </span>
              <span className="mt-1 block text-[9px] uppercase tracking-[0.26em] text-brand-muted">
                Academia de español
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm text-brand-muted md:flex">
            <a href="#niveles" className="transition-colors hover:text-brand-cream">
              Niveles
            </a>
            <a href="#sesiones" className="transition-colors hover:text-brand-cream">
              Sesiones
            </a>
            <a href="#metodo" className="transition-colors hover:text-brand-cream">
              Método
            </a>
            <Link to="/join" className="transition-colors hover:text-brand-cream">
              Pedir acceso
            </Link>
          </nav>

          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 rounded-full bg-brand-amber px-4 py-2 text-sm font-medium text-brand-ink transition-transform hover:-translate-y-0.5"
          >
            Entrar
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-brand-line bg-brand-ink">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-10 text-sm text-brand-muted sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <div>
            <p className="font-display text-base text-brand-cream">Spanish with Mo</p>
            <p className="mt-1 text-xs">Clases en vivo por Zoom · Niveles A1 a B2</p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs">
            <Link to="/join" className="hover:text-brand-cream">
              Pedir acceso
            </Link>
            <Link to="/login" className="hover:text-brand-cream">
              Entrar
            </Link>
            <span className="text-brand-muted/60">© {new Date().getFullYear()} Spanish with Mo</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
