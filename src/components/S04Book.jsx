import useDismiss from "@/hooks/useDismiss";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import S04Tasks from "@/components/S04Tasks";
import LocalBoard from "@/components/LocalBoard";
import { useAuth } from "@/lib/AuthContext";
import { myAbsence } from "@/lib/absence";
import { S04_SECTIONS } from "@/content/session04";
import S04Capsule from "@/components/S04Capsule";
import VideoExcerpt from "@/components/VideoExcerpt";
import Recorder from "@/components/s04/Recorder";
import { saveWork } from "@/lib/server-fns";

// Sesión 04 as an interactive Student Book. ALL text comes from Mo's pasted HTML (s04-student-material.html), split by his own <hr> sections and re-arranged into 9 steps by his mapping (20:07 message).
// No answer keys, no teacher guide content here. Teacher Guide = separate route /teacher/guia/4 (role + Firestore rule).
const C = { bg: "#FFFFFF", navy: "#173B63", blue: "#55A6CF", amber: "#E8A04A", green: "#E7F1EC", text: "#172B42", muted: "#718096" };
export const STEPS = ["Empieza aquí", "Descubre", "Comprende", "Taller de gramática", "Mira y escucha", "Practica", "Comunica", "Ticket de salida", "Después de la clase"];
const VIDEO_PURPOSE = { 1: "Reconocer problemas en una entrevista de trabajo.", 2: "Selección de personal, condiciones, opiniones y decisiones hipotéticas." };
const STAGES = ["Explicar el problema", "Pedir información", "Dar consejos", "Desacuerdo", "Negociar", "Imaginar un pasado distinto", "Decisión"];
const LISTEN = "Escucha: Un candidato tuvo una entrevista desastrosa. Tres días después recibió un correo con una oportunidad en Madrid: tres meses, prácticas, alojamiento el primer mes y posible contrato. Tenía que decidir antes del viernes. Tenía miedo, su familia necesitaba su ayuda y no tenía muchos ahorros. Pidió consejo a un amigo. Su amigo le dijo: Yo que tú, hablaría con tu familia y valorarías las consecuencias. Al final, decidió aceptar la oportunidad con ciertas condiciones. Si hubiera rechazado la oferta, habría dejado pasar una oportunidad importante.";
const CSS = `.s04b main,.s04-printarea{font-family:Georgia,"Times New Roman",serif}.s04b header p{line-height:1.4;margin-top:.5rem;font-size:.95rem}.s04b header p:nth-child(2){font-size:1.15rem}.s04b h1{font-size:1.9rem;line-height:1.15;letter-spacing:-.01em;margin-top:.2rem;color:${C.navy};font-weight:700}.s04b h2{font-size:1.3rem;line-height:1.25;color:#8A6D12;font-weight:600;margin-top:1.6rem;padding-bottom:.25rem;border-bottom:1px solid #E6E1D6}.s04b h3{font-size:1.15rem;line-height:1.3;margin-top:1.4rem;color:${C.navy};font-weight:700}.s04b main{width:95%;margin-inline:auto}.s04b main p{font-size:17px;line-height:1.7;text-align:left;hyphens:none;-webkit-hyphens:none;word-break:normal;overflow-wrap:normal}.s04b .ex{display:block;background:#fff;border:1px solid #E6E1D6;border-left:4px solid #E8A04A;border-radius:10px;padding:10px 12px;margin:10px 0;line-height:1.5;text-align:left;box-shadow:0 1px 2px rgba(23,43,66,.06)}.s04b .s04-ex{background:#FFF4D6;border-left:4px solid #E8A04A;border-radius:10px;padding:10px 12px;margin:12px 0}.s04b h3{font-size:1.5rem}.s04b h1{font-size:2rem}.s04b p{margin-top:.9rem;font-size:1.1rem;line-height:1.6;text-align:left;hyphens:none;color:${C.text};overflow-wrap:break-word}.s04b p br{display:block;content:"";margin-top:.35rem}@media print{body *{visibility:hidden!important}.s04-printarea,.s04-printarea *{visibility:visible!important}.s04-printarea{position:absolute;left:0;top:0;width:100%;background:#fff;padding:0 8mm}.s04-printarea button,.s04-printarea [data-testid=audio-block]{display:none!important}.s04-printarea section{page-break-inside:auto;margin-top:1rem}.s04-printarea h2{page-break-after:avoid}}.s04b b{font-weight:700;color:${C.navy}}`;

export function splitS04(html) {
  const inner = html.replace(/^<!--[\s\S]*?-->\s*/, "").replace(/^<div id="sesion04-todo">\s*/, "").replace(/\s*<\/div>\s*$/, "");
  const segs = inner.split(/<hr>\s*/).map((s) => s.trim());
  const paras = (s) => s.match(/<(h1|h2|h3|p)>[\s\S]*?<\/\1>/g) || [];
  return segs.map(paras);
}
const plain = (h) => h.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&");
// Line breaks only (no word changes): each numbered or "- " exercise item goes on its own line.
export const breakItems = (h) => {
  // Example sentences ("- ..." items) become one card each; numbered items go on their own lines. Words are never changed.
  let x = h.replace(/(<\/b>|[.?!:…])\s+(?=-\s)/g, "$1§");
  if (x.includes("§")) {
    const parts = x.split("§"); const tail = /<\/p>\s*$/.test(parts[parts.length - 1]) ? "</p>" : ""; const out = [parts[0]];
    parts.slice(1).forEach((it, n) => {
      let t = it.replace(/^-\s+/, "").replace(/<\/p>\s*$/, ""); let rest = "";
      if (n === parts.length - 2) { const m = t.match(/^(.*?[.?!…])\s+(?=[A-ZÁÉÍÓÚ¿¡])([\s\S]*)$/); if (m) { t = m[1]; rest = " " + m[2]; } }
      out.push('<span class="ex">' + t + "</span>" + rest);
    });
    x = out.join("") + tail;
  }
  return x.replace(/(<\/b>|[.?!:…])\s+(?=\d{1,2}\.\s)/g, "$1<br/>").replace(/(Preguntas)\s+(?=1\.\s)/g, "$1<br/>");
};
const H = ({ h, className = "" }) => <div className={className} dangerouslySetInnerHTML={{ __html: breakItems(h) }} />;
const panel = "rounded-2xl border border-[#E6E1D6] bg-white px-4 py-6 mb-7 shadow-sm";
const lbl = "text-[11px] font-semibold uppercase tracking-[0.18em]";

function Chips({ p }) {
  const body = p.replace(/^<p>/, "").replace(/<\/p>$/, "");
  const [intro, list] = [body.split(":")[0] + ":", body.slice(body.indexOf(":") + 1)];
  const chips = [...list.matchAll(/(\d+)\.\s*([^.]+)\./g)];
  if (chips.length < 10) return <H h={p} />;
  return (<div data-testid="vocab-chips"><p className="font-semibold" style={{ color: C.text }}>{intro.trim()}</p><div className="mt-3 flex flex-wrap gap-2">{chips.map((m) => <span key={m[1]} className="rounded-full px-3 py-2 text-base" style={{ background: C.green, color: C.navy }}><span className="me-1 text-xs" style={{ color: C.muted }}>{m[1]}</span>{m[2]}</span>)}</div></div>);
}

const splitRule = (p) => { const body = p.replace(/^<p>/, "").replace(/<\/p>$/, ""); const i = body.indexOf("↓"); return i < 0 ? { before: p, rule: "" } : { before: "<p>" + body.slice(0, i).trim() + "</p>", rule: body.slice(i + 1).trim() }; };
// Discover section: the situation/examples are flat page text. At the END: "¿Qué notas?" + small box + Guardar mi idea, then the rules (his words) are shown.
function Discover({ ps }) {
  const parts = ps.map(splitRule);
  const [a, setA] = useState(""); const [saved, setSaved] = useState(false); const [err, setErr] = useState("");
  return (
    <div data-testid="discover">
      {parts.map((x, n) => <H key={n} h={x.before} />)}
      <div className="s04-idea mt-6" data-testid="idea-box">
        <h3 className="!mt-0">¿Qué notas?</h3>
        <textarea rows={2} value={a} onChange={(e) => { setA(e.target.value); setErr(""); }} readOnly={saved} aria-label="¿Qué notas?" className="mt-2 w-full rounded-xl border border-[#d9d4c8] bg-white p-3 text-base" style={{ color: C.text }} data-testid="hyp-A" />
        {!saved ? <button type="button" onClick={() => { if (a.trim().length < 3) { setErr("Escribe primero qué notas."); return; } setSaved(true); }} className="mt-3 min-h-11 rounded-full px-5 py-2.5 text-sm font-semibold" style={{ background: C.amber, color: C.navy }} data-testid="reveal-A">Guardar mi idea</button> : <p className="!mt-3 font-semibold" style={{ color: C.navy }} data-testid="idea-ok">¡Bien! Sigue leyendo</p>}
        {err && <p className="!mt-2 text-sm" style={{ color: "#B7791F" }} role="alert" data-testid="hyp-err-A">{err}</p>}
      </div>
      {saved && parts.map((x, n) => x.rule && <div key={n} className="s04-ex" data-testid={"rule-" + (n ? "B" : "A")}><p className="!mt-0 font-semibold" style={{ color: C.navy }}>↓ {x.rule}</p></div>)}
    </div>);
}

function VideoCard({ p, n }) {
  const t = p.replace(/^<p>/, "").replace(/<\/p>$/, "");
  const head = (t.match(/^<b>([\s\S]*?)<\/b>/) || [])[1] || "";
  const rest = t.replace(/^<b>[\s\S]*?<\/b>\s*/, "");
  const title = (rest.match(/^["'“]([\s\S]*?)["'”]\s*\(/) || [])[1];
  const url = (rest.match(/\((https?:\/\/[^)\s]+)\)/) || [])[1];
  const after = url ? rest.slice(rest.indexOf(")") + 1).trim() : rest;
  const optional = /opcional/i.test(head);
  if (!url) return <H h={p} />;
  const parts = after.split(/(Antes de verlo:|Durante el vídeo:|Después del vídeo:|Reto:)/).map((x) => x.trim()).filter(Boolean);
  const rows = []; for (let i = 0; i < parts.length; i += 2) rows.push([parts[i], parts[i + 1] || ""]);
  return (
    <article className={panel} data-testid={"video-" + n}>
      <p className={lbl + " !mt-0"} style={{ color: optional ? C.muted : C.blue }}>{head}{optional ? " · no obligatorio" : ""}</p>
      <h3 className="mt-2">{title}</h3>
      <p className="!mt-1 text-sm" style={{ color: C.muted }}>Fuente: RTVE</p>
      {VIDEO_PURPOSE[n] && <p className="!mt-2 text-base"><b>Objetivo:</b> {VIDEO_PURPOSE[n]}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <a href={url} target="_blank" rel="noopener noreferrer" data-testid={"video-open-" + n} className="inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white" style={{ background: C.navy }}>▶ Abrir vídeo en RTVE</a>
        <a href={url} target="_blank" rel="noopener noreferrer" className="break-all text-sm underline" style={{ color: C.navy }} data-testid={"video-link-" + n}>{url}</a>
      </div>
      <p className="!mt-2 text-xs" style={{ color: C.muted }}>El vídeo se abre en la web de RTVE (no hay reproductor incrustado).</p>
      <div className="mt-3 space-y-2">{rows.map(([k, v]) => <div key={k} className="rounded-xl p-3" style={{ background: C.green }}><p className="!mt-0 text-sm font-bold" style={{ color: C.navy }}>{k.replace(/:$/, "")}</p><p className="!mt-1 text-base">{v}</p></div>)}</div>
    </article>);
}

function Listening({ h, p }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-3" data-testid="audio-block">
      <p className={lbl} style={{ color: C.blue }}>Audio</p>
      <div className={panel}>
        <H h={h} /><H h={p} />
        <p className="!mt-3 rounded-xl p-3 text-sm" style={{ background: "#FFF4D6", color: C.navy }}>No hay archivo de audio todavía. Texto original para escuchar: lo lee el profesor (no es la transcripción de ningún vídeo).</p>
        <button type="button" onClick={() => setOpen((v) => !v)} className="mt-3 min-h-11 rounded-full border px-5 py-2.5 text-sm font-semibold" style={{ borderColor: C.navy, color: C.navy }} data-testid="listen-toggle">{open ? "Ocultar el texto" : "Mostrar el texto (después de escuchar)"}</button>
        {open && <p data-testid="listen-text">{LISTEN}</p>}
      </div>
    </div>);
}



function PagedOpen({ b, v, setV }) {
  const [i, setI] = useState(0); const n = b.prompts.length;
  if (n === 1) return <label className="block"><span className="text-[16px] font-medium" style={{ color: C.text }}>{b.prompts[0]}</span><textarea rows={3} value={v[0] || ""} onChange={(e) => setV({ ...v, 0: e.target.value })} className="mt-1 w-full rounded-xl border bg-white p-3 text-[16px]" style={{ borderColor: "#D9D4C8" }} /></label>;
  return (<div data-testid="paged-q" className="rounded-2xl border bg-white p-4" style={{ borderColor: "#E3DED2" }}>
    <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: C.blue }}>{i + 1} de {n}</p>
    <label className="mt-2 block"><span className="text-[17px] font-medium leading-relaxed whitespace-pre-line" style={{ color: C.text }}>{b.prompts[i]}</span><textarea rows={4} value={v[i] || ""} onChange={(e) => setV({ ...v, [i]: e.target.value })} className="mt-2 w-full rounded-xl border bg-white p-3 text-[16px]" style={{ borderColor: "#D9D4C8" }} /></label>
    <div className="mt-3 flex items-center justify-between gap-3">
      <button type="button" aria-label="Pregunta anterior" data-testid="q-prev" disabled={i === 0} onClick={() => setI(i - 1)} className="min-h-11 flex-1 rounded-xl border-2 px-3 text-base font-bold disabled:opacity-30" style={{ borderColor: C.navy, color: C.navy }}>←</button>
      <span className="flex gap-1" aria-hidden="true">{b.prompts.map((_, k) => <span key={k} className="h-2 w-2 rounded-full" style={{ background: k === i ? C.navy : "#D9D4C8" }} />)}</span>
      <button type="button" aria-label="Pregunta siguiente" data-testid="q-next" disabled={i === n - 1} onClick={() => setI(i + 1)} className="min-h-11 flex-1 rounded-xl px-3 text-base font-bold text-white disabled:opacity-30" style={{ background: C.navy }}>→</button>
    </div>
  </div>);
}
function OralRecorder({ sec }) {
  const [sent, setSent] = useState(false);
  return <Recorder minSec={120} maxSec={180} sent={sent} onSend={async (uri, secs) => { await saveWork({ data: { sessionSlug: "b11-04", sectionKey: sec, activityId: "s4n_oral_audio", kind: "audio", prompt: "Producción oral", response: "Grabación de " + secs + " s", audioUri: uri } }); setSent(true); }} />;
}
function NewBlock({ b }) {
  const { user } = useAuth();
  const draftKey = "swm_s04_answer_" + (user?.id || "anon") + "_" + (b.id || (b.prompts || []).join("|"));
  const [v, setValue] = useState(() => { try { const saved = JSON.parse(localStorage.getItem(draftKey)); if (saved) return saved; const migrated = {}; (b.legacyIds || []).forEach((id, i) => { const old = JSON.parse(localStorage.getItem("swm_s04_answer_" + (user?.id || "anon") + "_" + id)); if (old?.[0]) migrated[i] = old[0]; }); return migrated; } catch { return {}; } });
  const setV = (next) => { setValue(next); setSubmitState(null); try { localStorage.setItem(draftKey, JSON.stringify(next)); } catch { /* Keep the editable draft in memory if browser storage is unavailable. */ } };
  const [sending, setSending] = useState(false);
  const [submitState, setSubmitState] = useState(null);
  async function submitAnswer() {
    const values = b.type === "choice" ? { choice: v.choice || "", reason: v.reason || "" } : v;
    if (b.type === "choice" && !v.choice) { setSubmitState({ error: "Elige una opción antes de enviar." }); return; }
    if (!Object.values(values).some(x => String(x || "").trim())) { setSubmitState({ error: "Escribe tu respuesta antes de enviar." }); return; }
    setSending(true); setSubmitState(null);
    try {
      await saveWork({ data: { sessionSlug: "b11-04", sectionKey: b.sectionKey || "practica", activityId: b.id, kind: b.type === "choice" ? "mcq" : "text", prompt: (b.prompts || [b.prompt || ""]).join(" | "), response: JSON.stringify(values), values } });
      setSubmitState({ ok: true });
    } catch { setSubmitState({ error: "No se pudo entregar. Tu borrador sigue en este navegador; no se ha confirmado el envío a Mo." }); }
    finally { setSending(false); }
  }
  const submitBar = <div className="mt-4 rounded-xl border border-[#E6E1D6] p-3" data-testid="submit-work"><p className="!mt-0 !text-xs text-slate-500">Borrador en este navegador. Enviar entrega esta actividad a Mo.</p><button type="button" onClick={submitAnswer} disabled={sending} className="mt-2 min-h-11 rounded-full bg-[#0E3A6E] px-5 py-2 text-sm font-semibold text-white" data-testid="submit-answer">{sending ? "Enviando…" : "Enviar a Mo"}</button>{submitState?.ok && <p role="status" className="!text-sm">Entrega guardada. Pendiente de revisión de Mo; el autocorrector aún no está disponible.</p>}{submitState?.error && <p role="alert" className="!text-sm text-red-800">{submitState.error}</p>}</div>;
  if (b.type === "choice") return <fieldset className="rounded-2xl border border-[#D9D4C8] p-4" data-testid="interactive-choice"><legend className="px-2 font-semibold">{b.prompt}</legend><div className="space-y-2">{b.options.map((t, i) => <label key={i} className={"flex cursor-pointer items-start gap-3 rounded-xl border p-3 " + (v.choice === t ? "border-[#0E3A6E] bg-[#EEF3F9]" : "border-[#E6E1D6] bg-white")}><input className="mt-1" type="radio" name={b.id} checked={v.choice === t} onChange={() => { setV({ ...v, choice: t }); setSubmitState(null); }} /><span>{t}</span></label>)}</div>{b.reasonPrompt && <label className="mt-4 block text-sm font-semibold">{b.reasonPrompt}<textarea rows={3} value={v.reason || ""} onChange={e => setV({ ...v, reason: e.target.value })} className="mt-2 w-full rounded-xl border border-[#D9D4C8] bg-white p-3 text-base" /></label>}{submitBar}</fieldset>;
  if (b.type === "p") return <p className="text-[17px] leading-[1.75]" style={{ color: C.text }}>{b.text}</p>;
  if (b.type === "note") return <p className="rounded-xl border-l-4 p-3 text-[15px] font-semibold" style={{ background: "#FFF4E0", borderColor: C.amber, color: C.text }}>{b.text}</p>;
  if (b.type === "list") return <ul className="list-disc space-y-1 ps-5 text-[16px]" style={{ color: C.text }}>{b.items.map((x, i) => <li key={i}>{x}</li>)}</ul>;
  if (b.type === "open") return <div><PagedOpen b={b} v={v} setV={setV} />{submitBar}<div className="mt-3 flex items-center justify-between gap-3"><span className="text-xs text-slate-500">Borrador en este navegador</span><button type="button" className="rounded-lg border px-3 py-2 text-sm text-[#173B63]" onClick={() => setV({})}>Borrar mis respuestas</button></div></div>;
  if (b.type === "pending") return <p className="rounded-xl border border-dashed p-4 text-sm" style={{ borderColor: C.muted, color: C.muted }} data-testid="audio-pending">{b.text}</p>;
  if (b.type === "video") return <div data-testid="video-card"><p className="mb-2 text-sm" style={{ color: C.muted }}><b style={{ color: C.navy }}>{b.title}</b> · {b.source} · EN CLASE</p><VideoExcerpt initialId={b.yt} teacher={user?.role === "admin"} /><a className="mt-1 inline-block text-xs underline" style={{ color: C.navy }} href={b.url} target="_blank" rel="noreferrer">Ver en YouTube</a></div>;
  if (b.type === "link") return <a href={b.url} target="_blank" rel="noreferrer" className="block rounded-2xl border bg-white p-4" style={{ borderColor: "#E3DED2" }} data-testid="video-card"><b style={{ color: C.navy }}>{b.title}</b><br /><span className="text-sm" style={{ color: C.muted }}>{b.source} · {b.text}</span><br /><span className="text-sm font-semibold" style={{ color: C.navy }}>Ver →</span></a>;
  return null;
}
function structuredQuestions(sc, blocks) {
  const out = []; const slug = sc.title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "_").toLowerCase();
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.type !== "p" || /^[A-E]\.\s/.test(b.text || "")) { out.push(b); continue; }
    let question = b.text || "";
    const next = blocks[i + 1];
    if (/^\d+\.\s/.test(question) && next?.type === "p" && /^«/.test(next.text || "")) question += "\n" + blocks[++i].text;
    const options = [];
    while (blocks[i + 1]?.type === "p" && /^[A-E]\.\s/.test(blocks[i + 1].text || "")) options.push(blocks[++i].text);
    if (options.length > 1) { out.push({ type: "choice", id: "s04_" + slug + "_" + out.length, prompt: question, options }); continue; }
    if (options.length) { out.push(b, ...options.map(text => ({ type: "p", text }))); continue; }
    if (/^(?:\d+\.\s+)?[¿]/.test(question) || /^(?:\d+\.\s+)?Si yo estuviera/.test(question)) {
      out.push({ type: "open", id: "s04_" + slug + "_" + out.length, prompts: [question] });
    } else out.push(b);
  }
  if (sc.title === "Escritura") out.push({ type: "open", id: "s04_escritura_final", prompts: [blocks.find(b => b.type === "p")?.text || sc.title] });
  return out;
}
function questionBlocks(sc) {
  const blocks = sc.blocks;
  if (sc.title === "Una oportunidad inesperada") {
    const first = blocks.findIndex(b => /^A\. /.test(b.text || ""));
    if (first >= 0) {
      const options = blocks.slice(first, first + 4).map(b => b.text);
      return [...blocks.slice(0, first - 1), { type: "choice", id: "s04_carlos_decision", sectionKey: "empieza", prompt: "¿Qué debería hacer Carlos?", options, reasonPrompt: "1. Elige una opción y explica tu decisión." }, ...structuredQuestions(sc, blocks.slice(first + 5))];
    }
  }
  if (/Actividad 1\. Elige/.test(sc.title)) return structuredQuestions(sc, blocks);
  if (/Completa el diálogo/.test(sc.title)) {
    const prompts = []; let context = []; blocks.forEach(b => { context.push(b.text); if (/_{3}/.test(b.text || "")) { prompts.push(context.join("\n")); context = []; } }); if (context.length && prompts.length) prompts[prompts.length - 1] += "\n" + context.join("\n"); return [{ type: "open", id: "s04_dialogo", prompts }];
  }
  if (blocks.filter(b => b.type === "open").length > 1) {
    const start = blocks.findIndex(b => b.type === "open"); const out = blocks.slice(0, start); const prompts = []; const legacyIds = [];
    for (let i = start; i < blocks.length; i++) { const b = blocks[i]; if (b.type === "open") { legacyIds.push(b.id); let text = b.prompts.join("\n"); if (blocks[i + 1]?.type === "p" && /^A\./.test(blocks[i + 1].text)) text += "\n" + blocks[++i].text; prompts.push(text); } else out.push(b); }
    out.push({ type: "open", id: "s04_" + sc.title, prompts, legacyIds }); return out;
  }
  return structuredQuestions(sc, blocks);
}
function NewSection({ k }) {
  const sec = S04_SECTIONS[k - 1];
  return <>{sec.screens.map((sc, i) => <div key={i} className={panel}><p className={lbl + " !mt-0"} style={{ color: C.blue }}>{sc.title}</p><div className="mt-2 space-y-3">{questionBlocks(sc).map((b, j) => <div key={j}><NewBlock b={{ ...b, sectionKey: sec.key }} />{b.type === "p" && /^Graba un audio/i.test(b.text) && <div className="mt-3" data-testid="oral-recorder"><OralRecorder sec={sec.key} /></div>}</div>)}</div></div>)}</>;
}
export default function S04Book({ S }) {
  const { user } = useAuth();
  const [absent, setAbsent] = useState(false);
  const [menu, setMenu] = useState(false);
  useDismiss(menu, () => setMenu(false), "[data-testid=section-select], [data-testid=section-list]");
  const navRef = useRef(null); const [stuck, setStuck] = useState(false); const [navH, setNavH] = useState(80);
  useEffect(() => { const f = () => { const r = navRef.current; if (!r) return; const top = r.getBoundingClientRect().top; setStuck((s) => { if (!s && top <= 0) { setNavH(r.firstChild?.offsetHeight || 80); return true; } if (s && top > 0) return false; return s; }); }; window.addEventListener("scroll", f, { passive: true }); f(); return () => window.removeEventListener("scroll", f); }, []);
  useEffect(() => { myAbsence().then((a) => setAbsent(!!a)); }, []);
  const isAdmin = user?.role === "admin";
  const segs = useMemo(() => splitS04(S.html), [S.html]);
  const key = "swm_s04_done_" + (user?.id || "anon");
  const [step, setStep] = useState(1);
  const [done, setDone] = useState(() => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } });
  const top = useRef(null);
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(done)); } catch { /* ignore */ } }, [done, key]);
  useEffect(() => { document.querySelector('[data-testid="step-' + step + '"]')?.scrollIntoView({ inline: "center", block: "nearest" }); }, [step]);
  const go = (n) => { setStep(n); setTimeout(() => top.current?.scrollIntoView({ block: "start" }), 0); };
  const next = () => { setDone((d) => (d.includes(step) ? d : [...d, step])); go(step + 1); };
  const [seg0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12] = segs;
  // s3 = vocabulary [h3, chips, naturales, practica]; s4 = grammar [h3, A, B, C, D]; s6 = expresiones [h3, 4 blocks, mini reto]
  const bodies = Object.fromEntries([1,2,3,4,5,6,7,8,9].map((k) => [k, <NewSection key={k} k={k} />]));
  const body = bodies[step];
  const [printing, setPrinting] = useState(false);
  const [capsule, setCapsule] = useState(false);
  const downloadPdf = () => { setPrinting(true); const done = () => { setPrinting(false); window.removeEventListener("afterprint", done); }; window.addEventListener("afterprint", done); setTimeout(() => window.print(), 400); };
  const pct = Math.round((done.length / 9) * 100);
  return (
    <div className="s04b" style={{ background: C.bg }} data-testid="s04-book">
      {capsule && <S04Capsule onClose={() => setCapsule(false)} />}<style>{CSS}</style><style>{`[data-testid=global-search]>div{max-width:680px!important;margin-inline:auto!important}[data-testid=global-search] input{text-align:center}[data-testid=board-open]{position:fixed!important;right:0;top:40%;z-index:40;border-radius:16px 0 0 16px!important;padding:12px 6px!important;writing-mode:vertical-rl;font-size:11px!important;letter-spacing:.08em;box-shadow:0 2px 8px rgba(0,0,0,.25)}.s04b [data-testid=board-open]{margin:0}.s04b{padding-right:30px;overflow-wrap:anywhere;word-break:normal;min-width:0}.s04b [data-testid=section-select]{font-size:12px!important;padding-inline:4px!important;gap:4px!important}.s04b [data-testid=section-select]{white-space:normal!important;line-height:1.15!important;text-align:center}.s04b [data-testid=section-select] span{min-width:0;white-space:normal}.s04b p,.s04b li,.s04b span,.s04b label{max-width:100%;overflow-wrap:anywhere}`}</style>
      <LocalBoard />
      <div ref={top} />
      <header className="mt-2" data-testid="book-header">
        {absent && <p className="!mt-2 inline-block rounded-full px-3 py-1.5 text-sm font-semibold" style={{ background: C.green, color: C.navy }} data-testid="book-absent">Ausente (con justificación)</p>}
        {false && isAdmin && <Link to="/teacher/guia/$n" params={{ n: "4" }} className="mt-2 block text-sm underline" style={{ color: "#8A6D12" }} data-testid="guide-link">Guía del profesor (privada) →</Link>}
      </header>
      <div ref={navRef} className="mt-3" style={{ minHeight: stuck ? navH : undefined }}><nav className="z-30 py-2" style={stuck ? { position: "fixed", top: 0, left: 12, right: 12, background: "#fff", boxShadow: "0 1px 0 #E6E1D6" } : { background: C.bg }} aria-label="Secciones" data-testid="book-nav"><div className="mx-auto max-w-2xl">
        <div className="flex items-center gap-1.5">
          <button type="button" aria-label="Sección anterior" disabled={step === 1} onClick={() => go(step - 1)} className="flex h-11 w-10 shrink-0 items-center justify-center rounded-xl border bg-white text-xl font-bold disabled:opacity-30" style={{ borderColor: "#E6E1D6", color: C.navy }} data-testid="bar-prev">‹</button>
          <button type="button" id="sec-select" data-testid="section-select" aria-haspopup="listbox" aria-expanded={menu} onClick={() => setMenu((v) => !v)} className="flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border bg-white px-1 py-2 text-center text-[13.5px] font-semibold leading-snug" style={{ borderColor: "#E6E1D6", color: C.navy }}>
            <span data-testid="book-current">{"Sesión 04 · Sección " + step + " de 9"}</span><span aria-hidden="true" className="text-xs">{menu ? "▲" : "▼"}</span>
          </button>
          <button type="button" aria-label="Sección siguiente" disabled={step === 9} onClick={() => go(step + 1)} className="flex h-11 w-10 shrink-0 items-center justify-center rounded-xl border bg-white text-xl font-bold disabled:opacity-30" style={{ borderColor: "#E6E1D6", color: C.navy }} data-testid="bar-next">›</button>
          <button type="button" aria-label="Cápsula del día" title="Cápsula del día" onClick={() => setCapsule(true)} data-testid="capsule-open" className="flex h-11 shrink-0 items-center justify-center rounded-xl border bg-white px-2 text-xs font-semibold" style={{ borderColor: "#E6E1D6", color: C.navy }}>Cápsula</button>
          <button type="button" aria-label="Descargar PDF / Libro" title="Descargar PDF / Libro" onClick={downloadPdf} data-testid="download-pdf" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-white text-lg" style={{ borderColor: "#E6E1D6", color: C.navy }}>⬇</button>
        </div>
        <div className="mt-1.5 h-1 overflow-hidden rounded-full" style={{ background: "#ECE7DA" }} role="progressbar" aria-valuemin={0} aria-valuemax={9} aria-valuenow={step}><div className="h-full" style={{ width: Math.round((step / 9) * 100) + "%", background: C.amber }} data-testid="book-progress" /></div>
        {menu && <ul role="listbox" data-testid="section-list" className="mt-1 max-h-[60vh] overflow-auto rounded-2xl border-2 bg-white shadow-lg" style={{ borderColor: C.amber }}>
          {STEPS.map((x, k) => <li key={x} role="option" aria-selected={k + 1 === step}><button type="button" data-testid={"section-opt-" + (k + 1)} onClick={() => { setMenu(false); go(k + 1); }} className="block w-full px-4 py-3 text-left text-base leading-snug" style={{ color: C.navy, fontWeight: k + 1 === step ? 700 : 500, background: k + 1 === step ? C.green : "transparent" }}>{"Sección " + (k + 1) + " de 9 · " + x + (done.includes(k + 1) && k + 1 !== step ? " ✓" : "")}</button></li>)}
        </ul>}
      </div></nav></div>
      <main className="mt-3 space-y-4" data-testid="book-body">{body}</main>
      {printing && <div className="s04-printarea" data-testid="print-area"><h1>B1.1 — Sesión 04 · Decisiones, oportunidades y arrepentimientos</h1>{STEPS.map((x, k) => <section key={x}><h2>{"Sección " + (k + 1) + " de 9 · " + x}</h2>{bodies[k + 1]}</section>)}</div>}
      <footer className="mt-5 flex items-center justify-between gap-3 pb-28">
        <button type="button" disabled={step === 1} onClick={() => go(step - 1)} className="min-h-14 flex-1 rounded-2xl border-2 px-3 py-3 text-base font-bold whitespace-nowrap disabled:opacity-30" style={{ borderColor: C.navy, color: C.navy }} data-testid="prev">← Anterior</button>
        
        {step < 9 ? <button type="button" onClick={next} className="min-h-14 flex-1 rounded-2xl px-3 py-3 text-base font-bold whitespace-nowrap text-white" style={{ background: C.navy }} data-testid="next">Siguiente →</button>
          : <Link to="/sessions" onClick={() => setDone((d) => (d.includes(9) ? d : [...d, 9]))} className="inline-flex min-h-14 flex-1 items-center justify-center rounded-2xl px-4 py-3 text-center text-lg font-bold" style={{ background: C.navy, color: "#FFFFFF" }} data-testid="finish">Fin</Link>}
      </footer>
    </div>);
}
