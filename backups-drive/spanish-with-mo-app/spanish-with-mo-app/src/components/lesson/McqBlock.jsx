import { useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import RichText from "./RichText";
import { useSubmitWork } from "./useSubmitWork";

const LETTERS = ["A", "B", "C", "D", "E"];

export default function McqBlock({ block, sessionSlug, sectionKey }) {
  const [picked, setPicked] = useState(null);
  const mutation = useSubmitWork();
  const result = mutation.data;

  const choose = (index) => {
    if (result?.correct) return;
    setPicked(index);
    mutation.mutate({
      sessionSlug,
      sectionKey,
      activityId: block.id,
      kind: "choice",
      prompt: block.prompt,
      response: block.options[index],
      choice: index,
    });
  };

  return (
    <div className="rounded-2xl border border-brand-line bg-brand-surface p-5 sm:p-6">
      <p className="text-[10px] uppercase tracking-[0.22em] text-brand-muted">Elige la respuesta</p>
      <p className="font-reading mt-2 text-[18px] leading-[1.7] text-brand-cream">
        <RichText text={block.prompt} />
      </p>

      <div className="mt-4 space-y-2">
        {block.options.map((option, index) => {
          const isPicked = picked === index;
          const correct = result?.correct && isPicked;
          const wrong = result && !result.ungraded && !result.correct && isPicked;

          return (
            <button
              key={index}
              type="button"
              onClick={() => choose(index)}
              disabled={mutation.isPending || result?.correct}
              className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3.5 text-left transition-all ${
                correct
                  ? "border-brand-teal/50 bg-brand-teal/15 text-brand-cream"
                  : wrong
                    ? "border-brand-amber/50 bg-brand-amber/12 text-brand-cream"
                    : "border-brand-line bg-brand-ink/40 text-brand-cream/90 hover:border-brand-amber/40 hover:bg-brand-ink/70"
              }`}
            >
              <span
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                  correct
                    ? "bg-brand-teal text-brand-ink"
                    : wrong
                      ? "bg-brand-amber text-brand-ink"
                      : "bg-white/8 text-brand-cream/80"
                }`}
              >
                {correct ? <Check className="h-3.5 w-3.5" /> : wrong ? <X className="h-3.5 w-3.5" /> : LETTERS[index]}
              </span>
              <span className="font-reading text-[15.5px] leading-[1.75]">{option}</span>
            </button>
          );
        })}
      </div>

      {mutation.isPending && <p className="mt-3 text-xs text-brand-muted">Comprobando…</p>}

      {result?.ungraded && (
        <div className="mt-4 rounded-xl border border-brand-line bg-brand-ink/40 px-4 py-3">
          <p className="text-sm font-medium text-brand-cream">Respuesta guardada.</p>
          <p className="font-reading mt-1 text-[14px] leading-[1.75] text-brand-cream/75">Mo la revisa contigo en clase.</p>
        </div>
      )}
      {result && !result.ungraded && (
        <div
          className={`mt-4 rounded-xl border px-4 py-3 ${
            result.correct
              ? "border-brand-teal/30 bg-brand-teal/10"
              : "border-brand-amber/30 bg-brand-amber/10"
          }`}
        >
          <p className="text-sm font-medium text-brand-cream">
            {result.correct ? "¡Correcto!" : "Casi. Vuelve a intentarlo."}
          </p>
          {result.explanation && (
            <p className="font-reading mt-1 text-[14px] leading-[1.75] text-brand-cream/75">
              {result.explanation}
            </p>
          )}
          {!result.correct && (
            <button
              type="button"
              onClick={() => {
                setPicked(null);
                mutation.reset();
              }}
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
