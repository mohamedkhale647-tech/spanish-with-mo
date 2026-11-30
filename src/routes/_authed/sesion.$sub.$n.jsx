import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { getSesion, analyze } from "@/content/sesionPage";
import { getGuide, saveGuide } from "@/lib/guides";
import S04Tasks from "@/components/S04Tasks";
import S04Book from "@/components/S04Book";
import LocalBoard from "@/components/LocalBoard";

export const Route = createFileRoute("/_authed/sesion/$sub/$n")({ ssr: false, head: () => ({ meta: [{ title: "Sesión · Spanish with Mo" }] }), component: Page });

const card = "border-t border-[#E6E1D6] pt-5 pb-1";
const BOOK_CSS = `[data-testid=sesion-page]{font-family:Georgia,"Times New Roman",serif;font-size:17px}[data-testid=sesion-page] h2{font-weight:700;color:#173B63}@media print{body *{visibility:hidden!important}[data-testid=sesion-page],[data-testid=sesion-page] *{visibility:visible!important}[data-testid=sesion-page]{position:absolute;left:0;top:0;width:100%;background:#fff}[data-testid=sesion-page] button,.no-print{display:none!important}}`;
const gold = "rounded-full bg-brand-amber px-5 py-2.5 text-sm font-semibold text-[#0F2A44]";
const navy = "rounded-full border border-[#0F2A44] bg-[#0F2A44] px-5 py-2.5 text-sm font-semibold text-white";
const ghost = "rounded-full border border-brand-line bg-white px-5 py-2.5 text-sm font-semibold text-[#0F2A44]";

function Page() {
  const { sub, n } = Route.useParams(); const { user } = useAuth();
  const teacher = user?.role === "admin";
  const [tab, setTab] = useState("student");
  const S = getSesion(sub, n);
  if (!S) return <div className="mx-auto max-w-xl px-5 py-12" data-testid="sesion-na"><p className="text-brand-cream">Sesión {n} de {sub}: en preparación.</p><Link to="/sessions" className="underline">← Sesiones</Link></div>;
  const completed = 0;
  const [scene, setScene] = useState(1);
  if (S.html) return (<div className="mx-auto w-full max-w-none py-2" style={{ marginInline: 0, paddingInline: 0, paddingBottom: 200, width: "100%", maxWidth: "none", minWidth: 0 }} data-testid="book-wrap"><Link to="/sessions" className="text-sm text-[#0E3A6E] hover:text-[#1A5FA0] underline">← Sesiones</Link><S04Book S={S} /></div>);
  return (
    <div className="mx-auto max-w-2xl bg-white py-6" style={{ marginInline: -6, paddingInline: 0, paddingBottom: 200 }} data-testid="sesion-page">
      <style>{BOOK_CSS}</style>
      <LocalBoard />
      <Link to="/sessions" className="text-sm text-[#0E3A6E] hover:text-[#1A5FA0] underline no-print">← Sesiones</Link>
      <button type="button" onClick={() => window.print()} data-testid="download-pdf" className="no-print mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-full border-2 border-[#173B63] bg-white px-5 py-2.5 text-base font-semibold text-[#173B63]">⬇ Descargar PDF / Libro</button>
      <div className="mt-3 rounded-2xl bg-[#0F2A44] p-5 text-white" data-testid="sesion-header">
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#C9A227]">{S.sub} · {S.group} · Sesión {String(S.n).padStart(2, "0")} / {S.total}</p>
        <p className="mt-2 font-display text-2xl">{completed} completadas</p>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/20"><div className="h-full bg-[#C9A227]" style={{ width: Math.round((completed / S.total) * 100) + "%" }} data-testid="sesion-progress" /></div>
        <p className="mt-3 text-sm text-white/80">{S.completeNote}</p>
      </div>
      {S.scenes ? (
        <div className="mt-4" data-testid="scenes">
          <div className="grid grid-cols-4 gap-2" role="tablist" aria-label="Escenas">
            {Array.from({ length: S.scenes }, (_, i) => i + 1).map((k) => <button key={k} type="button" role="tab" aria-selected={scene === k} onClick={() => setScene(k)} aria-current={scene === k ? "step" : undefined} data-testid={"scene-" + k} className={"h-14 rounded-2xl border text-xl font-bold " + (scene === k ? "border-[#0F2A44] bg-[#C9A227] text-[#0F2A44] ring-4 ring-[#0F2A44]/30 shadow-md" : "border-brand-line bg-white text-[#0F2A44]")}>{k}</button>)}
          </div>
          <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#0F2A44] px-4 py-1.5 text-xs font-semibold text-white" data-testid="scene-indicator"><span className="h-2 w-2 rounded-full bg-[#C9A227]" />Estás en la escena {scene} de {S.scenes}</p>
          <h2 className="mt-2 font-display text-2xl text-brand-cream" data-testid="scene-title">Escena {scene} de {S.scenes}</h2>
          {teacher && <div className="mt-2" data-testid="scene-guide"><Guide key={"g" + scene} S={S} user={user} gid={`${S.sub}-S${S.n}-E${scene}`} title={`Guía del profesor · Escena ${scene}`} /></div>}
          <section className={card + " mt-4"} data-testid="scene-student"><p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8A6D12]">Pantalla del estudiante · Escena {scene}</p><p className="mt-2 text-brand-muted" data-testid="scene-pending">Pendiente: Mo todavía no ha enviado el contenido de esta escena (preguntas y ejemplos).</p></section>
          <h3 className="mt-6 text-lg font-semibold text-brand-cream">Lo que Mo sí envió de esta sesión</h3>
          <Student S={S} teacher={teacher} />
        </div>
      ) : (<>
      <div className="mt-4 flex gap-2" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "student"} onClick={() => setTab("student")} className={tab === "student" ? gold : ghost} data-testid="tab-student">Student Material</button>
        {teacher && <button type="button" role="tab" aria-selected={tab === "teacher"} onClick={() => setTab("teacher")} className={tab === "teacher" ? gold : ghost} data-testid="tab-teacher">Teacher Guide</button>}
      </div>
      {tab === "student" || !teacher ? <Student S={S} teacher={teacher} /> : <Guide S={S} user={user} />}
      </>)}
    </div>);
}

const LISTEN = "Escucha: Un candidato tuvo una entrevista desastrosa. Tres días después recibió un correo con una oportunidad en Madrid: tres meses, prácticas, alojamiento el primer mes y posible contrato. Tenía que decidir antes del viernes. Tenía miedo, su familia necesitaba su ayuda y no tenía muchos ahorros. Pidió consejo a un amigo. Su amigo le dijo: Yo que tú, hablaría con tu familia y valorarías las consecuencias. Al final, decidió aceptar la oportunidad con ciertas condiciones. Si hubiera rechazado la oferta, habría dejado pasar una oportunidad importante.";
function Student({ S, teacher }) {
  const [text, setText] = useState(""); const [res, setRes] = useState(null);
  if (S.html) return (
    <div className="mt-4 space-y-4" data-testid="student-material">
      <style>{`.s04 h1{font-family:var(--font-display,serif);font-size:1.7rem;line-height:1.2;color:#0F2A44;font-weight:700}.s04 h2{font-size:1.35rem;line-height:1.25;margin-top:.5rem;color:#8A6D12;font-weight:600}.s04 h3{font-size:1.15rem;line-height:1.3;margin-top:.25rem;color:#0F2A44;font-weight:700}.s04 p{margin-top:.75rem;font-size:1.05rem;line-height:1.65;color:#0F2A44;overflow-wrap:anywhere}.s04 b{font-weight:700}.s04 hr{margin:1.4rem 0;border:0;border-top:2px solid #E7D9A8}`}</style>
      <article className={card + " s04"} data-testid="s04-html" dangerouslySetInnerHTML={{ __html: S.html }} />
      <section className={card} data-testid="s04-listening"><h3 className="text-lg font-bold text-[#0F2A44]">Sección 9 - Comprensión auditiva</h3><p className="mt-3 text-[1.05rem] leading-relaxed text-[#0F2A44]">{LISTEN}</p></section>
      <S04Tasks />
      {teacher && <section className={card} data-testid="gaps"><p className="text-sm font-semibold text-[#8A6D12]">Pendiente (solo lo ve el profesor)</p><ul className="mt-2 list-disc ps-5 text-sm text-brand-cream">{S.gaps.map((g) => <li key={g}>{g}</li>)}</ul></section>}
    </div>);
  if (!S.hasLesson) return (
    <div className="mt-4 space-y-4" data-testid="student-material">
      <section className={card}><h2 className="font-display text-2xl text-brand-cream">{S.title}</h2><p className="mt-3 text-brand-muted" data-testid="pending-s">Material pendiente: todavía no está cargado.</p></section>
      {teacher && <section className={card} data-testid="gaps"><p className="text-sm font-semibold text-[#8A6D12]">Pendiente (solo lo ve el profesor)</p><ul className="mt-2 list-disc ps-5 text-sm text-brand-cream">{S.gaps.map((g) => <li key={g}>{g}</li>)}</ul></section>}
    </div>);
  return (
    <div className="mt-4 space-y-4" data-testid="student-material">
      <section className={card}>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8A6D12]">La situación</p>
        <h2 className="mt-1 font-display text-2xl text-brand-cream">{S.situationTitle}</h2>
        <p className="mt-2 text-lg text-brand-cream">{S.situationText}</p>
        {teacher && <p className="mt-2 text-xs text-[#8A6D12]" data-testid="gap-situation">[Pendiente: texto completo de la situación]</p>}
      </section>
      <section className={card}>
        <h3 className="text-xl font-semibold text-brand-cream">{S.question}</h3>
        <textarea rows={5} value={text} onChange={(e) => { setText(e.target.value); setRes(null); }} placeholder="Escribe tu respuesta en español" data-testid="answer" className="mt-3 w-full rounded-xl border border-brand-line bg-white p-3 text-lg text-[#0F2A44]" />
        <button type="button" disabled={text.trim().length < 3} onClick={() => setRes(analyze(text))} className={gold + " mt-3 disabled:opacity-40"} data-testid="check">Ver feedback</button>
        {res && (
          <div className="mt-4 rounded-xl bg-[#F6F0D8] p-4 text-[#0F2A44]" data-testid="feedback">
            <p className="font-semibold">Feedback inmediato (automático, aproximado)</p>
            {res.n < 5 ? <p className="mt-2">Escribe al menos una frase completa (más de 4 palabras).</p> : (<>
              <p className="mt-2">Indefinido (acciones terminadas): <b data-testid="fb-pret">{res.pret.length ? res.pret.join(", ") : "ninguno detectado"}</b></p>
              <p>Imperfecto (situación o fondo): <b data-testid="fb-impf">{res.impf.length ? res.impf.join(", ") : "ninguno detectado"}</b></p>
              {!res.pret.length && <p className="mt-2">Falta el indefinido: cuenta qué hizo o qué pasó, acción por acción.</p>}
              {!res.impf.length && <p className="mt-2">Falta el imperfecto: describe cómo era la situación (cómo estaba, qué sentía, qué pasaba alrededor).</p>}
              <p className="mt-3 font-semibold">Vocabulario (tus palabras)</p>
              <p data-testid="fb-vocab">{res.vocab.length ? res.vocab.join(" · ") : "—"}</p>
              <p className="mt-3 text-xs text-[#8A6D12]">Solo detecto terminaciones verbales; no corrijo todo. Tu profesor revisa tu respuesta. La sesión no se completa por este botón.</p>
            </>)}
          </div>)}
      </section>
      <section className={card} data-testid="grammar-box">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8A6D12]">Gramática</p>
        <p className="mt-1 text-lg text-brand-cream">Indefinido vs Imperfecto</p>
        {teacher && <p className="mt-2 text-xs text-[#8A6D12]">[Pendiente: explicación de la sesión; por ahora solo se marca en la respuesta del estudiante]</p>}
      </section>
      <section className={card} data-testid="transcript-box">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8A6D12]">Texto de escucha (por escrito, sin vídeo)</p>
        {S.transcript ? <p className="mt-2 whitespace-pre-line text-lg text-brand-cream">{S.transcript}</p> : <p className="mt-2 text-brand-muted" data-testid="transcript-gap">Texto pendiente: Mo todavía no lo ha enviado.</p>}
        <p className="mt-3 text-xs text-brand-muted" data-testid="video-rule">{S.videoRule}</p>
      </section>
      {teacher && (
        <section className={card} data-testid="gaps"><p className="text-sm font-semibold text-[#8A6D12]">Pendiente (solo lo ve el profesor)</p><ul className="mt-2 list-disc ps-5 text-sm text-brand-cream">{S.gaps.map((g) => <li key={g}>{g}</li>)}</ul></section>)}
    </div>);
}

function Guide({ S, user, gid, title }) {
  const owner = user?.role === "admin";
  const [f, setF] = useState(null); const [msg, setMsg] = useState("");
  const id = gid || `${S.sub}-S${S.n}`;
  useEffect(() => { getGuide(id).then((x) => setF(x ?? {})); }, [id]);
  if (f === null) return <p className="mt-4 text-brand-muted">…</p>;
  const save = async () => { setMsg(""); try { await saveGuide(id, f); setMsg("Guardado."); } catch { setMsg("No se pudo guardar (solo el propietario, reglas v14.2)."); } };
  return (
    <div className="mt-4 space-y-4" data-testid="teacher-guide">
      <p className="rounded-xl bg-[#F6F0D8] p-3 text-sm text-[#0F2A44]">{title || "Guía del profesor"}: no la ve ningún estudiante. Los títulos son de Mo; los textos todavía no se han enviado.</p>
      {S.guideFields.map(([k, es, en]) => (
        <section key={k} className={card}>
          <h3 className="text-lg font-semibold text-brand-cream">{es} <span className="text-sm font-normal text-brand-muted">· {en}</span></h3>
          {owner ? <textarea rows={4} value={f[k] || ""} onChange={(e) => setF({ ...f, [k]: e.target.value })} placeholder="[Pendiente: Mo escribe este texto]" className="mt-2 w-full rounded-xl border border-brand-line bg-white p-3 text-base text-[#0F2A44]" /> : <p className="mt-2 text-brand-cream">{f[k] || "[Pendiente: Mo escribe este texto]"}</p>}
        </section>))}
      {owner && <div><button type="button" onClick={save} className={navy} data-testid="guide-save">Guardar guía</button> {msg && <span className="ms-2 text-sm">{msg}</span>}</div>}
    </div>);
}
