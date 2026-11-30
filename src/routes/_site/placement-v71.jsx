import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { auth, db } from "@/lib/firebase";
import { signInAnonymously } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { VIDEOS, SKILLS } from "@/content/bankV71";
import { pickModel, pickQuestions, nextQuestion, chooseNext, calculateScore, detectGaps, skillPercents, estimateLevel, getAttempts } from "@/lib/engineV71";
import { DEMO } from "@/lib/swm";
import Community from "@/components/Community";
import ContactButtons from "@/components/ContactButtons";

export const Route = createFileRoute("/_site/placement-v71")({
  head: () => ({ meta: [{ title: "Prueba de nivel V7.1 · Spanish with Mo" }] }),
  component: Page,
});

const box = "mx-auto max-w-xl rounded-2xl border border-brand-line bg-brand-surface p-6 sm:p-8";
const btn = "rounded-full bg-brand-amber px-7 py-3 text-lg font-semibold text-[#0F2A44] disabled:opacity-40";
const opt = (on) => `rounded-xl border px-4 py-3.5 text-left text-lg text-[#0F2A44] ${on ? "border-[#C9A227] bg-[#F6F0D8]" : "border-brand-line bg-white"}`;
const verified = VIDEOS.filter((v) => v.verified && v.id);

function Player({ v }) {
  const [views, setViews] = useState(0); const [subs, setSubs] = useState(false);
  const src = views ? `${v.embed}?rel=0&modestbranding=1&autoplay=1&cc_load_policy=${subs ? 1 : 0}${subs ? "&cc_lang_pref=es&hl=es" : ""}&v=${views}` : "";
  return (
    <div className="mt-3" data-testid="player">
      {views > 0 && <iframe key={views + String(subs)} title={v.title} src={src} className="aspect-video w-full rounded-xl" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button type="button" disabled={views >= 2} onClick={() => { if (views === 1) setSubs(false); setViews(views + 1); }} className="rounded-full bg-[#0F2A44] px-5 py-2.5 text-base font-semibold text-white disabled:opacity-40">{views === 0 ? "▶ Ver el vídeo" : views === 1 ? "▶ Ver otra vez (última)" : "Ya viste el vídeo 2 veces"}</button>
        {views === 2 && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={subs} onChange={(e) => setSubs(e.target.checked)} />Subtítulos en español (opcional)</label>}
      </div>
      <p className="mt-1 text-xs text-brand-muted">Máximo 2 veces. La primera vez sin subtítulos. Se cuenta cada vez que abres el vídeo, no la reproducción real.</p>
    </div>);
}

function Page() {
  const [f, setF] = useState({ name: "", email: "" });
  const [step, setStep] = useState("intro"); // intro | p1 | p2 | writing | report | review
  const [model, setModel] = useState("A"); const [plan, setPlan] = useState(null);
  const [remaining, setRemaining] = useState([]); const [cur, setCur] = useState(null);
  const [lvl, setLvl] = useState(2); const [streak, setStreak] = useState(0);
  const [sel, setSel] = useState(-1); const [done, setDone] = useState(false); const [help, setHelp] = useState(false);
  const [answers, setAnswers] = useState([]); const [helpUsed, setHelpUsed] = useState([]);
  const [vi, setVi] = useState(0); const [vq, setVq] = useState(0); const [vAns, setVAns] = useState([]); const [dict, setDict] = useState("");
  const [writing, setWriting] = useState(""); const [rep, setRep] = useState(null); const [saved, setSaved] = useState("");
  const ok = f.name.trim().length > 1 && /^\S+@\S+\.\S+$/.test(f.email.trim());

  const start = async () => {
    let uid = "demo"; if (!DEMO) { try { uid = (auth.currentUser || (await signInAnonymously(auth)).user).uid; } catch { uid = "x"; } }
    const m = await pickModel(uid); setModel(m);
    const p = pickQuestions(m); setPlan(p); setRemaining(p.questions);
    if (p.questions.length) { const first = chooseNext(p.questions, 2); setCur(first); setRemaining(p.questions.filter((q) => q !== first)); setStep("p1"); } else setStep("p2");
  };
  const submit = (skip) => {
    const right = !skip && sel === cur.correct && cur.options_ES[sel] !== "No sé";
    const a = { id: cur.id, skill: cur.skill, level: cur.level, difficulty_provisional: cur.difficulty_provisional, chosen: skip || sel < 0 ? "No sé" : cur.options_ES[sel], correct: right, gap_if_wrong: cur.gap_if_wrong, q: cur.question_ES, right: cur.options_ES[cur.correct], explanation_ES: cur.explanation_ES, explanation_help_AR: cur.explanation_help_AR, cefr_descriptor: cur.cefr_descriptor, scored: true };
    setAnswers([...answers, a]); if (help) setHelpUsed([...helpUsed, cur.id]);
    const n = nextQuestion(lvl, right ? "correct" : "wrong", streak);
    setLvl(n.level); setStreak(n.wrongStreak); setDone(true); a.stop = !!n.stop; setCur({ ...cur, _stop: !!n.stop });
  };
  const next = () => {
    const stop = cur._stop; setSel(-1); setDone(false); setHelp(false);
    if (stop || !remaining.length) { setStep(verified.length ? "p2" : "writing"); return; }
    const nx = chooseNext(remaining, lvl); setCur(nx); setRemaining(remaining.filter((q) => q !== nx));
  };
  const v = verified[vi]; const vqu = v?.questions[vq];
  const vNext = (rec) => {
    const all = [...vAns, rec]; setVAns(all); setSel(-1); setDone(false); setDict("");
    if (vq + 1 < v.questions.length) setVq(vq + 1); else if (vi + 1 < verified.length) { setVi(vi + 1); setVq(0); } else setStep("writing");
  };
  const finish = async () => {
    const vScored = vAns.filter((a) => a.scored).map((a) => ({ skill: "Auditiva", difficulty_provisional: 1, correct: a.correct, scored: true }));
    const skills = skillPercents([...answers, ...vScored]);
    const gaps = detectGaps(answers); const strengths = SKILLS.filter((s) => skills[s] != null && skills[s] >= 75);
    const level = estimateLevel(answers); const sc = calculateScore(answers);
    const r = { level, skills, gaps, strengths, score: sc, model, missing: plan?.missing || [], n: answers.length };
    setRep(r); setStep("report");
    const rec = { name: f.name.trim().slice(0, 79), email: f.email.trim().toLowerCase().slice(0, 119), model, level, skills, gaps: gaps.slice(0, 20), strengths, answers: answers.map((a) => ({ id: a.id, skill: a.skill, chosen: a.chosen, correct: a.correct })), help_used: helpUsed, audio_urls: [], writing_text: writing.trim().slice(0, 590), video_answers: vAns.map((a) => ({ video: a.video, q: a.q, chosen: String(a.chosen).slice(0, 200), correct: a.correct })), ai_scores: null, score: Math.min(100, Math.round((100 * sc.score) / (sc.max || 1))), sub: level, wrong: [], skipped: answers.filter((a) => a.chosen === "No sé").length, version: "V7.1" };
    if (DEMO) { const all = JSON.parse(localStorage.getItem("swm_demo_placement") || "[]"); all.unshift({ ...rec, id: "p" + Date.now() }); localStorage.setItem("swm_demo_placement", JSON.stringify(all)); const at = await getAttempts("demo"); localStorage.setItem("swm_demo_attempts", JSON.stringify([...at, { model, at: Date.now() }])); setSaved("demo"); return; }
    try {
      const u = auth.currentUser || (await signInAnonymously(auth)).user; const at = await getAttempts(u.uid);
      await setDoc(doc(db, "placement", `${u.uid}_${at.length + 1}`), { ...rec, createdAt: serverTimestamp() });
      await setDoc(doc(db, "placement_attempts", u.uid), { attempts: [...at, { model, at: Date.now() }].slice(-6) });
      setSaved("ok");
    } catch { setSaved("no"); }
  };

  if (step === "intro") return (
    <div className={box}>
      <h1 className="text-3xl font-bold text-brand-cream">Prueba de nivel</h1>
      <p className="mt-3 text-lg text-brand-cream/80">Parte 1: preguntas. Parte 2: vídeo y comprensión. Todo en español. Tiempo previsto: 25 a 35 minutos. "No sé" cuenta como error y no pasa nada.</p>
      <p className="mt-2 text-sm text-[#8A6D12]" data-testid="bank-note">Versión preliminar: el banco tiene hoy solo 4 de las 40 preguntas previstas y 2 vídeos. El resultado es una orientación muy aproximada.</p>
      <label className="mt-5 block text-base text-brand-cream">Nombre<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className="mt-1 w-full rounded-xl border border-brand-line bg-white px-4 py-3 text-lg text-[#0F2A44]" /></label>
      <label className="mt-3 block text-base text-brand-cream">Correo electrónico<input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className="mt-1 w-full rounded-xl border border-brand-line bg-white px-4 py-3 text-lg text-[#0F2A44]" /></label>
      <button type="button" disabled={!ok} onClick={start} className={"mt-6 w-full " + btn}>Empezar</button>
    </div>);

  if (step === "p1") return (
    <div className={box} data-testid="p1">
      <p className="text-sm text-brand-muted">Parte 1 · {cur.skill} · pregunta {answers.length + 1} de {plan.questions.length}</p>
      <p className="mt-4 text-2xl leading-snug text-brand-cream">{cur.question_ES}</p>
      <button type="button" onClick={() => setHelp(true)} className="mt-2 text-sm underline text-brand-muted">¿Necesitas ayuda؟</button>
      {help && <p className="mt-1 text-lg text-brand-cream/80" dir="rtl" data-testid="help-ar">{cur.question_help_AR}</p>}
      <div className="mt-4 grid gap-2">{cur.options_ES.map((o, k) => <button key={k} type="button" disabled={done} onClick={() => setSel(k)} className={opt(sel === k)}>{o}</button>)}</div>
      {!done ? <button type="button" disabled={sel < 0} onClick={() => submit(false)} className={"mt-4 w-full " + btn}>Responder</button> : <button type="button" onClick={next} className={"mt-4 w-full " + btn}>Siguiente</button>}
    </div>);

  if (step === "p2") return (
    <div className={box} data-testid="p2">
      <p className="text-sm text-brand-muted">Parte 2 · Vídeo {vi + 1} de {verified.length} · {vqu.type}</p>
      <p className="mt-1 text-lg font-semibold text-brand-cream">{v.title}</p>
      <Player v={v} />
      <p className="mt-4 text-2xl leading-snug text-brand-cream">{vqu.q}</p>
      {vqu.text ? (
        <><textarea rows={3} value={dict} onChange={(e) => setDict(e.target.value)} className="mt-3 w-full rounded-xl border border-brand-line bg-white p-3 text-lg text-[#0F2A44]" />
          <div className="mt-3 flex gap-2"><button type="button" disabled={dict.trim().length < 2} onClick={() => vNext({ video: v.id, q: vqu.q, chosen: dict.trim(), correct: false, scored: false })} className={"flex-1 " + btn}>Responder</button>
            <button type="button" onClick={() => vNext({ video: v.id, q: vqu.q, chosen: "No sé", correct: false, scored: false })} className="flex-1 rounded-full border-2 border-dashed border-brand-line px-4 py-3 text-brand-muted">No sé</button></div>
          <p className="mt-1 text-xs text-brand-muted">Esta respuesta no se corrige sola: la revisa Mo.</p></>
      ) : (
        <><div className="mt-4 grid gap-2">{vqu.o.map((o, k) => <button key={k} type="button" disabled={done} onClick={() => setSel(k)} className={opt(sel === k)}>{o}</button>)}</div>
          <button type="button" disabled={sel < 0} onClick={() => vNext({ video: v.id, q: vqu.q, chosen: vqu.o[sel], correct: sel === vqu.c && vqu.o[sel] !== "No sé", scored: true })} className={"mt-4 w-full " + btn}>Responder</button></>)}
    </div>);

  if (step === "writing") return (
    <div className={box} data-testid="p-writing">
      <h2 className="text-2xl font-bold text-brand-cream">Escritura (opcional)</h2>
      <p className="mt-1 text-brand-cream/80">Escribe 3 frases sobre ti. La revisa Mo.</p>
      <textarea rows={4} value={writing} onChange={(e) => setWriting(e.target.value)} className="mt-3 w-full rounded-xl border border-brand-line bg-white p-3 text-lg text-[#0F2A44]" />
      <button type="button" onClick={finish} className={"mt-4 w-full " + btn}>Ver mi diagnóstico</button>
    </div>);

  if (step === "review") return (
    <div className={box} data-testid="review">
      <h2 className="text-2xl font-bold text-brand-cream">Revisión de respuestas</h2>
      {answers.map((a, i) => (
        <div key={i} className="mt-4 rounded-xl border border-brand-line bg-white p-4 text-[#0F2A44]">
          <p className="font-semibold">{a.q}</p>
          <p>Tu respuesta: <b>{a.chosen}</b> {a.correct ? "✓" : "✗"}</p><p>Respuesta correcta: <b>{a.right}</b></p>
          <p className="text-sm">{a.explanation_ES}</p>
          {helpUsed.includes(a.id) && <p className="text-sm" dir="rtl">{a.explanation_help_AR}</p>}
          <p className="text-xs text-brand-muted">{a.cefr_descriptor}</p>
          {!a.correct && <p className="text-sm text-[#8A6D12]">Para mejorar: {a.gap_if_wrong}</p>}
        </div>))}
      <div className="no-print mt-5 flex gap-2"><button type="button" className={btn} onClick={() => window.print()}>Descargar PDF "Mi diagnóstico"</button><button type="button" className="rounded-full border-2 border-[#0F2A44] px-5 py-2.5 font-semibold text-[#0F2A44]" onClick={() => setStep("report")}>Volver</button></div>
    </div>);

  return (
    <div className={box} data-testid="report"><div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900"><b>Datos limitados · بيانات محدودة</b><p className="mt-2">Solo se han usado {rep.n} preguntas de las 40 previstas. El banco actual es preliminar; esta cifra no permite una medición completa de tu nivel.</p><p className="mt-2" dir="rtl">النتيجة استرشادية جدًا لأن عدد الأسئلة المتاحة قليل. مفيش بيانات في مهارة لا يعني إن مستواك فيها صفر.</p></div>
      <p className="text-sm uppercase tracking-widest text-brand-muted">Diagnóstico</p>
      {rep.score.max === 0 || rep.score.score === 0 ? <div data-testid="unknown"><p className="mt-2 text-xl text-brand-cream">No pudimos determinar tu nivel - Habla con Mo</p><ContactButtons className="mt-3" /></div> : <p className="mt-2 text-xl text-brand-cream">Nivel orientativo: <b className="mt-2 block text-5xl text-[#0E3A6E]" data-testid="rep-level">{rep.level}</b></p>}
      <p className="text-sm font-semibold text-[#8A6D12]">Estimación preliminar, no certificado oficial · Pendiente de revisión del profesor</p>
      <div className="mt-4 space-y-3">{SKILLS.map((s) => (
        <div key={s}><p className="text-sm text-brand-cream">{s}: {rep.skills[s] == null ? "Sin evaluar · لم يُختبر" : rep.skills[s] + "%"}</p>
          {rep.skills[s] != null && <div className="mt-1 h-3 overflow-hidden rounded-full bg-black/10"><div className="h-full bg-[#0E3A6E]" style={{ width: rep.skills[s] + "%" }} /></div>}</div>))}</div>
      <p className="mt-4 font-semibold text-brand-cream">Puntos fuertes</p><p className="text-brand-cream/80">{rep.strengths.length ? rep.strengths.join(", ") : "Todavía no hay datos suficientes."}</p>
      <p className="mt-3 font-semibold text-brand-cream">Para mejorar</p>
      <ul className="list-disc ps-5 text-brand-cream/80">{rep.gaps.length ? rep.gaps.map((g, i) => <li key={i}>{g.gap}</li>) : <li>No se detectaron dificultades en esta muestra limitada; eso no descarta que existan otras.</li>}</ul>
      <p className="mt-3 text-xs text-brand-muted">Puntuación ponderada provisional: {rep.score.score}/{rep.score.max}. IRT sin calibrar (hace falta un piloto de 50 alumnos). Preguntas usadas: {rep.n} de 40 previstas.</p>
            {saved === "no" && <p className="mt-1 text-xs text-[#8A6D12]">No se pudo guardar tu resultado ahora.</p>}
      <div className="no-print mt-5 flex gap-2"><button type="button" className={btn} onClick={() => setStep("review")} data-testid="to-review">Revisar mis respuestas</button></div>
      <Community compact />
    </div>);
}
