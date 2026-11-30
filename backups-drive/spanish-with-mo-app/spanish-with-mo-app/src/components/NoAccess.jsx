import { Link } from "@tanstack/react-router";
export default function NoAccess({ email }) {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <p className="text-[10px] uppercase tracking-[0.26em] text-brand-muted">Acceso</p>
      <h1 className="mt-3 font-display text-3xl text-brand-cream">Todavía no tienes acceso</h1>
      <p className="mt-3 text-sm leading-relaxed text-brand-muted">
        {email ? `Entraste como ${email}. ` : ""}Escribe tu código personal en la página de entrada para vincular tu cuenta. Si no tienes código, pídeselo a Mo.
      </p>
      <Link to="/login" className="mt-6 inline-flex rounded-full bg-brand-amber px-5 py-3 text-sm font-medium text-brand-ink">Ir a entrar</Link>
    </div>
  );
}
