import { createFileRoute, Link } from "@tanstack/react-router";
import { Mic, PenLine, Check } from "lucide-react";
import NoAccess from "@/components/NoAccess";
import useStudentAccess from "@/hooks/useStudentAccess";
import { useStudentData } from "@/lib/studentData";
import OwnerItems from "@/components/OwnerItems";
import { LESSON } from "@/content/session03";

export const Route = createFileRoute("/_authed/tasks")({
  ssr: false,
  head: () => ({ meta: [{ title: "Tareas · Spanish with Mo" }] }),
  component: Tasks,
});
const LABEL = { pending: "Pendiente", sent: "Enviada", reviewed: "Revisada" };
const TONE = { pending: "bg-[#FFF3CD] text-[#8A6D12]", sent: "bg-[#E3EEF7] text-[#3E78A8]", reviewed: "bg-[#E7F1EC] text-[#2F8F7F]" };

function Tasks() {
  const { user, granted, loading } = useStudentAccess();
  const d = useStudentData();
  if (loading) return null;
  if (!granted) return <NoAccess email={user?.email} />;
  return (
    <div className="space-y-6">
      <OwnerItems submissions={d.submissions} onChange={d.reload} />
      <div><p className="text-[11px] uppercase tracking-[0.24em] text-brand-muted">{LESSON.title}</p><h1 className="mt-2 font-display text-3xl text-brand-cream">Mis tareas</h1>
        <p className="mt-2 text-sm text-brand-muted">{d.pendingTasks.length} pendientes · {d.tasks.length - d.pendingTasks.length} enviadas. Se calcula con tus envíos reales.</p></div>
      <ul className="space-y-3">
        {d.tasks.map((t) => (
          <li key={t.id}><Link to="/session/$slug/$section" params={{ slug: LESSON.slug, section: t.section }} className="flex items-center gap-4 rounded-3xl border border-brand-line bg-white p-4 hover:bg-black/5">
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${t.kind === "audio" ? "bg-[#E7F1EC] text-[#2F8F7F]" : "bg-[#FFF3CD] text-[#8A6D12]"}`}>{t.kind === "audio" ? <Mic className="h-5 w-5" /> : <PenLine className="h-5 w-5" />}</span>
            <span className="min-w-0 flex-1"><span className="block text-sm font-medium text-brand-cream">{t.prompt}</span><span className="text-xs text-brand-muted">{t.sectionLabel}{t.sub?.feedback ? " · Con feedback de Mo" : ""}</span></span>
            <span className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${TONE[t.status]}`}>{t.status !== "pending" && <Check className="h-3 w-3" />}{LABEL[t.status]}</span>
          </Link></li>
        ))}
      </ul>
    </div>
  );
}
