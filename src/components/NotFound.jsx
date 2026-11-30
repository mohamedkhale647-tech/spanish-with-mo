import { Link } from "@tanstack/react-router";
export function NotFound() {
  return (<div className="flex min-h-screen flex-col items-center justify-center bg-brand-ink text-center"><p className="font-display text-3xl text-brand-cream">Esta página no existe</p><Link to="/" className="mt-5 rounded-full bg-brand-amber px-5 py-2.5 text-sm text-[#0F2A44]">Volver al inicio</Link></div>);
}
export default NotFound;
