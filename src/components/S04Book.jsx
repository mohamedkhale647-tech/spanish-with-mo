import useDismiss from "@/hooks/useDismiss";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import S04Tasks from "@/components/S04Tasks";
import LocalBoard from "@/components/LocalBoard";
import { useAuth } from "@/lib/AuthContext";
import { myAbsence } from "@/lib/absence";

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
const panel = "border-t border-[#EBCB94] pt-6 pb-2";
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
  const bodies = {
    1: <><div className={panel}>{seg0.map((h, i) => <H key={i} h={h} />)}</div><div className={panel}>{s1.map((h, i) => <H key={i} h={h} />)}</div></>,
    2: <div className={panel}><H h={s3[0]} /><Chips p={s3[1]} /><H h={s3[2]} /></div>,
    3: <><div className={panel}>{s2.map((h, i) => <H key={i} h={h} />)}</div><div className={panel}>{s5.map((h, i) => <H key={i} h={h} />)}</div></>,
    4: <><div className="px-1"><H h={s4[0]} /><p className="text-sm font-semibold" style={{ color: C.muted }}>Descubre la regla: 1 situación · 2 ejemplos · 3 qué notas · 4 tu intento · 5 se revela la regla</p></div><Discover ps={[s4[1], s4[2]]} /><div className={panel} data-testid="expresiones">{s6.slice(0, -1).map((h, i) => <H key={i} h={h} />)}</div></>,
    5: <><Listening h={s9[0]} p={s9[1]} /><div className="space-y-3" data-testid="video-block"><p className={lbl + " mt-4"} style={{ color: C.blue }}>Vídeo · RTVE</p><H h={s10[0]} />{s10.slice(1).map((h, i) => <VideoCard key={i} p={h} n={i + 1} />)}</div></>,
    6: <><div className={panel}><p className={lbl + " !mt-0"} style={{ color: C.muted }}>Práctica guiada</p>{s3[3] && <H h={s3[3]} />}{s4.slice(3).map((h, i) => <H key={i} h={h} />)}<H h={s6[s6.length - 1]} /></div><div data-testid="my-answers"><p className={lbl + " mb-2"} style={{ color: C.muted }}>Tus respuestas de la sesión (se guardan en tu cuenta)</p><S04Tasks /></div></>,
    7: <><div className={panel} data-testid="convo"><H h={s7[0]} /><H h={s7[1]} /><div className="mt-4 flex flex-wrap gap-2" aria-label="Etapas">{STAGES.map((x, i) => <span key={x} className="rounded-full px-3 py-1.5 text-sm" style={{ background: C.green, color: C.navy }}>{i + 1}. {x}</span>)}</div><p className="!mt-2 text-xs" style={{ color: C.muted }}>Etapas de la conversación. Las rondas de abajo son el texto de Mo; no hay diálogo para memorizar.</p></div>{s7.slice(2).map((h, i) => <div key={i} className={panel}><H h={h} /></div>)}<div className={panel}>{s8.map((h, i) => <H key={i} h={h} />)}</div><div className={panel}>{s11.map((h, i) => <H key={i} h={h} />)}</div></>,
    8: <div className={panel}>{s12.slice(0, 2).map((h, i) => <H key={i} h={h} />)}<button type="button" onClick={() => go(6)} className="mt-4 min-h-11 rounded-full border px-5 py-2.5 text-sm font-semibold" style={{ borderColor: C.navy, color: C.navy }}>Escribir mis respuestas (Practica)</button></div>,
    9: <div className={panel}>{s12.slice(2).map((h, i) => <H key={i} h={h} />)}<button type="button" onClick={() => go(6)} className="mt-4 min-h-11 rounded-full border px-5 py-2.5 text-sm font-semibold" style={{ borderColor: C.navy, color: C.navy }}>Escribir mis respuestas (Practica)</button></div>,
  };
  const body = bodies[step];
  const [printing, setPrinting] = useState(false);
  const downloadPdf = () => { setPrinting(true); const done = () => { setPrinting(false); window.removeEventListener("afterprint", done); }; window.addEventListener("afterprint", done); setTimeout(() => window.print(), 400); };
  const pct = Math.round((done.length / 9) * 100);
  return (
    <div className="s04b" style={{ background: C.bg }} data-testid="s04-book">
      <style>{CSS}</style>
      <LocalBoard />
      <div ref={top} />
      <header className="mt-2" data-testid="book-header">
        {absent && <p className="!mt-2 inline-block rounded-full px-3 py-1.5 text-sm font-semibold" style={{ background: C.green, color: C.navy }} data-testid="book-absent">Ausente (con justificación)</p>}
        {isAdmin && <Link to="/teacher/guia/$n" params={{ n: "4" }} className="mt-2 block text-sm underline" style={{ color: "#8A6D12" }} data-testid="guide-link">Guía del profesor (privada) →</Link>}
      </header>
      <div ref={navRef} className="mt-3" style={{ minHeight: stuck ? navH : undefined }}><nav className="z-30 py-2" style={stuck ? { position: "fixed", top: 0, left: 12, right: 12, background: "#fff", boxShadow: "0 1px 0 #E6E1D6" } : { background: C.bg }} aria-label="Secciones" data-testid="book-nav"><div className="mx-auto max-w-2xl">
        <div className="flex items-center gap-1.5">
          <button type="button" aria-label="Sección anterior" disabled={step === 1} onClick={() => go(step - 1)} className="flex h-11 w-10 shrink-0 items-center justify-center rounded-xl border bg-white text-xl font-bold disabled:opacity-30" style={{ borderColor: "#E6E1D6", color: C.navy }} data-testid="bar-prev">‹</button>
          <button type="button" id="sec-select" data-testid="section-select" aria-haspopup="listbox" aria-expanded={menu} onClick={() => setMenu((v) => !v)} className="flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border bg-white px-1 py-2 text-center text-[13.5px] font-semibold leading-snug" style={{ borderColor: "#E6E1D6", color: C.navy }}>
            <span data-testid="book-current">{"Sesión 04 · Sección " + step + " de 9"}</span><span aria-hidden="true" className="text-xs">{menu ? "▲" : "▼"}</span>
          </button>
          <button type="button" aria-label="Sección siguiente" disabled={step === 9} onClick={() => go(step + 1)} className="flex h-11 w-10 shrink-0 items-center justify-center rounded-xl border bg-white text-xl font-bold disabled:opacity-30" style={{ borderColor: "#E6E1D6", color: C.navy }} data-testid="bar-next">›</button>
          <button type="button" aria-label="Descargar PDF / Libro" title="Descargar PDF / Libro" onClick={downloadPdf} data-testid="download-pdf" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-white text-lg" style={{ borderColor: "#E6E1D6", color: C.navy }}>⬇</button>
        </div>
        <div className="mt-1.5 h-1 overflow-hidden rounded-full" style={{ background: "#ECE7DA" }} role="progressbar" aria-valuemin={0} aria-valuemax={9} aria-valuenow={step}><div className="h-full" style={{ width: Math.round((step / 9) * 100) + "%", background: C.amber }} data-testid="book-progress" /></div>
        {menu && <ul role="listbox" data-testid="section-list" className="mt-1 max-h-[60vh] overflow-auto rounded-2xl border-2 bg-white shadow-lg" style={{ borderColor: C.amber }}>
          {STEPS.map((x, k) => <li key={x} role="option" aria-selected={k + 1 === step}><button type="button" data-testid={"section-opt-" + (k + 1)} onClick={() => { setMenu(false); go(k + 1); }} className="block w-full px-4 py-3 text-left text-base leading-snug" style={{ color: C.navy, fontWeight: k + 1 === step ? 700 : 500, background: k + 1 === step ? C.green : "transparent" }}>{"Sección " + (k + 1) + " de 9 · " + x + (done.includes(k + 1) && k + 1 !== step ? " ✓" : "")}</button></li>)}
        </ul>}
      </div></nav></div>
      <main className="mt-3 space-y-4" data-testid="book-body">{body}</main>
      {printing && <div className="s04-printarea" data-testid="print-area"><h1>B1.1 — Sesión 04 · Consejos, opiniones y soluciones</h1>{STEPS.map((x, k) => <section key={x}><h2>{"Sección " + (k + 1) + " de 9 · " + x}</h2>{bodies[k + 1]}</section>)}</div>}
      <footer className="mt-5 flex items-center justify-between gap-3 pb-28">
        <button type="button" disabled={step === 1} onClick={() => go(step - 1)} className="min-h-14 flex-1 rounded-2xl border-2 px-3 py-3 text-base font-bold whitespace-nowrap disabled:opacity-30" style={{ borderColor: C.navy, color: C.navy }} data-testid="prev">← Anterior</button>
        
        {step < 9 ? <button type="button" onClick={next} className="min-h-14 flex-1 rounded-2xl px-3 py-3 text-base font-bold whitespace-nowrap text-white" style={{ background: C.navy }} data-testid="next">Siguiente →</button>
          : <Link to="/sessions" onClick={() => setDone((d) => (d.includes(9) ? d : [...d, 9]))} className="inline-flex min-h-14 flex-1 items-center justify-center rounded-2xl px-4 py-3 text-center text-lg font-bold text-white" style={{ background: C.navy }} data-testid="finish">Terminar y volver a Sesiones</Link>}
      </footer>
    </div>);
}
