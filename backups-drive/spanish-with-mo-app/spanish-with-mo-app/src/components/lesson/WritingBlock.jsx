import { useState } from "react";
import { Check, Loader2, Save } from "lucide-react";
import { useSubmitWork } from "./useSubmitWork";

export default function WritingBlock({ block, sessionSlug, sectionKey }) {
  const [text, setText] = useState("");
  const [saved, setSaved] = useState(false);
  const mutation = useSubmitWork();
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  const save = () => {
    mutation.mutate(
      {
        sessionSlug,
        sectionKey,
        activityId: block.id,
        kind: "text",
        prompt: block.prompt,
        response: text,
      },
      { onSuccess: () => setSaved(true) }
    );
  };

  return (
    <div className="rounded-2xl border border-brand-line bg-brand-surface p-5 sm:p-6">
      <p className="text-[10px] uppercase tracking-[0.22em] text-brand-muted">Escribe</p>
      <p className="font-reading mt-2 text-[18px] leading-[1.7] text-brand-cream">{block.prompt}</p>

      <textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setSaved(false);
        }}
        rows={block.rows ?? 3}
        placeholder={block.placeholder}
        className="font-reading mt-3 w-full resize-y rounded-xl border border-brand-line bg-brand-ink/50 px-4 py-3 text-[16px] leading-[1.85] text-brand-cream outline-none transition-colors placeholder:text-brand-muted/50 focus:border-brand-amber/50 focus:bg-brand-ink/80"
      />

      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="text-[11px] text-brand-muted">
          {block.showWordCount ? `${words} palabras` : ""}
        </span>
        <button
          type="button"
          onClick={save}
          disabled={!text.trim() || mutation.isPending}
          className="inline-flex items-center gap-2 rounded-full bg-brand-amber px-4 py-2 text-xs font-medium text-brand-ink disabled:opacity-40"
        >
          {mutation.isPending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : saved ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}
          {saved ? "Guardado" : "Enviar respuesta"}
        </button>
      </div>

      {mutation.isError && (
        <p className="mt-2 text-xs text-brand-amber">No se pudo guardar. Inténtalo otra vez.</p>
      )}
    </div>
  );
}
