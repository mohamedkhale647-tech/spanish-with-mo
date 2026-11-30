import { useEffect, useMemo, useState } from "react";
import { Hand, Users, Pin, Pencil } from "lucide-react";
import Whiteboard from "@/components/Whiteboard";
import { ANSWER_KINDS, DEMO, addAnswer, patchRoom, pinAnswer, removeHand, roomOf, setHand, subscribeAnswers, subscribeHands, subscribeRoom, whoAmI } from "@/lib/liveRoom";
import { useAuth } from "@/lib/AuthContext";
import { groupZoom } from "@/lib/zoom";


export default function LiveRoom() {
  const { profile } = useAuth();
  const me = useMemo(() => whoAmI(), [profile]);
  const isT = me.teacher;
  const [grp, setGrp] = useState(() => (profile?.group || "A").toString().trim().toUpperCase().slice(-1) || "A");
  const room = roomOf(isT ? grp : profile?.group);
  const [r, setR] = useState(null), [hands, setHands] = useState([]), [ans, setAns] = useState([]);
  const [wbOpen, setWbOpen] = useState(false), [big, setBig] = useState(false), [err, setErr] = useState("");
  const [text, setText] = useState(""), [kind, setKind] = useState(ANSWER_KINDS[0]), [sent, setSent] = useState("");
  const onErr = (e) => setErr(e && e.code === "permission-denied" ? "perm" : "net");
  useEffect(() => { setErr(""); return subscribeRoom(room, setR, onErr); }, [room]);
  useEffect(() => subscribeHands(room, setHands, onErr), [room]);
  useEffect(() => { if (!r) return; if (!(isT || r.answersOn)) { setAns([]); return; } return subscribeAnswers(room, setAns, onErr); }, [room, r?.answersOn, isT]);
  useEffect(() => { if (!isT && me.uid) setHand(room, me.uid, me.name, false).catch(onErr); }, [room, me.uid]);
  useEffect(() => { if (!wbOpen) return; const k = (e) => { if (e.key === "Escape") setWbOpen(false); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [wbOpen]);
  if (!r) return <p className="py-10 text-center text-sm text-brand-muted">Cargando aula…</p>;
  const roster = hands.filter((h) => Date.now() - (h.t || 0) < 6 * 3600e3);
  const myHand = roster.find((h) => h.uid === me.uid);
  const canWrite = isT || r.penAll || (r.writers || []).includes(me.uid);
  const toggleWriter = (uid) => patchRoom(room, { writers: (r.writers || []).includes(uid) ? r.writers.filter((x) => x !== uid) : [...(r.writers || []), uid] }).catch(onErr);
  const sendAnswer = async () => { if (!text.trim() || !r.answersOn) return; try { await addAnswer(room, { uid: me.uid, name: me.name, kind, text }); setText(""); setSent("Enviado."); setTimeout(() => setSent(""), 2000); } catch (e) { onErr(e); } };
  const speaker = r.speakUid ? roster.find((h) => h.uid === r.speakUid) || { name: r.speakName } : null;
  const chk = "h-5 w-9 cursor-pointer";

  return (
    <div className="space-y-3 pb-44" data-testid="live-room">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="font-display text-2xl text-brand-cream">Aula en vivo</h1>
        {isT ? <div className="flex gap-1">{["A", "B", "C"].map((g) => <button key={g} type="button" onClick={() => setGrp(g)} className={`rounded-full px-3 py-1 text-xs font-semibold ${g === grp ? "bg-[#0F2A44] text-white" : "border border-brand-line"}`}>Grupo {g}</button>)}</div> : <span className="rounded-full border border-brand-line px-3 py-1 text-xs">{room.slice(1) && "Grupo " + room.slice(1)}</span>}
        {DEMO && <span className="rounded-full bg-[#FFF4D6] px-3 py-1 text-[11px] font-semibold text-[#8a5a00]">DEMO · solo este navegador</span>}
      </div>
      {err && <p role="alert" className="rounded-xl bg-[#FDECEA] px-4 py-2 text-xs text-[#b3261e]" data-testid="live-err">{err === "perm" ? "El aula aún no está activa: faltan las reglas v14.6 (las publica el propietario)." : "Sin conexión con el aula. Reintenta."}</p>}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
        <div className="min-w-0 space-y-3">

          {isT && (
            <section className="rounded-2xl border border-[#C9A227] bg-[#FFF9E6] p-4 text-sm" data-testid="teacher-panel">
              <h2 className="mb-2 font-display text-lg text-[#0F2A44]">Control del profesor</h2>
              <label className="flex items-center gap-2"><input type="checkbox" className={chk} checked={!!r.penAll} onChange={(e) => patchRoom(room, { penAll: e.target.checked }).catch(onErr)} /> Todos pueden escribir en la pizarra</label>
              <label className="mt-1 flex items-center gap-2"><input type="checkbox" className={chk} checked={!!r.answersOn} onChange={(e) => patchRoom(room, { answersOn: e.target.checked }).catch(onErr)} /> Mostrar respuestas a todos con nombre <span className="text-[11px] text-brand-muted">(apagado por defecto)</span></label>
              <p className="mt-3 flex items-center gap-1 text-xs font-semibold text-brand-muted"><Users className="h-3.5 w-3.5" /> En el aula ({roster.length})</p>
              {roster.length === 0 && <p className="text-xs text-brand-muted">Nadie conectado todavía.</p>}
              <ul className="mt-1 space-y-1.5">{roster.map((h) => (
                <li key={h.uid} className="flex flex-wrap items-center gap-1.5 rounded-xl bg-white px-3 py-2"><span className="flex-1 text-sm">{h.up && <Hand className="me-1 inline h-3.5 w-3.5 text-[#C9A227]" />}{h.name}</span>
                  <button type="button" onClick={() => toggleWriter(h.uid)} className="rounded-full border border-brand-line px-2 py-1 text-[11px]">{(r.writers || []).includes(h.uid) ? "Quitar lápiz" : "Dar lápiz"}</button>
                  <button type="button" onClick={() => patchRoom(room, { askUid: r.askUid === h.uid ? "" : h.uid, askName: r.askUid === h.uid ? "" : h.name }).catch(onErr)} className="rounded-full border border-brand-line px-2 py-1 text-[11px]">{r.askUid === h.uid ? "Cancelar" : "Que escriba"}</button>
                  <button type="button" onClick={() => patchRoom(room, { speakUid: r.speakUid === h.uid ? "" : h.uid, speakName: r.speakUid === h.uid ? "" : h.name }).catch(onErr)} className="rounded-full bg-[#0F2A44] px-2 py-1 text-[11px] text-white">{r.speakUid === h.uid ? "Quitar palabra" : "Dar la palabra"}</button></li>))}</ul>
            </section>)}

          <section className="rounded-2xl border border-brand-line bg-white p-4" data-testid="answers">
            <h2 className="font-display text-lg text-[#0F2A44]">Respuestas</h2>
            {!isT && r.askUid === me.uid && <p className="mt-2 rounded-xl bg-[#E7F1EC] px-3 py-2 text-sm font-semibold text-[#1F6B5E]" data-testid="ask-banner"><Pencil className="me-1 inline h-4 w-4" /> Mo te pide que escribas ahora.</p>}
            {!isT && (r.answersOn ? <>
              <p className="mt-2 text-[11px] text-brand-muted">Tu respuesta la verán todos, con tu nombre.</p>
              <select value={kind} onChange={(e) => setKind(e.target.value)} className="mt-1 rounded-full border border-brand-line bg-white px-3 py-2 text-sm">{ANSWER_KINDS.map((k) => <option key={k}>{k}</option>)}</select>
              <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={500} rows={3} placeholder="Escribe aquí tu respuesta" data-testid="answer-in" className={`mt-2 w-full rounded-xl border p-3 text-sm ${r.askUid === me.uid ? "border-[#2F8F7F] ring-2 ring-[#2F8F7F]/40" : "border-brand-line"}`} />
              <button type="button" onClick={sendAnswer} className="mt-2 min-h-11 rounded-full bg-[#0F2A44] px-5 text-sm font-semibold text-white" data-testid="answer-send">Enviar a todos</button> <span className="text-xs text-[#1F6B5E]">{sent}</span>
            </> : <p className="mt-2 text-sm text-brand-muted">El profesor aún no abrió las respuestas.</p>)}
            <ul className="mt-3 space-y-2">{[...ans].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)).map((a) => (
              <li key={a.id} className={`rounded-xl border p-3 text-sm ${a.pinned ? "border-[#C9A227] bg-[#FFF4D6]" : "border-brand-line"}`}><p className="text-[11px] text-brand-muted">{a.kind} · <b>{a.name}</b>{a.pinned && " · FIJADA"}</p><p className="whitespace-pre-wrap">{a.text}</p>
                {isT && <button type="button" onClick={() => pinAnswer(room, a.id, !a.pinned).catch(onErr)} className="mt-1 inline-flex items-center gap-1 rounded-full border border-brand-line px-2 py-1 text-[11px]"><Pin className="h-3 w-3" />{a.pinned ? "Quitar" : "Fijar"}</button>}</li>))}</ul>
            {isT && !r.answersOn && <p className="mt-2 text-xs text-brand-muted">Respuestas cerradas. Actívalas arriba para que los alumnos escriban y todos las vean.</p>}
          </section>
        </div>
      </div>

      <div className={`no-print fixed inset-x-0 bottom-[56px] z-[55] border-t-2 border-[#C9A227] bg-[#0F2A44] px-3 py-2 text-white lg:bottom-0`} data-testid="zoom-bar">
        <div className="mx-auto flex max-w-[1400px] items-stretch gap-2">
          <div className={`relative flex shrink-0 items-center justify-center rounded-xl bg-[#1f4467] text-center text-xs ${big ? "h-36 w-[40%] max-w-[260px]" : "h-16 w-24"}`}><b className="absolute start-2 top-1 text-[9px] tracking-widest text-[#E8A04A]">PROFESOR</b>Mo</div>
          <div className={`relative flex shrink-0 items-center justify-center rounded-xl bg-[#1f4467] text-center text-xs ${big ? "h-36 w-[40%] max-w-[260px]" : "h-16 w-24"}`} data-testid="speaker-box"><b className="absolute start-2 top-1 text-[9px] tracking-widest text-[#E8A04A]">HABLA</b>{speaker ? speaker.name : <span className="text-white/50">nadie</span>}</div>
          <div className="flex min-w-0 flex-1 flex-wrap content-center items-center gap-1.5">{roster.slice(0, 20).map((h) => <span key={h.uid} title={h.name} className={`flex items-center justify-center rounded-full bg-[#1f4467] text-[10px] ${big ? "h-11 w-11" : "h-8 w-8"} ${h.up ? "ring-2 ring-[#C9A227]" : ""}`}>{String(h.name).slice(0, 2).toUpperCase()}</span>)}</div>
        </div>
        <div className="mx-auto mt-1.5 flex max-w-[1400px] flex-wrap items-center gap-2 text-[11px]">
          <button type="button" onClick={() => setBig((v) => !v)} className="min-h-8 rounded-full border border-white/40 px-3">{big ? "Reducir" : "Agrandar"}</button>
          <button type="button" onClick={() => setWbOpen(true)} className="min-h-8 rounded-full bg-white px-3 font-semibold text-[#0F2A44]" data-testid="pizarra-btn">Pizarra</button>
          {!isT && <button type="button" onClick={() => setHand(room, me.uid, me.name, !myHand?.up).catch(onErr)} className="min-h-8 rounded-full bg-[#C9A227] px-3 font-semibold text-[#0F2A44]" data-testid="hand-btn">{myHand?.up ? "Bajar la mano" : "Quiero participar"}</button>}
          <a href={groupZoom(isT ? grp : profile?.group)} target="_blank" rel="noreferrer" className="min-h-8 rounded-full bg-[#2D8CFF] px-3 py-1.5 font-semibold">Abrir Zoom</a>
          <span className="text-white/60">Presencia y mano levantada. El video está en Zoom.</span>
        </div>
      </div>
      {wbOpen && (<>
        <Whiteboard room={room} me={me} isTeacher={isT} canWrite={canWrite} full={true} onFull={() => setWbOpen(false)} onError={onErr} />
        <button type="button" onClick={() => setWbOpen(false)} className="fixed bottom-4 start-4 z-[70] min-h-11 rounded-full bg-[#C9A227] px-5 text-sm font-semibold text-[#0F1A2E] shadow-lg" data-testid="pizarra-close">Cerrar pizarra</button>
      </>)}
    </div>
  );
}
