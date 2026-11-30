const DAYS = 40;

export default function ActivityStrip({ submissions }) {
  const counts = new Map();
  submissions.forEach((item) => {
    if (!item.created_date) return;
    const key = new Date(item.created_date).toISOString().slice(0, 10);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  });

  const today = new Date();
  const days = Array.from({ length: DAYS }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (DAYS - 1 - index));
    const key = date.toISOString().slice(0, 10);
    return { key, count: counts.get(key) ?? 0, label: date.toLocaleDateString("es-ES", { day: "2-digit", month: "short" }) };
  });

  const activeDays = days.filter((day) => day.count > 0).length;

  return (
    <div className="rounded-2xl border border-brand-line bg-brand-surface p-5 sm:p-6">
      <div className="flex items-baseline justify-between">
        <p className="text-sm font-medium text-brand-cream">Constancia · últimos 40 días</p>
        <p className="text-[11px] text-brand-muted">{activeDays} días con actividad</p>
      </div>
      <div className="mt-4 grid grid-cols-10 gap-1.5">
        {days.map((day) => (
          <div
            key={day.key}
            title={`${day.label} · ${day.count} actividad(es)`}
            className={`aspect-square rounded-[4px] ${
              day.count === 0
                ? "bg-brand-ink ring-1 ring-inset ring-brand-line"
                : day.count < 3
                  ? "bg-brand-amber/35"
                  : day.count < 6
                    ? "bg-brand-amber/65"
                    : "bg-brand-amber"
            }`}
          />
        ))}
      </div>
      <p className="mt-3 text-[11px] text-brand-muted">Cada cuadro es un día de los últimos 40.</p>
    </div>
  );
}
