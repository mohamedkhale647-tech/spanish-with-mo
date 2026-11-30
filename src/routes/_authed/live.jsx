import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import NoAccess from "@/components/NoAccess";
import useStudentAccess from "@/hooks/useStudentAccess";
import { base44 } from "@/api/base44Client";
import { saveWork } from "@/lib/server-fns";
import { S04, S04_SECTIONS } from "@/content/session04";
import { Block } from "./s04";
import LiveRoom from "@/components/LiveRoom";

export const Route = createFileRoute("/_authed/live")({
  ssr: false,
  head: () => ({ meta: [{ title: "Clase en vivo · Spanish with Mo" }] }),
  component: LivePage,
});

// Live Class tabs (owner, 29 Nov 02:36). They read the SAME Session 04 content as the Student Book. The mapping of tab to book section is the team's, not the owner's.
const TABS = [
  { key: "vocabulario", label: "Vocabulario", from: ["descubre"] },
  { key: "reading", label: "Reading", from: ["comprende"] },
  { key: "speaking", label: "Speaking", from: ["comunica"] },
  { key: "cinema", label: "Cinema", from: ["mira"] },
  { key: "final", label: "Final Tasks", from: ["ticket", "despues"] },
];
const rows = (r) => (Array.isArray(r) ? r : r?.items ?? []);

function LivePage() {
  const { user, granted, loading } = useStudentAccess();
  const [tab, setTab] = useState("vocabulario");
  const [mode, setMode] = useState("aula");
  const [subs, setSubs] = useState({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const load = useCallback(async () => {
    try { setSubs(Object.fromEntries(rows(await base44.entities.Submission.filter({ session_slug: S04.slug })).map((x) => [x.activity_id, x]))); } catch { /* ignore */ }
  }, []);
  useEffect(() => { if (user) load(); }, [user, load]);
  if (loading) return <div className="py-16 text-center text-sm">Cargando…</div>;
  if (!granted) return <NoAccess email={user?.email} />;
  const cur = TABS.find((t) => t.key === tab);
  const secs = S04_SECTIONS.filter((s) => cur.from.includes(s.key));
  const send = (sec) => async ({ id, kind, prompt, response, audioUri }) => {
    setBusy(true); setErr("");
    try { await saveWork({ data: { sessionSlug: S04.slug, sectionKey: sec.key, activityId: id, kind, prompt, response, audioUri } }); await load(); } catch { setErr("No se pudo enviar. Inténtalo otra vez."); }
    setBusy(false);
  };
  const modes = (<div className="mb-3 flex gap-1.5">{[["aula", "Aula (pizarra)"], ["s04", "Contenido S04"]].map(([k, l]) => <button key={k} type="button" data-testid={"mode-" + k} onClick={() => setMode(k)} className={`rounded-full px-4 py-2 text-xs font-semibold ${mode === k ? "bg-[#0F2A44] text-white" : "border border-brand-line text-brand-cream"}`}>{l}</button>)}</div>);
  if (mode === "aula") return <div>{modes}<LiveRoom /></div>;
  return (
    <div className="space-y-5" data-testid="live-page">{modes}
      <div><p className="text-[10px] uppercase tracking-[0.26em] text-brand-muted">{S04.level} · {S04.number}</p><h1 className="mt-1 font-display text-3xl text-brand-cream">Clase en vivo</h1></div>
      <nav aria-label="Clase en vivo" className="flex gap-1.5 overflow-x-auto">{TABS.map((t, i) => (<button key={t.key} type="button" data-testid={"live-tab-" + t.key} aria-current={t.key === tab} onClick={() => setTab(t.key)} className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold ${t.key === tab ? "bg-[#0F2A44] text-white" : "border border-brand-line text-brand-cream"}`}>{i + 1}. {t.label}</button>))}</nav>
      <div className="mx-auto max-w-2xl space-y-8 rounded-3xl bg-[#FBFAF7] p-5">
        {secs.map((sec) => sec.screens.map((sc, si) => (
          <section key={sec.key + si} className="space-y-4"><h2 className="font-display text-xl font-bold text-[#173B63]">{sc.title}</h2>
            {sc.blocks.map((b, i) => <Block key={sec.key + si + i} b={b} sec={sec} sub={b.id ? subs[b.id] : null} send={send(sec)} busy={busy} />)}</section>
        )))}
        {err && <p role="alert" className="text-sm text-[#b3261e]">{err}</p>}
      </div>
    </div>
  );
}
