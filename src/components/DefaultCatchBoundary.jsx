export function DefaultCatchBoundary({ error }) {
  return (<div className="mx-auto max-w-md py-16 text-center text-brand-cream"><p className="font-display text-2xl">Algo salió mal</p><p className="mt-2 text-sm text-brand-muted">{String(error?.message || "")}</p><a href="/app/" className="mt-5 inline-block rounded-full bg-brand-amber px-5 py-2.5 text-sm text-[#0F2A44]">Volver</a></div>);
}
