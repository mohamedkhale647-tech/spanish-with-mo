import RichText from "./RichText";

const TONES = {
  sage: "border-brand-teal/30 bg-brand-teal/10 text-brand-cream",
  amber: "border-brand-amber/35 bg-brand-amber/10 text-brand-cream",
  rose: "border-brand-amber/40 bg-brand-amber/10 text-brand-cream",
};

export default function StaticBlock({ block }) {
  switch (block.type) {
    case "lede":
      return (
        <h2 className="font-display text-[1.75rem] leading-[1.2] tracking-[-0.01em] text-brand-cream sm:text-[2.15rem]">
          {block.text}
        </h2>
      );

    case "prose":
      return (
        <p className="prose-reading">
          <RichText text={block.text} />
        </p>
      );

    case "module":
      return (
        <div className="flex items-baseline justify-between gap-4 border-t border-brand-line pt-6">
          <h3 className="font-display text-xl text-brand-amber">{block.title}</h3>
          {block.time && (
            <span className="shrink-0 text-[10px] uppercase tracking-[0.18em] text-brand-muted">
              {block.time}
            </span>
          )}
        </div>
      );

    case "callout":
      return (
        <div className={`rounded-2xl border px-5 py-4 ${TONES[block.tone] ?? TONES.sage}`}>
          {block.title && (
            <p className="text-[10px] uppercase tracking-[0.2em] text-brand-muted">{block.title}</p>
          )}
          <p className="font-reading mt-1.5 text-[15.5px] leading-[1.8]">
            <RichText text={block.text} />
          </p>
        </div>
      );

    case "list": {
      const Tag = block.ordered ? "ol" : "ul";
      return (
        <div>
          {block.title && (
            <p className="mb-2 text-[10px] uppercase tracking-[0.22em] text-brand-muted">{block.title}</p>
          )}
          <Tag className={`space-y-3 ${block.ordered ? "list-decimal pl-5" : ""}`}>
            {block.items.map((item, index) => (
              <li
                key={index}
                className="font-reading flex gap-2.5 text-[15.5px] leading-[1.8] text-brand-cream/85"
              >
                {!block.ordered && <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-amber" />}
                <span>
                  <RichText text={item} />
                </span>
              </li>
            ))}
          </Tag>
        </div>
      );
    }

    case "phrases":
      return (
        <div>
          {block.title && (
            <p className="mb-2 text-[10px] uppercase tracking-[0.22em] text-brand-muted">{block.title}</p>
          )}
          <div className="flex flex-wrap gap-2">
            {block.items.map((item, index) => (
              <span
                key={index}
                className="font-reading rounded-full border border-brand-line bg-brand-surface px-3.5 py-1.5 text-[14px] text-brand-cream/90"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      );

    case "quotes":
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          {block.items.map((item) => (
            <figure key={item.name} className="rounded-2xl border border-brand-line bg-brand-surface p-4">
              <figcaption className="flex items-center justify-between">
                <span className="font-display text-lg text-brand-cream">{item.name}</span>
                <span className="text-[9px] uppercase tracking-[0.16em] text-brand-teal">{item.tag}</span>
              </figcaption>
              <blockquote className="font-reading mt-2 text-[15px] leading-[1.8] text-brand-cream/80">
                «{item.text}»
              </blockquote>
            </figure>
          ))}
        </div>
      );

    case "reading":
      return (
        <article className="rounded-2xl border border-brand-line bg-brand-surface px-5 py-6 sm:px-7">
          {block.paragraphs.map((paragraph, index) => (
            <p
              key={index}
              className={`font-reading text-[16.5px] leading-[1.95] text-brand-cream/88 ${index > 0 ? "mt-4" : ""}`}
            >
              {paragraph}
            </p>
          ))}
        </article>
      );

    case "compare":
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          {[block.left, block.right].map((side, index) => (
            <div
              key={index}
              className={`rounded-2xl border p-5 ${
                index === 0
                  ? "border-brand-blue/35 bg-brand-blue/10"
                  : "border-brand-plum/35 bg-brand-plum/10"
              }`}
            >
              <p className="text-[10px] uppercase tracking-[0.22em] text-brand-muted">{side.label}</p>
              <p className="font-reading mt-3 text-[17px] leading-snug text-brand-cream">{side.text}</p>
              <p className="mt-2 text-[12.5px] leading-relaxed text-brand-cream/60">{side.note}</p>
            </div>
          ))}
        </div>
      );

    case "conjugation":
      return (
        <div className="overflow-hidden rounded-2xl border border-brand-line bg-brand-surface">
          <p className="border-b border-brand-line bg-brand-ink/50 px-4 py-2.5 text-[11px] uppercase tracking-[0.16em] text-brand-muted">
            {block.title}
          </p>
          <table className="w-full text-[14.5px]">
            <thead>
              <tr className="text-left text-[10px] uppercase tracking-[0.14em] text-brand-muted">
                {block.columns.map((column) => (
                  <th key={column} className="px-4 py-2 font-medium">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="border-t border-brand-line/70">
                  {row.map((cell, cellIndex) => (
                    <td
                      key={cellIndex}
                      className={`px-4 py-2.5 ${
                        cellIndex === 0 ? "text-brand-muted" : "font-reading font-medium text-brand-amber"
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    default:
      return null;
  }
}
