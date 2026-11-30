import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import AudioReviewPlayer from "@/components/teacher/AudioReviewPlayer";
import { S04, S04_SECTIONS, S04_BLOCK_IDS } from "@/content/session04";

export const Route = createFileRoute("/_authed/teacher/s04")({
  ssr: false,
  head: () => ({ meta: [{ title: "Session 04 · Teacher" }] }),
  component: TeacherS04,
});

const rows = (r) => (Array.isArray(r) ? r : r?.items ?? []);
const parse = (s) => { try { return JSON.parse(s); } catch { return null; } };
// Which Teacher Guide parts go with each Student Book section (my mapping by the guide numbering 1-10, to be confirmed by Mo).
const FOLLOW = { empieza: [1, 2], descubre: [3], comprende: [4], gramatica: [5, 6], mira: [7], practica: [6], comunica: [8], ticket: [9], despues: [10] };
const BLOCKS = Object.fromEntries(S04_SECTIONS.flatMap((s) => s.screens.flatMap((sc) => sc.blocks.filter((b) => b.id).map((b) => [b.id, b]))));

function Answer({ sub, guide }) {
  const b = BLOCKS[sub.activity_id];
  const ans = parse(sub.response);
  const key = guide?.keys?.[sub.activity_id];
  const tkey = guide?.text_keys?.[sub.activity_id];
  if (b?.type === "mcqset" && ans) {
    let ok = 0;
    const lines = b.questions.map((q, i) => {
      const k = key?.[i];
      const good = k ? ans[i] === k : null;
      if (good) ok++;
      return (<li key={i} className="text-sm"><span className={good === null ? "" : good ? "text-[#0E3A6E]" : "text-red-700"}>{good === null ? "•" : good ? "✓" : "✗"}</span> {q.q} <b>{ans[i]}</b>{k && !good ? <span className="text-red-700"> (key: {k})</span> : null}</li>);
    });
    return (<div><ul className="space-y-1">{lines}</ul>{key && <p className="mt-1 text-xs font-semibold">{ok}/{b.questions.length} correct</p>}{!key && <p className="mt-1 text-xs text-amber-700">No answer key loaded. Import the guide below.</p>}</div>);
  }
  if (b?.type === "open" && ans) {
    const norm = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
    let ok = 0;
    const items = b.prompts.map((p, i) => {
      const k = tkey?.[i];
      const asIs = k && /correct as is/i.test(k);
      const target = asIs ? p : k;
      const good = target ? norm(ans[i]) === norm(target) : null;
      if (good) ok++;
      return (<li key={i}><span className="text-slate-500">{p}</span><br />{ans[i] || <i>(empty)</i>}{k ? <span className={"block text-xs " + (good ? "text-[#0E3A6E]" : "text-red-700")}>{good ? "✓ " : "✗ "}Key: {asIs ? "correct as is" : k}</span> : null}</li>);
    });
    return (<div><ol className="list-decimal space-y-1 ps-5 text-sm">{items}</ol>{tkey && <p className="mt-1 text-xs font-semibold">{ok}/{b.prompts.length} auto-checked correct (exact match after ignoring case, accents and punctuation; review wrong ones by hand)</p>}</div>);
  }
  return <p className="whitespace-pre-wrap text-sm">{sub.response}</p>;
}

function TeacherS04() {
  const { user, isLoadingAuth } = useAuth();
  const [subs, setSubs] = useState([]);
  const [guide, setGuide] = useState(null);
  const [drafts, setDrafts] = useState({});
  const [msg, setMsg] = useState("");
  const [tab, setTab] = useState("subs");
  const [secKey, setSecKey] = useState(() => { try { return S04_SECTIONS[JSON.parse(localStorage.getItem("swm_s04_pos")).s]?.key; } catch { return "empieza"; } });
  useEffect(() => { const h = () => { try { setSecKey(S04_SECTIONS[JSON.parse(localStorage.getItem("swm_s04_pos")).s]?.key); } catch { /* ignore */ } }; window.addEventListener("storage", h); const t = setInterval(h, 1500); return () => { window.removeEventListener("storage", h); clearInterval(t); }; }, []);
  const load = useCallback(async () => {
    try { setSubs(rows(await base44.entities.Submission.filter({ session_slug: S04.slug }))); } catch { setSubs([]); }
    try { setGuide(rows(await base44.entities.TeacherGuide.list())[0] || null); } catch { setGuide(null); }
  }, []);
  useEffect(() => { if (user?.role === "admin") load(); }, [user, load]);
  const byStudent = useMemo(() => {
    const m = new Map();
    subs.forEach((s) => { const k = s.student_email || s.created_by_id; if (!m.has(k)) m.set(k, { name: s.student_name, email: s.student_email, items: [] }); m.get(k).items.push(s); });
    const order = Object.fromEntries(S04_BLOCK_IDS.map((b, i) => [b.id, i]));
    m.forEach((v) => v.items.sort((a, b) => (order[a.activity_id] ?? 99) - (order[b.activity_id] ?? 99)));
    return [...m.values()];
  }, [subs]);
  if (isLoadingAuth) return <div className="py-16 text-center text-sm">Loading…</div>;
  if (user?.role !== "admin") return <div data-testid="no-guide" className="py-16 text-center"><p className="font-display text-xl">Esta página es solo para el profesor.</p><Link to="/s04" className="mt-3 inline-block underline">Volver a la sesión</Link></div>;
  const importGuide = async (file) => {
    setMsg("");
    try {
      const d = JSON.parse(await file.text());
      if (d.id !== "s04" || !Array.isArray(d.guide) || !d.keys) throw new Error("bad");
      const cur = rows(await base44.entities.TeacherGuide.list())[0];
      if (cur) await base44.entities.TeacherGuide.update(cur.id, d); else await base44.entities.TeacherGuide.create(d);
      setMsg("Guide imported (stored in the teacher-only collection)."); await load();
    } catch { setMsg("Could not import. Check the file and that you are signed in as the owner."); }
  };
  const save = async (s) => {
    const text = (drafts[s.id] ?? s.feedback ?? "").trim();
    if (!text) return;
    await base44.entities.Submission.update(s.id, { feedback: text, reviewed: true });
    setMsg("Comment saved. The student sees it on their Session 04 page."); await load();
  };
  return (
    <div className="mx-auto max-w-3xl space-y-6" data-testid="teacher-s04">
      <div><h1 className="font-display text-2xl font-bold">B1.1 · Session 04 · Teacher</h1><p className="text-sm text-slate-600">Answers, recordings, comments and the private Teacher Guide. Students cannot open this page.</p></div>
      <div className="flex gap-2">{[["subs", "Student work"], ["guide", "Teacher Guide (private)"]].map(([k, l]) => <button key={k} type="button" onClick={() => setTab(k)} className={"rounded-full px-4 py-2 text-sm font-semibold " + (tab === k ? "bg-[#0E3A6E] text-white" : "border")}>{l}</button>)}</div>
      {msg && <p role="status" className="rounded-xl bg-[#E7F1EC] px-4 py-2 text-sm">{msg}</p>}
      {tab === "guide" && (
        <div className="space-y-4">
          <label className="block rounded-xl border border-dashed p-4 text-sm">Import the guide file (s04-teacher-guide.json): <input type="file" accept="application/json,.json" onChange={(e) => e.target.files[0] && importGuide(e.target.files[0])} /></label>
          {!guide && <p className="text-sm text-slate-600">No guide imported yet.</p>}
          {guide && (<div className="space-y-3"><p className="rounded-xl bg-[#E7F1EC] px-3 py-2 text-xs" data-testid="follow">Following the Student Book: section <b>{S04_SECTIONS.find((x) => x.key === secKey)?.label}</b>. Open this page in a second window (not the one you share on Zoom).</p>
            {guide.guide.map((l, i) => { const j = l.indexOf(":"); const on = (FOLLOW[secKey] || []).includes(i); return <p key={i} data-on={on ? "1" : "0"} className={"whitespace-pre-wrap rounded-xl p-3 text-sm leading-relaxed " + (on ? "border-2 border-[#0E3A6E] bg-[#FFF9E0]" : "border border-transparent")}><b>{j > 0 && j < 60 ? l.slice(0, j + 1) : ""}</b>{j > 0 && j < 60 ? l.slice(j + 1) : l}</p>; })}</div>)}
        </div>
      )}
      {tab === "subs" && (
        <div className="space-y-6">
          {byStudent.length === 0 && <p className="text-sm text-slate-600">No student work yet.</p>}
          {byStudent.map((st) => (
            <section key={st.email} className="rounded-2xl border bg-white p-4">
              <h2 className="font-bold">{st.name || st.email} <span className="text-xs font-normal text-slate-500">{st.email}</span></h2>
              <div className="mt-3 space-y-4">
                {st.items.map((s) => (
                  <div key={s.id} className="border-t pt-3" data-testid={"sub-" + s.activity_id}>
                    <p className="text-xs uppercase tracking-widest text-slate-500">{s.activity_id} · {s.kind}</p>
                    <Answer sub={s} guide={guide} />
                    {s.audio_uri && <AudioReviewPlayer uri={s.audio_uri} />}
                    <textarea rows={2} placeholder="Comment for the student" value={drafts[s.id] ?? s.feedback ?? ""} onChange={(e) => setDrafts({ ...drafts, [s.id]: e.target.value })} className="mt-2 w-full rounded-xl border p-2 text-sm" />
                    <button type="button" onClick={() => save(s)} className="mt-1 rounded-full bg-[#0E3A6E] px-4 py-1.5 text-sm font-semibold text-white">Save comment</button>
                  </div>))}
              </div>
            </section>))}
        </div>
      )}
    </div>
  );
}
