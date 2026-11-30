import { createFileRoute } from "@tanstack/react-router";
import useStudentAccess from "@/hooks/useStudentAccess";
import { useAuth } from "@/lib/AuthContext";
import { groupLetter } from "@/lib/zoom";
import TodayClass from "@/components/TodayClass";

export const Route = createFileRoute("/_authed/grupo/$g")({
  ssr: false,
  head: () => ({ meta: [{ title: "Grupo · Spanish with Mo" }] }),
  component: GroupPage,
});
function GroupPage() {
  const { g } = Route.useParams();
  const { isAdmin, loading } = useStudentAccess();
  const { profile } = useAuth();
  if (loading) return null;
  const ok = isAdmin || (profile && groupLetter(profile.group) === groupLetter(g));
  if (!ok) return (<div data-testid="no-group-access" className="mx-auto max-w-md py-16 text-center"><h1 className="font-display text-3xl text-brand-cream">No tienes acceso a este grupo</h1><p className="mt-3 text-sm text-brand-muted">Tu código abre solo tu propio grupo y nivel.</p></div>);
  return (<div className="space-y-6"><h1 className="font-display text-3xl text-brand-cream">Grupo {groupLetter(g)}</h1><TodayClass group={g} level={isAdmin ? "B1.1" : profile.level} /></div>);
}
