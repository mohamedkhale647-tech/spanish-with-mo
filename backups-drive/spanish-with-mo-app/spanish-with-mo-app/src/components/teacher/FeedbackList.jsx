export default function FeedbackList({ items }) {
  const reviewed = items.filter((item) => item.feedback).slice(0, 8);

  if (reviewed.length === 0) {
    return (
      <p className="rounded-2xl border border-brand-line bg-brand-surface p-5 text-sm text-brand-muted">
        Todavía no hay feedback escrito para este estudiante.
      </p>
    );
  }

  return (
    <ul className="space-y-2.5">
      {reviewed.map((item) => (
        <li key={item.id} className="rounded-2xl border border-brand-line bg-brand-surface p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[10px] uppercase tracking-[0.14em] text-brand-muted">
              {item.section_key} · {item.kind}
            </p>
            {typeof item.score === "number" && item.max_score ? (
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] ${
                  item.score === item.max_score
                    ? "bg-brand-teal/15 text-brand-teal"
                    : "bg-brand-amber/15 text-brand-amber"
                }`}
              >
                {item.score}/{item.max_score}
              </span>
            ) : null}
          </div>
          {item.prompt && <p className="mt-2 text-[12px] text-brand-muted">{item.prompt}</p>}
          <p className="mt-1 font-reading text-[14px] leading-relaxed text-brand-cream">{item.feedback}</p>
        </li>
      ))}
    </ul>
  );
}
