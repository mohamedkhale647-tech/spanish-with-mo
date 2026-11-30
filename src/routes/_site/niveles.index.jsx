import { createFileRoute } from "@tanstack/react-router";
import LevelCards from "@/components/LevelCards";
import { LEVELS_HEADER } from "@/content/sessions";

export const Route = createFileRoute("/_site/niveles/")({
  head: () => ({ meta: [{ title: "Niveles · Spanish with Mo" }] }),
  component: () => (
    <div className="mx-auto max-w-4xl px-5 py-12">
      <h1 className="font-display text-4xl text-brand-cream">Niveles</h1>
      <p className="mt-2 text-base text-brand-muted">{LEVELS_HEADER}</p>
      <div className="mt-8"><LevelCards /></div>
    </div>
  ),
});
