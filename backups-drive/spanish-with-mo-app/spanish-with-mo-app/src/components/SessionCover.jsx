import { cn } from "@/lib/utils";

export default function SessionCover({ number, level = "B1.1", title, grammar, className, compact = false }) {
  return (
    <div
      className={cn(
        "relative aspect-square overflow-hidden rounded-[1.1rem] border border-brand-line bg-brand-surface text-brand-cream",
        className
      )}
    >
      <svg
        className="pointer-events-none absolute -right-1/4 -top-1/4 h-[150%] w-[150%] opacity-60"
        viewBox="0 0 200 200"
        aria-hidden="true"
      >
        {[40, 62, 84, 106].map((r) => (
          <circle key={r} cx="150" cy="50" r={r} fill="none" stroke="#E2A651" strokeOpacity="0.18" strokeWidth="0.8" />
        ))}
        <circle cx="150" cy="50" r="4" fill=" #E2A651" fillOpacity="0.9" />
      </svg>

      <div className={compact ? "relative flex h-full flex-col justify-between p-4" : "relative flex h-full flex-col justify-between p-6"}>
        <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.28em] text-brand-blue/80">
          {!compact && <span>Spanish with Mo</span>}
          <span>{level}</span>
        </div>

        <div>
          <p className={compact ? "font-display text-3xl leading-none text-brand-amber" : "font-display text-5xl leading-none text-brand-amber"}>
            {String(number).padStart(2, "0")}
          </p>
          <h3 className={compact ? "mt-3 font-display text-[15px] leading-tight text-brand-cream" : "mt-3 font-display text-2xl leading-tight text-brand-cream"}>
            {title}
          </h3>
          <div className={compact ? "mt-3 h-px w-8 bg-brand-amber/70" : "mt-4 h-px w-16 bg-brand-amber/70"} />
          {grammar && (
            <p className={compact ? "mt-3 text-[10px] text-brand-muted" : "mt-3 text-xs text-brand-muted"}>{grammar}</p>
          )}
        </div>
      </div>
    </div>
  );
}
