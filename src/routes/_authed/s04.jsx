import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import NoAccess from "@/components/NoAccess";
import Recorder from "@/components/s04/Recorder";
import useStudentAccess from "@/hooks/useStudentAccess";
import { base44 } from "@/api/base44Client";
import { saveWork } from "@/lib/server-fns";
import { S04, S04_SECTIONS, S04_BLOCK_IDS } from "@/content/session04";

// ARCHIVED (disabled): old 31-screen Session 04. Kept in code until Mo confirms the new Sesión 03 page works. Nothing links here.
export const Route = createFileRoute("/_authed/s04")({
  ssr: false,
  beforeLoad: () => { if (!import.meta.env.VITE_PREVIEW) throw redirect({ to: "/sessions" }); },
  head: () => ({ meta: [{ title: "B1.1 Sesión 04 · Spanish with Mo" }] }),
  component: Page,
});

const C = { bg: "#FBFAF7", dark: "#173B63", sec: "#55A6CF", amber: "#E8A04A", green: "#E7F1EC", text: "#172B42", mute: "#718096" };
const rows = (r) => (Array.isArray(r) ? r : r?.items ?? []);
const parse = (s) => { try { return JSON.parse(s); } catch { return null; } };

function Feedback({ sub }) {
  if (!sub) return null;
  return (
    <div className="mt-3 space-y-2">
      <p className="text-sm font-semibold" style={{ color: C.dark }}>Enviado ✓</p>
      {sub.feedback && <div data-testid="teacher-comment" className="rounded-xl border-l-4 p-3 text-sm" style={{ background: C.green, borderColor: C.dark, color: C.text }}><b>Comentario de Mo:</b> {sub.feedback}</div>}
    </div>
  );
}

export function Block({ b, sec, sub, send, busy }) {
  const saved = sub ? parse(sub.response) : null;
  const [ans, setAns] = useState(saved || {});
  const [text, setText] = useState(sub && b.type === "essay" ? sub.response : "");
  const done = !!sub;
  const lock = done;
  if (b.type === "p") return <p className="text-[17px] leading-[1.75]" style={{ color: C.text }}>{b.text}</p>;
  if (b.type === "note") return <p className="rounded-xl border-l-4 p-3 text-[15px] font-semibold" style={{ background: "#FFF4E0", borderColor: C.amber, color: C.text }}>{b.text}</p>;
  if (b.type === "list") return (<div><p className="text-xs font-semibold uppercase tracking-widest" style={{ color: C.sec }}>{b.title}</p><ul className="mt-1 list-disc space-y-1 ps-5 text-[16px]" style={{ color: C.text }}>{b.items.map((i) => <li key={i}>{i}</li>)}</ul></div>);
  if (b.type === "reading") return <div className="space-y-3 rounded-2xl border bg-white p-5 text-[17px] leading-[1.8]" style={{ borderColor: "#E3DED2", color: C.text }}>{b.lines.map((l, i) => <p key={i} className={l.startsWith("-") ? "ps-4 italic" : ""}>{l}</p>)}</div>;
  if (b.type === "compare") return <div className="grid gap-4 sm:grid-cols-2">{b.cols.map((c) => (<div key={c.title} className="rounded-2xl border bg-white p-4" style={{ borderColor: "#E3DED2" }}><p className="font-bold" style={{ color: C.dark }}>{c.title}</p><ul className="mt-2 list-disc space-y-1.5 ps-5 text-[16px]" style={{ color: C.text }}>{c.lines.map((l) => <li key={l}>{l}</li>)}</ul></div>))}</div>;
  if (b.type === "link") return (<a href={b.url} target="_blank" rel="noreferrer" className="flex items-center gap-4 rounded-2xl border bg-white p-4" style={{ borderColor: "#E3DED2" }}><span className="flex h-16 w-28 shrink-0 items-center justify-center rounded-xl text-2xl text-white" style={{ background: C.dark }}>▶</span><span><b className="block" style={{ color: C.dark }}>{b.title}</b><span className="block text-sm" style={{ color: C.mute }}>{b.source}{b.duration ? " · " + b.duration : ""}</span><span className="text-sm font-semibold underline" style={{ color: C.dark }}>{b.text} ↗</span></span></a>);
  if (b.type === "pending") return <p className="rounded-xl border border-dashed p-4 text-sm" style={{ borderColor: C.mute, color: C.mute }}>{b.text}</p>;
  if (b.type === "video") {
    const src = `https://www.youtube-nocookie.com/embed/${b.yt}?rel=0${b.start != null ? `&start=${b.start}` : ""}${b.end ? `&end=${b.end}` : ""}`;
    return (<div><p className="mb-2 text-sm" style={{ color: C.mute }}><b style={{ color: C.dark }}>{b.title}</b> · {b.source}</p><div className="aspect-video overflow-hidden rounded-2xl bg-black"><iframe title="video" src={src} className="h-full w-full" allow="encrypted-media; picture-in-picture" allowFullScreen /></div>{b.fragment && <p className="mt-2 text-xs" style={{ color: C.mute }}>{b.fragment}</p>}<a className="mt-1 inline-block text-xs underline" style={{ color: C.dark }} href={b.url} target="_blank" rel="noreferrer">Abrir en YouTube</a></div>);
  }
  const submit = (resp, kind, extra) => send({ id: b.id, kind, prompt: b.title || b.id, response: resp, ...extra });
  if (b.type === "open") return (
    <div className="space-y-3">
      {b.title && <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: C.sec }}>{b.title}</p>}
      {b.prompts.map((p, i) => (
        <label key={i} className="block"><span className="text-[16px] font-medium" style={{ color: C.text }}>{i + 1}. {p}</span>
          <textarea disabled={lock} rows={2} value={ans[i] || ""} onChange={(e) => setAns({ ...ans, [i]: e.target.value })} className="mt-1 w-full rounded-xl border bg-white p-3 text-[16px] disabled:bg-[#f3f1ea]" style={{ borderColor: "#D9D4C8", color: C.text }} />
        </label>))}
      {!lock && <button type="button" disabled={busy || !Object.values(ans).some((v) => String(v).trim())} onClick={() => submit(JSON.stringify(ans), "open")} className="rounded-full px-6 py-2.5 text-sm font-semibold disabled:opacity-40" style={{ background: "#C9A227", color: "#0F2A44" }}>Enviar</button>}
      <Feedback sub={sub} />
    </div>);
  if (b.type === "mcqset") return (
    <div className="space-y-5">
      {b.title && <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: C.sec }}>{b.title}</p>}
      {b.questions.map((q, qi) => (
        <fieldset key={qi}><legend className="text-[19px] font-semibold" style={{ color: C.text }}>{qi + 1}. {q.q}</legend>
          <div className="mt-2 grid gap-2">
            {q.options.map((o, oi) => { const k = "ABCD"[oi]; const on = ans[qi] === k; return (
              <button key={k} type="button" disabled={lock} onClick={() => setAns({ ...ans, [qi]: k })} aria-pressed={on} className="flex items-start gap-3 rounded-xl border px-4 py-3 text-start text-[17px] disabled:cursor-default" style={{ borderColor: on ? C.dark : "#D9D4C8", background: on ? C.green : "#fff", color: C.text }}><b style={{ color: C.dark }}>{k}</b><span>{o}</span></button>); })}
          </div></fieldset>))}
      {!lock && <div className="flex flex-wrap items-center gap-3"><button type="button" disabled={busy} onClick={() => submit(JSON.stringify(ans), "mcq")} className="rounded-full px-7 py-3 text-base font-semibold disabled:opacity-40" style={{ background: "#C9A227", color: "#0F2A44" }}>{Object.keys(ans).length < b.questions.length ? "Terminar y enviar" : "Enviar respuestas"}</button><span className="text-sm" style={{ color: C.mute }}>Puedes terminar cuando quieras. Las preguntas sin responder cuentan como omitidas.</span></div>}
      {(() => { const sv = lock ? (saved || ans) : null; if (!sv) return null; const n = b.questions.length; const a = Object.keys(sv).filter((k) => sv[k]).length; return (<div data-testid="quiz-summary" className="rounded-2xl border-2 p-5" style={{ borderColor: C.dark, background: C.green }}><p className="text-lg font-bold" style={{ color: C.dark }}>Resultado enviado</p><p className="mt-1 text-[17px]" style={{ color: C.text }}>Respondidas: <b>{a}</b> de {n} · Omitidas: <b>{n - a}</b></p><p className="mt-1 text-[15px]" style={{ color: C.mute }}>La corrección y tu puntuación las añade Mo. Aquí no se muestran las respuestas correctas.</p></div>); })()}
      <Feedback sub={sub} />
    </div>);
  if (b.type === "essay") {
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    return (<div className="space-y-2"><textarea disabled={lock} rows={9} value={text} onChange={(e) => setText(e.target.value)} className="w-full rounded-xl border bg-white p-3 text-[16px] disabled:bg-[#f3f1ea]" style={{ borderColor: "#D9D4C8", color: C.text }} /><p className="text-xs" style={{ color: words >= b.min && words <= b.max ? C.dark : C.mute }}>{words} palabras (pedido: {b.min}-{b.max})</p>{!lock && <button type="button" disabled={busy || words < 10} onClick={() => submit(text, "essay")} className="rounded-full px-6 py-2.5 text-sm font-semibold disabled:opacity-40" style={{ background: "#C9A227", color: "#0F2A44" }}>Enviar desde mi cuenta</button>}<Feedback sub={sub} /></div>);
  }
  if (b.type === "record") return (<div><Recorder maxSec={b.maxSec} minSec={b.minSec} sent={done} onSend={(uri, secs) => send({ id: b.id, kind: "audio", prompt: b.prompt, response: `Grabación de ${secs} s`, audioUri: uri })} /><Feedback sub={sub} /></div>);
  return null;
}

function Page() {
  const { user, granted, loading, isAdmin } = useStudentAccess();
  const [subs, setSubs] = useState({});
  const [pos, setPos] = useState(() => { try { return JSON.parse(localStorage.getItem("swm_s04_pos")) || { s: 0, c: 0 }; } catch { return { s: 0, c: 0 }; } });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const load = useCallback(async () => {
    try { const r = rows(await base44.entities.Submission.filter({ session_slug: S04.slug })); setSubs(Object.fromEntries(r.map((x) => [x.activity_id, x]))); } catch { /* ignore */ }
  }, []);
  useEffect(() => { if (user) load(); }, [user, load]);
  useEffect(() => { try { localStorage.setItem("swm_s04_pos", JSON.stringify(pos)); } catch { /* ignore */ } }, [pos]);
  const sec = S04_SECTIONS[pos.s] || S04_SECTIONS[0];
  const screen = sec.screens[pos.c] || sec.screens[0];
  const total = S04_BLOCK_IDS.length;
  const answered = S04_BLOCK_IDS.filter((b) => subs[b.id]).length;
  const pct = Math.round((answered / total) * 100);
  const send = async ({ id, kind, prompt, response, audioUri }) => {
    setBusy(true); setErr("");
    try { await saveWork({ data: { sessionSlug: S04.slug, sectionKey: sec.key, activityId: id, kind, prompt, response, audioUri } }); await load(); }
    catch { setErr("No se pudo enviar. Inténtalo otra vez."); }
    setBusy(false);
  };
  const go = (s, c) => { setPos({ s, c }); window.scrollTo({ top: 0 }); };
  const next = () => { if (pos.c < sec.screens.length - 1) go(pos.s, pos.c + 1); else if (pos.s < S04_SECTIONS.length - 1) go(pos.s + 1, 0); };
  const prev = () => { if (pos.c > 0) go(pos.s, pos.c - 1); else if (pos.s > 0) go(pos.s - 1, S04_SECTIONS[pos.s - 1].screens.length - 1); };
  const last = pos.s === S04_SECTIONS.length - 1 && pos.c === sec.screens.length - 1;
  const first = pos.s === 0 && pos.c === 0;
  const keyed = useMemo(() => screen.blocks.map((b, i) => ({ b, key: sec.key + pos.c + i })), [screen, sec, pos.c]);
  if (loading) return <div className="py-16 text-center text-sm">Cargando…</div>;
  if (!granted) return <NoAccess email={user?.email} />;
  return (
    <div className="-mx-4 min-h-screen px-4 pb-28 sm:mx-0 sm:rounded-3xl sm:px-6" style={{ background: C.bg, color: C.text }} data-testid="s04">
      <header className="pt-5">
        <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: C.sec }}>{S04.level} · {S04.number}</p>
        <h1 className="mt-1 font-display text-2xl font-bold leading-tight sm:text-3xl" style={{ color: C.dark }}>{S04.title}</h1>
        <div className="mt-3 flex items-center gap-3"><div className="h-2 flex-1 overflow-hidden rounded-full bg-[#E3DED2]"><div className="h-full" style={{ width: pct + "%", background: C.amber }} /></div><span className="text-xs font-semibold" style={{ color: C.dark }}>{pct}% · {answered}/{total}</span></div>
      </header>
      <nav aria-label="Secciones" className="mt-4 flex gap-1.5 overflow-x-auto pb-1">
        {S04_SECTIONS.map((s, i) => (<button key={s.key} type="button" onClick={() => go(i, 0)} aria-current={i === pos.s} className="shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold" style={i === pos.s ? { background: C.dark, color: "#fff" } : { background: "#fff", color: C.dark, border: "1px solid #D9D4C8" }}>{s.n} {s.label}</button>))}
      </nav>
      <main className="mx-auto mt-6 max-w-2xl">
        <p className="text-xs" style={{ color: C.mute }}>{sec.label} · pantalla {pos.c + 1} de {sec.screens.length}</p>
        <h2 className="mt-1 font-display text-xl font-bold" style={{ color: C.dark }}>{screen.title}</h2>
        <div className="mt-4 space-y-6">{keyed.map(({ b, key }) => <Block key={key} b={b} sec={sec} sub={b.id ? subs[b.id] : null} send={send} busy={busy} />)}</div>
        {err && <p role="alert" className="mt-4 text-sm text-[#b3261e]">{err}</p>}
        <div className="mt-8 flex justify-between gap-3">
          <button type="button" disabled={first} onClick={prev} className="rounded-full border px-5 py-2.5 text-sm font-semibold disabled:opacity-30" style={{ borderColor: C.dark, color: C.dark }}>← Anterior</button>
          <button type="button" disabled={last} onClick={next} className="rounded-full border px-5 py-2.5 text-sm font-semibold disabled:opacity-30" style={{ borderColor: C.dark, color: C.dark }}>Siguiente →</button>
        </div>
        {isAdmin && <p className="mt-6 text-xs"><a href={import.meta.env.BASE_URL + "#/teacher/s04"} target="_blank" rel="noreferrer" className="underline" style={{ color: C.dark }}>Teacher view in a new window (private guide, answers, recordings)</a></p>}
      </main>
      <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-white/95 px-4 py-3 backdrop-blur" style={{ borderColor: "#E3DED2" }}>
        <div className="mx-auto flex max-w-2xl items-center gap-3"><span className="text-xs font-semibold" style={{ color: C.dark }}>Sesión: {pct}%</span><div className="h-2 flex-1 overflow-hidden rounded-full bg-[#E3DED2]"><div className="h-full" style={{ width: pct + "%", background: C.amber }} /></div>
          <button type="button" disabled={last} onClick={next} className="rounded-full px-6 py-2.5 text-sm font-bold disabled:opacity-40" style={{ background: "#C9A227", color: "#0F2A44" }}>Continuar</button></div>
      </div>
    </div>
  );
}
