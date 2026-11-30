import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { auth, db } from "@/lib/firebase";
import { signInAnonymously } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { BANK, TIER_LIST, MAX_FAILS, TYPE_LABEL, placeSub } from "@/content/placement2";
import { watchGroups, seatsLeft } from "@/lib/seats";
import ContactButtons, { AskWhatsApp } from "@/components/ContactButtons";
import Community from "@/components/Community";
import { useT } from "@/lib/i18n";
import { fmtDate } from "@/lib/dates";
import { DEMO } from "@/lib/swm";
import ProcessSteps from "@/components/ProcessSteps";

export const Route = createFileRoute("/_site/placement")({
  validateSearch: (s) => ({ g: typeof s.g === "string" ? s.g : "", plan: typeof s.plan === "string" ? s.plan : "" }),
  head: () => ({ meta: [{ title: "Prueba de nivel · Spanish with Mo" }] }),
  component: Page,
});

const box = "mx-auto max-w-xl rounded-2xl border border-brand-line bg-brand-surface p-6 sm:p-8";
const btn = "rounded-full bg-brand-amber px-7 py-3 text-lg font-semibold text-[#0F2A44] disabled:opacity-40";

function speak(text) {
  try { const u = new SpeechSynthesisUtterance(text); u.lang = "es-ES"; u.rate = 0.9; window.speechSynthesis.cancel(); window.speechSynthesis.speak(u); return true; } catch { return false; }
}

function Page() {
  const { g: gid, plan } = Route.useSearch(); const { t, lang } = useT();
  const [f, setF] = useState({ name: "", email: "" });
  const [step, setStep] = useState("intro"); // intro | q | writing | result
  const [ti, setTi] = useState(0); const [qi, setQi] = useState(0);
  const [sel, setSel] = useState(-1); const [done, setDone] = useState(false);
  const [fails, setFails] = useState(0); const [corr, setCorr] = useState(0);
  const [tiers, setTiers] = useState([]); const [answers, setAnswers] = useState([]);
  const [writing, setWriting] = useState(""); const [res, setRes] = useState(null); const [saved, setSaved] = useState("");
  const [groups, setGroups] = useState([]);
  const [noVoice, setNoVoice] = useState(false);
  const ok = f.name.trim().length > 1 && /^\S+@\S+\.\S+$/.test(f.email.trim());
  useEffect(() => watchGroups(setGroups), []);

  const tier = TIER_LIST[ti]; const qs = BANK[tier]; const q = qs[qi];
  const record = (skipped) => {
    const right = !skipped && sel === q.a;
    setAnswers([...answers, { tier, t: q.t, q: q.q, chosen: skipped || sel < 0 ? "" : q.o[sel], correct: right, skipped }]);
    if (right) setCorr(corr + 1); else setFails(fails + 1);
    setDone(true);
  };
  const next = () => {
    const stopped = fails >= MAX_FAILS; const last = qi + 1 >= qs.length;
    if (stopped || last) {
      const row = { tier, c: corr, n: qi + 1, fails, passed: fails < MAX_FAILS };
      const all = [...tiers, row]; setTiers(all);
      if (row.passed && ti + 1 < TIER_LIST.length) { setTi(ti + 1); setQi(0); setFails(0); setCorr(0); } else setStep("writing");
    } else setQi(qi + 1);
    setSel(-1); setDone(false);
  };
  const finish = async (skipWriting) => {
    const sub = placeSub(tiers); const correctTotal = answers.filter((a) => a.correct).length;
    const score = Math.round((100 * correctTotal) / (TIER_LIST.length * 8));
    const r = { sub, score, tiers, writing: skipWriting ? "" : writing.trim().slice(0, 590) };
    setRes(r); setStep("result"); if (score > 0) { try { localStorage.setItem("swm_test_done", JSON.stringify({ sub, name: f.name.trim(), email: f.email.trim().toLowerCase(), score })); } catch {} }
    const rec = { name: f.name.trim().slice(0, 79), email: f.email.trim().toLowerCase().slice(0, 119), score, level: sub, sub, tiers, writing: r.writing, wrong: answers.filter((a) => !a.correct && !a.skipped).map((a) => a.q).slice(0, 20), skipped: answers.filter((a) => a.skipped).length, answers: answers.map((a) => ({ tier: a.tier, q: a.q, chosen: a.chosen, correct: a.correct, skipped: a.skipped })) };
    if (DEMO) { const all = JSON.parse(localStorage.getItem("swm_demo_placement") || "[]"); all.unshift({ ...rec, id: "p" + Date.now() }); localStorage.setItem("swm_demo_placement", JSON.stringify(all)); setSaved("demo"); return; }
    try { let u = auth.currentUser; if (!u) u = (await signInAnonymously(auth)).user; await setDoc(doc(db, "placement", u.uid), { ...rec, createdAt: serverTimestamp() }); setSaved("ok"); } catch { setSaved("no"); }
  };

  if (step === "intro") return (
    <div className={box}>
      <h1 className="text-3xl font-bold text-brand-cream">Prueba de nivel</h1>
      <p className="mt-3 text-lg leading-relaxed text-brand-cream/80">Empezamos en A1. Si lo haces bien, pasas a A2 y después a B1. Si fallas 3 preguntas en un nivel, la prueba termina. "No sé" cuenta como error, sin penalización extra.</p>
      {gid && <p className="mt-2 text-sm text-brand-muted">Después de la prueba podrás reservar tu lugar.</p>}
      <label className="mt-5 block text-base text-brand-cream">Nombre<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className="mt-1 w-full rounded-xl border border-brand-line bg-white px-4 py-3 text-lg text-[#0F2A44]" /></label>
      <label className="mt-3 block text-base text-brand-cream">Correo electrónico<input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className="mt-1 w-full rounded-xl border border-brand-line bg-white px-4 py-3 text-lg text-[#0F2A44]" /></label>
      <button type="button" disabled={!ok} onClick={() => setStep("q")} className={"mt-6 w-full " + btn}>Empezar</button>
      <div className="mt-3 text-center"><AskWhatsApp /></div>
    </div>);

  if (step === "q") return (
    <div className={box} data-testid="placement-q">
      <p className="text-sm text-brand-muted">Nivel {tier} · pregunta {qi + 1} de {qs.length} · {TYPE_LABEL[q.t]}</p>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/10"><div className="h-full bg-gradient-to-r from-[#0F2A44] to-[#C9A227]" style={{ width: Math.round(((ti * 8 + qi) / 24) * 100) + "%" }} /></div>
      {q.t === "lis" && (
        <div className="mt-4 rounded-xl bg-[#F6F0D8] p-3">
          <button type="button" onClick={() => { if (!speak(q.s)) setNoVoice(true); }} className="rounded-full bg-[#0F2A44] px-5 py-2.5 text-base font-semibold text-white">▶ Escuchar</button>
          <p className="mt-2 text-sm text-[#0F2A44]">Voz del navegador (no es una grabación). Puedes escuchar otra vez.</p>
          {noVoice && <p className="mt-2 text-sm text-[#8A6D12]">Tu navegador no tiene voz en español. Texto: {q.s}</p>}
        </div>)}
      <p className="mt-5 text-2xl leading-snug text-brand-cream">{q.q}</p>
      <div className="mt-4 grid gap-2">
        {q.o.map((o, k) => <button key={k} type="button" disabled={done} onClick={() => setSel(k)} className={`rounded-xl border px-4 py-3.5 text-left text-lg text-[#0F2A44] ${sel === k ? "border-[#C9A227] bg-[#F6F0D8]" : "border-brand-line bg-white"}`}>{o}</button>)}
      </div>
      {!done ? (
        <div className="mt-4 flex gap-2">
          <button type="button" disabled={sel < 0} onClick={() => record(false)} className={"flex-1 " + btn}>Responder</button>
          <button type="button" onClick={() => { setSel(-1); record(true); }} className="flex-1 rounded-full border-2 border-dashed border-brand-line px-4 py-3 text-base text-brand-muted">No sé</button>
        </div>
      ) : <button type="button" onClick={next} className={"mt-4 w-full " + btn}>Siguiente</button>}
    </div>);

  if (step === "writing") return (
    <div className={box} data-testid="placement-writing">
      <h2 className="text-2xl font-bold text-brand-cream">Escribe 3 frases sobre ti</h2>
      <textarea rows={5} value={writing} onChange={(e) => setWriting(e.target.value)} className="mt-4 w-full rounded-xl border border-brand-line bg-white p-3 text-lg text-[#0F2A44]" />
      <div className="mt-4 flex gap-2"><button type="button" onClick={() => finish(false)} disabled={writing.trim().length < 5} className={"flex-1 " + btn}>Ver resultado</button><button type="button" onClick={() => finish(true)} className="flex-1 rounded-full border-2 border-dashed border-brand-line px-4 py-3 text-base text-brand-muted">No sé</button></div>
    </div>);

  const target = gid ? groups.find((g) => g.id === gid) : null;
  const match = groups.filter((g) => g.level === res.sub);
  const unknown = res.score === 0;
  return (
    <div className={box} data-testid="placement-result">
      <p className="text-sm uppercase tracking-widest text-brand-muted">{t("Tu resultado")}</p>
      {unknown ? (
        <div data-testid="unknown"><p className="mt-2 text-2xl text-brand-cream">{t("No pudimos determinar tu nivel - Habla con Mo")}</p><ContactButtons className="mt-4" waLabel={t("Hablar con Mo por WhatsApp")} /></div>
      ) : (<>
        <section className="mt-4 rounded-2xl bg-[#0E3A6E] p-5 text-white" data-testid="level-summary">
          <p className="text-xs font-semibold uppercase tracking-widest">Nivel orientativo · المستوى المبدئي</p>
          <p className="mt-2 text-5xl font-bold" data-testid="res-sub">{res.sub}</p>
          <p className="mt-3 text-sm leading-relaxed">Estimación inicial para orientar tu aprendizaje. No es un certificado oficial.</p>
          <p className="mt-2 text-sm leading-relaxed" dir="rtl">ده تقدير مبدئي للمستوى، مش شهادة معتمدة. إجاباتك والكتابة محتاجين مراجعة المدرس.</p>
        </section>
        <section className="mt-5" data-testid="level-breakdown"><h2 className="text-lg font-bold text-[#0E3A6E]">Tu recorrido en la prueba · تفاصيل الاختبار</h2><p className="mt-1 text-sm text-brand-muted">Cada fila muestra aciertos y preguntas respondidas de ese nivel. Un nivel no evaluado no equivale a cero.</p>
          <div className="mt-3 space-y-2">{TIER_LIST.map(level => { const row = res.tiers.find(x => x.tier === level); return <div key={level} className="rounded-xl border border-brand-line bg-white p-4"><div className="flex flex-wrap items-center justify-between gap-2"><b className="text-lg text-[#0E3A6E]">{level}</b><span className="text-sm">{row ? row.c + " aciertos / " + row.n + " preguntas" : "No evaluado · لم يُختبر"}</span></div>{row && <><div role="meter" aria-label={"Aciertos en " + level} aria-valuemin={0} aria-valuemax={row.n} aria-valuenow={row.c} className="mt-2 h-2 rounded-full bg-[#EEF3F9]"><div className="h-2 rounded-full bg-[#0E3A6E]" style={{width: (row.n ? 100 * row.c / row.n : 0) + "%"}} /></div><p className="mt-2 text-xs text-brand-muted">{row.passed ? "Tramo completado; se continuó según las reglas de la prueba." : "La prueba se detuvo en este tramo."}</p></>}</div>; })}</div>
        </section>
        <details className="mt-4 rounded-xl border border-brand-line p-4"><summary className="cursor-pointer text-sm font-semibold">Cómo se calcula · طريقة الحساب</summary><p className="mt-2 text-sm text-brand-muted">La cifra global es {res.score}/100: aciertos sobre las 24 preguntas previstas, incluidas las no alcanzadas por la parada adaptativa. No es un porcentaje de dominio del idioma. La escritura no tiene nota automática.</p><p className="mt-2 text-sm" dir="rtl">الرقم ده مش نسبة إجادتك للإسباني. الاختبار ممكن يقف قبل ما تشوف كل الأسئلة، والكتابة ما اتصححتش تلقائيًا.</p></details>
        <section className="mt-4 rounded-xl bg-[#EEF3F9] p-4"><h2 className="font-semibold text-[#0E3A6E]">Siguiente paso · الخطوة الجاية</h2><p className="mt-2 text-sm">Revisa el resultado con Mo para confirmar tu grupo y trabajar lo que necesitas.</p><ContactButtons className="mt-3" /></section>
        {saved === "no" && <p role="alert" className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">No se pudo guardar el resultado. Conserva una captura y compártela con Mo si quieres revisarlo.</p>}
        {target && target.level === res.sub && <div className="mt-4"><p className="text-lg font-semibold text-[#1F6B5E]" data-testid="congrats">{t("Este grupo es para tu nivel.")}</p><Link to="/g/$gid" params={{ gid: target.id }} className="mt-2 inline-flex rounded-full bg-brand-amber px-6 py-3 font-semibold text-[#0F2A44]" data-testid="to-group">{t("Ir al grupo para reservar")}</Link></div>}
        {target && target.level !== res.sub && <p className="mt-4 text-lg text-brand-cream" data-testid="mismatch">{t("Tu nivel es {a}; este grupo es {b}. Habla con Mo para elegir el grupo correcto.", { a: res.sub, b: target.level })}</p>}
        {(!target || target.level !== res.sub) && match.map((g) => <Link key={g.id} to="/g/$gid" params={{ gid: g.id }} className="mt-2 block rounded-xl border border-brand-line bg-white p-3 text-brand-cream">{g.level} · {fmtDate(g.startDate, lang)} · {t("Ver grupo")}</Link>)}
        {!target && !match.length && <p className="mt-4 text-brand-cream/80">{t("Todavía no hay un grupo abierto para tu nivel. Mo te avisará.")}</p>}
        <ProcessSteps res={res} plan={plan} />
      </>)}
      <Community compact />
    </div>);
}
