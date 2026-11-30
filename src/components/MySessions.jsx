import { Link } from "@tanstack/react-router";
import { BookOpen, ArrowRight, Lock } from "lucide-react";
import { SESSIONS } from "@/content/sessions";
// Shows only the student's own level. Real content only: sessions with a page open it, the rest say "En preparación". Nothing invented.
const pageOf = (x) => x.level === "B1.1" && (x.number === 3 || x.number === 4);
export default function MySessions({ level }) {
  const lv = level && level.includes(".") ? level : "B1.1";
  const mine = SESSIONS.filter((x) => x.level === lv).sort((a, b) => a.number - b.number);
  return (
    <section data-testid="my-sessions" className="rounded-3xl border border-brand-line bg-white p-5">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-[#173B63]"><BookOpen className="h-5 w-5" />Mis sesiones · {lv}</h2>
      {mine.length === 0 ? <p className="mt-3 text-sm text-slate-500">Las sesiones de {lv} están en preparación.</p> : (
        <ul className="mt-3 -mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-2">
          {mine.map((x) => { const ok = pageOf(x); const body = (<><span className="font-display text-2xl text-[#8A6D12]">{String(x.number).padStart(2, "0")}</span><span className="mt-1 line-clamp-3 text-sm font-medium text-[#173B63]">{x.title}</span><span className="mt-2 inline-flex items-center gap-1 text-xs text-slate-500">{ok ? <>Abrir <ArrowRight className="h-3.5 w-3.5" /></> : <><Lock className="h-3 w-3" />En preparación</>}</span></>);
            const cls = "flex h-full min-h-[132px] w-44 shrink-0 snap-start flex-col rounded-2xl border border-brand-line bg-white p-4";
            return <li key={x.slug}>{ok ? <Link to="/sesion/$sub/$n" params={{ sub: x.level, n: String(x.number) }} className={cls + " hover:bg-slate-50"}>{body}</Link> : <div className={cls + " opacity-70"}>{body}</div>}</li>; })}
        </ul>)}
    </section>
  );
}
