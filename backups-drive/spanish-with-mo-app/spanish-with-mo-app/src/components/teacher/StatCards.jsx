export default function StatCards({ stats }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="rounded-2xl border border-brand-line bg-brand-surface p-4">
          <p className="font-display text-2xl text-brand-amber">{stat.value}</p>
          <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-brand-muted">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}
