import { useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { useSubmitWork } from "./useSubmitWork";

export default function FillBlock({ block, sessionSlug, sectionKey }) {
  const [values, setValues] = useState({});
  const mutation = useSubmitWork();
  const result = mutation.data;
  const complete = block.blanks.every((blank) => (values[blank.id] ?? "").trim().length > 0);

  const submit = () => {
    const readable = block.blanks.map((blank) => `${blank.label}: ${values[blank.id]}`).join(" · ");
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
      <p className="text-[10px] uppercase tracking-[0.22em] text-brand-muted">Completa</p>
      <p className="font-reading mt-2 text-[18px] leading-[1.7] text-brand-cream">{block.prompt}</p>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {block.blanks.map((blank) => {
          const detail = result?.details?.find((d) => d.blankId === blank.id);
          return (
            <label
              key={blank.id}
              className="flex items-center gap-2 rounded-xl border border-brand-line bg-brand-ink/40 px-3 py-2.5"
            >
              <span className="w-16 shrink-0 text-sm text-brand-muted">{blank.label}</span>
              <input
                value={values[blank.id] ?? ""}
                onChange={(e) => setValues((prev) => ({ ...prev, [blank.id]: e.target.value }))}
                disabled={result?.correct}
                className={`font-reading w-full bg-transparent text-[15px] outline-none placeholder:text-brand-muted/50 ${
                  detail ? (detail.ok ? "text-brand-teal" : "text-brand-amber") : "text-brand-cream"
                }`}
                placeholder="…"
              />
              {detail?.ok && <Check className="h-4 w-4 shrink-0 text-brand-teal" />}
            </label>
          );
        })}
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
          <p className="text-sm font-medium text-brand-cream">
            {result.correct ? "¡Perfecto!" : "Revisa las formas marcadas."}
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
