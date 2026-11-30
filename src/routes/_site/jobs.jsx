import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { listJobs } from "@/lib/swm2";

export const Route = createFileRoute("/_site/jobs")({
  head: () => ({ meta: [{ title: "Empleos · Spanish with Mo" }] }),
  component: () => {
    const [js, setJs] = useState(null);
    useEffect(() => { listJobs().then(setJs); }, []);
    return (
      <div className="mx-auto max-w-2xl px-5 py-12">
        <h1 className="text-4xl font-bold text-brand-cream">Empleos con español</h1>
        <div className="mt-6 space-y-3">
          {js && !js.length && <p className="text-lg text-brand-muted">Pronto publicaremos ofertas.</p>}
          {(js || []).map((j) => <div key={j.id} className="rounded-2xl border border-brand-line bg-brand-surface p-5"><p className="text-xl font-semibold text-brand-cream">{j.title}</p><p className="text-base text-brand-muted">{j.city}</p><p className="mt-1 text-base text-brand-cream/80">{j.text}</p></div>)}
        </div>
      </div>);
  },
});
