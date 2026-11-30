import { Link } from "@tanstack/react-router";
import { setJoin } from "@/lib/joinFlag";
export default function NoAccess({ email }) {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <p className="text-[10px] uppercase tracking-[0.26em] text-brand-muted">Acceso</p>
      <h1 className="mt-3 font-display text-3xl text-brand-cream">Todavía no tienes acceso</h1>
      <p className="mt-3 text-sm leading-relaxed text-brand-muted">
        {email ? `Entraste como ${email}. ` : ""}Entra con «Entrar con Google» usando el Gmail que le diste a Mo. Si ese Gmail no está en la lista, pídele que lo añada.
      </p>
      <Link to="/login" onClick={setJoin} className="mt-6 inline-flex rounded-full bg-brand-amber px-5 py-3 text-sm font-medium text-[#0F2A44]">Ir a entrar</Link>
    </div>
  );
}
