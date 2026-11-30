import { Link } from "@tanstack/react-router";
import { LEVELS } from "@/content/sessions";

export default function LevelCards() {
  return (
    <div className="grid gap-4 sm:grid-cols-3" data-testid="level-cards">
      {LEVELS.map((l) => (
        <Link key={l.code} to="/nivel/$level" params={{ level: l.code }} className="group rounded-2xl border border-brand-line bg-brand-surface/60 p-6 transition-all hover:-translate-y-1 hover:border-brand-amber/60">
          <span className="font-display text-4xl leading-none text-brand-cream">{l.code}</span>
          <p className="mt-6 text-base font-semibold text-brand-cream">{l.name}</p>
          <p className="mt-2 text-sm leading-relaxed text-brand-muted">{l.blurb}</p>
        </Link>
      ))}
    </div>
  );
}
