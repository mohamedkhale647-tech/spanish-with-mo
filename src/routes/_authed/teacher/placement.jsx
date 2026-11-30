import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";
import { DEMO } from "@/lib/swm";

export const Route = createFileRoute("/_authed/teacher/placement")({
  ssr: false,
  head: () => ({ meta: [{ title: "Placement tests · Spanish with Mo" }] }),
  component: Page,
});

const draft = (r) => `Hola ${r.name},\n\nGracias por hacer la prueba de nivel de Spanish with Mo. Tu resultado: ${r.score}/100, nivel estimado ${r.level}.\n\nPuntos a reforzar:\n${(r.wrong || []).slice(0, 6).map((w) => "- " + w).join("\n") || "- (ninguno)"}\n\nUn saludo,\nMo`;

function Page() {
  const { user } = useAuth();
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState("");
  const [open, setOpen] = useState(null);
  useEffect(() => {
    if (user?.role !== "admin") return;
    if (DEMO) { setRows(JSON.parse(localStorage.getItem("swm_demo_placement") || "[]")); return; }
    getDocs(collection(db, "placement")).then((s) => setRows(s.docs.map((d) => ({ id: d.id, ...d.data() })))).catch(() => setErr("Could not read placement results (rules for the placement collection are not published yet, or demo mode)."));
  }, [user]);
  if (user?.role !== "admin") return <p className="py-10 text-center">Teacher only.</p>;
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold">Placement test results</h1>
      <p className="mt-1 text-sm text-brand-muted">Adaptive test v2 (A1, A2, B1). Draft test bank, NOT reviewed by a teacher. Voice answer is not built; listening uses the browser voice. Email text below is a DRAFT; nothing is sent automatically.</p>
      {err && <p className="mt-4 text-sm text-[#0E3A6E]">{err}</p>}
      {rows && !rows.length && <p className="mt-4">No results yet.</p>}
      <div className="mt-4 space-y-3">
        {(rows || []).map((r) => (
          <div key={r.id} className="rounded-xl border border-brand-line p-4">
            <p className="text-lg"><b>{r.name}</b> · {r.email} · {r.level} · {r.score}/100 · skipped {r.skipped}</p>
            {r.tiers && <p className="text-sm">{r.tiers.map((t) => `${t.tier}: ${t.c}/${t.n}${t.passed ? "" : " (stopped)"}`).join(" · ")}</p>}
            {r.model && <p className="text-sm">Model {r.model} · V7.1 · skills: {Object.entries(r.skills || {}).map(([k, v]) => `${k} ${v == null ? "na" : v + "%"}`).join(" · ")}</p>}
            {(r.video_answers || []).filter((x) => x.chosen && x.chosen !== "No sé" && !x.correct).slice(0, 4).length > 0 && <p className="text-sm" data-testid="video-answers">Video answers (not auto-scored for dictation): {(r.video_answers || []).map((x) => x.chosen).join(" / ")}</p>}
            {(r.writing || r.writing_text) && <p className="mt-1 rounded-lg bg-[#F6F0D8] p-2 text-sm" data-testid="writing-sample"><b>Writing (to review):</b> {r.writing || r.writing_text}</p>}
            <button type="button" className="mt-1 text-sm underline" onClick={() => setOpen(open === r.id ? null : r.id)}>{open === r.id ? "Hide" : "Wrong answers and email draft"}</button>
            {open === r.id && <div className="mt-2 text-sm"><ul className="list-disc ps-5">{(r.wrong || []).map((w, i) => <li key={i}>{w}</li>)}</ul><textarea readOnly className="mt-3 w-full rounded-lg border p-2" rows={9} value={draft(r)} /></div>}
          </div>))}
      </div>
    </div>);
}
