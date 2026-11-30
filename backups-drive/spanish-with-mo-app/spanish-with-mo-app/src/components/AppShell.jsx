import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { BookOpen, CalendarDays, LayoutDashboard, LogOut, Presentation, Menu } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/lib/AuthContext";

const navItem = "flex items-center gap-2.5 rounded-full px-3.5 py-2 text-sm transition-colors";

export default function AppShell() {
  const { user, logout } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);

  const isAdmin = user?.role === "admin";

  const links = [
    { to: "/dashboard", label: "Panel", icon: LayoutDashboard },
    { to: "/sessions", label: "Sesiones", icon: BookOpen },
    { to: "/calendar", label: "Calendario", icon: CalendarDays },
    { to: "/session/b11-03", label: "Clase", icon: BookOpen },
    ...(isAdmin ? [{ to: "/teacher", label: "Profesor", icon: Presentation }] : []),
  ];

  const active = (to) => pathname === to || (to !== "/dashboard" && pathname.startsWith(to));

  return (
    <div className="min-h-screen bg-brand-ink pb-20 md:pb-0">
      <header className="sticky top-0 z-40 border-b border-brand-line bg-brand-ink/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 md:px-6">
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-amber/40 bg-brand-amber/10 font-display text-sm text-brand-amber">
              M
            </span>
            <span className="leading-none">
              <span className="block font-display text-[16px] text-brand-cream">Spanish with Mo</span>
              <span className="mt-1 block text-[9px] uppercase tracking-[0.24em] text-brand-muted">
                {isAdmin ? "Teacher Mode" : "Student Book"}
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {links.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-2.5 rounded-full px-3.5 py-2 text-sm transition-colors ${
                  active(to)
                    ? "bg-brand-amber text-brand-ink"
                    : "text-brand-muted hover:bg-white/5 hover:text-brand-cream"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-medium text-brand-cream">{user?.full_name || user?.email}</p>
              <p className="text-[10px] uppercase tracking-[0.16em] text-brand-muted">
                {isAdmin ? "Profesor" : "Estudiante"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => logout()}
              className="hidden h-9 w-9 items-center justify-center rounded-full border border-brand-line text-brand-cream transition-colors hover:bg-white/5 md:flex"
              aria-label="Salir"
            >
              <LogOut className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-line text-brand-cream md:hidden"
              aria-label="Menú"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>

        {open && (
          <div className="border-t border-brand-line bg-brand-ink px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              {links.map(({ to, label }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-sm ${
                    active(to) ? "bg-brand-amber text-brand-ink" : "text-brand-cream/80"
                  }`}
                >
                  {label}
                </Link>
              ))}
              <button
                type="button"
                onClick={() => logout()}
                className="rounded-lg px-3 py-2.5 text-left text-sm text-brand-muted"
              >
                Cerrar sesión
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-6 md:px-6 md:py-10">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-brand-line bg-brand-ink/95 backdrop-blur-md md:hidden">
        <div className="mx-auto flex max-w-md items-stretch justify-between px-2 py-1.5">
          {links.slice(0, 4).map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={`flex flex-1 flex-col items-center gap-1 rounded-lg py-2 text-[10px] ${
                active(to) ? "text-brand-amber" : "text-brand-muted"
              }`}
            >
              <Icon className="h-5 w-5" />
              {label}
            </Link>
          ))}
          {isAdmin && (
            <Link
              to="/teacher"
              className={`flex flex-1 flex-col items-center gap-1 rounded-lg py-2 text-[10px] ${
                active("/teacher") ? "text-brand-amber" : "text-brand-muted"
              }`}
            >
              <Presentation className="h-5 w-5" />
              Profesor
            </Link>
          )}
        </div>
      </nav>
    </div>
  );
}
