import { useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { useSubmitWork } from "./useSubmitWork";

export default function ClassifyBlock({ block, sessionSlug, sectionKey }) {
  const [values, setValues] = useState({});
  const mutation = useSubmitWork();
  const result = mutation.data;
  const complete = block.items.every((item) => values[item.id] !== undefined);

  const submit = () => {
    const readable = block.items
      .map((item) => `${item.name}: ${block.categories[values[item.id]]}`)
      .join(" · ");
    mutation.mutate({
      sessionSlug,
      sectionKey,
      activityId: block.id,
      kind: "choice",
      prompt: block.prompt,
      response: readable,
      values,
    });
  };

  return (
    <div className="rounded-2xl border border-brand-line bg-brand-surface p-5 sm:p-6">
      <p className="text-[10px] uppercase tracking-[0.22em] text-brand-muted">Clasifica</p>
      <p className="font-reading mt-2 text-[18px] leading-[1.7] text-brand-cream">{block.prompt}</p>

      <div className="mt-4 space-y-3">
        {block.items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col gap-2 rounded-xl border border-brand-line bg-brand-ink/40 p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <span className="font-reading text-[15px] font-medium text-brand-cream">{item.name}</span>
            <div className="flex flex-wrap gap-2">
              {block.categories.map((category, index) => {
                const selected = values[item.id] === index;
                return (
                  <button
                    key={category}
                    type="button"
                    disabled={result?.correct}
                    onClick={() => setValues((prev) => ({ ...prev, [item.id]: index }))}
                    className={`rounded-full border px-3 py-1.5 text-[11.5px] transition-colors ${
                      selected
                        ? "border-brand-amber bg-brand-amber text-brand-ink"
                        : "border-brand-line bg-brand-surface text-brand-cream/75 hover:border-brand-amber/40"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={submit}
        disabled={!complete || mutation.isPending || result?.correct}
        className="mt-4 w-full rounded-full bg-brand-amber px-5 py-3 text-sm font-medium text-brand-ink transition-opacity disabled:opacity-40"
      >
        {mutation.isPending ? "Comprobando…" : result?.correct ? "Completado" : "Comprobar"}
      </button>

      {result?.ungraded && (
        <div className="mt-4 rounded-xl border border-brand-line bg-brand-ink/40 px-4 py-3">
          <p className="text-sm font-medium text-brand-cream">Respuesta guardada.</p>
          <p className="font-reading mt-1 text-[14px] leading-[1.75] text-brand-cream/75">Mo la revisa contigo en clase.</p>
        </div>
      )}
      {result && !result.ungraded && (
        <div
          className={`mt-3 rounded-xl border px-4 py-3 ${
            result.correct
              ? "border-brand-teal/30 bg-brand-teal/10"
              : "border-brand-amber/30 bg-brand-amber/10"
          }`}
        >
          <p className="flex items-center gap-1.5 text-sm font-medium text-brand-cream">
            {result.correct ? <Check className="h-4 w-4 text-brand-teal" /> : null}
            {result.correct ? "¡Muy bien!" : "Hay algo que revisar."}
          </p>
          {result.explanation && (
            <p className="font-reading mt-1 text-[14px] leading-[1.75] text-brand-cream/75">
              {result.explanation}
            </p>
          )}
          {!result.correct && (
            <button
              type="button"
              onClick={() => mutation.reset()}
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-brand-amber underline decoration-dotted"
            >
              <RotateCcw className="h-3 w-3" /> Intentar otra vez
            </button>
          )}
        </div>
      )}
    </div>
  );
}
