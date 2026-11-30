import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { sendEmailLink, isEmailLink, finishEmailLink, auth, claimCode, isTeacher, signInGoogle, findCodeByEmail } from "@/lib/firebase";
import { getProfile } from "@/lib/firebase";
import { refreshProfile } from "@/lib/AuthContext";
import { GoogleIcon } from "./GoogleIcon";

const CODE = /^[0-9]{4,8}$/;
const MAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export function LoginPage() {
  const nav = useNavigate();
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [info, setInfo] = useState("");
  const [linkMode, setLinkMode] = useState(false);
  useEffect(() => {
    try { if (isEmailLink()) { setLinkMode(true); const e = localStorage.getItem("swm_email_for_signin"); if (e) { setEmail(e); finishLink(e); } else setInfo("Escribe el mismo correo al que te llegó el enlace y pulsa el botón."); } } catch { /* ignore */ }
    // eslint-disable-next-line
  }, []);
  const finishLink = async (em) => {
    setErr(""); setBusy(true);
    try { const u = (await finishEmailLink(em)).user; await after(u, ""); }
    catch (x) { setErr(x?.code === "auth/invalid-action-code" ? "Este enlace ya se usó o caducó. Pide uno nuevo." : x?.code === "auth/invalid-email" ? "Ese correo no coincide con el del enlace." : msg(x)); }
    setBusy(false);
  };
  const sendLink = async () => {
    setErr(""); setInfo("");
    const em = email.trim().toLowerCase();
    if (!MAIL.test(em)) { setErr("Escribe un correo válido."); return; }
    setBusy(true);
    try { await sendEmailLink(em); setInfo("Listo. Te enviamos un enlace a " + em + ". Ábrelo en este mismo dispositivo. Revisa también spam."); }
    catch (x) { setErr(x?.code === "auth/operation-not-allowed" ? "El acceso por correo aún no está activado. Avisa a Mo." : x?.code === "auth/unauthorized-continue-uri" ? "Esta dirección no está autorizada en Firebase todavía. Avisa a Mo." : msg(x)); }
    setBusy(false);
  };
  const after = async (u, c) => {
    if (c) await claimCode(c, u);
    await refreshProfile();
    if (isTeacher(u)) { nav({ to: "/teacher" }); return; }
    let p = await getProfile(u.uid);
    if (!p) { let fc = ""; try { fc = await findCodeByEmail(u); } catch { /* needs rules change */ } if (fc) { await claimCode(fc, u); await refreshProfile(); p = await getProfile(u.uid); } }
    if (p) nav({ to: "/dashboard" });
    else setErr("Entraste, pero este correo no tiene un código registrado. Pídele a Mo que lo añada, o escribe tu código arriba.");
  };

  const msg = (x) => {
    const c = x?.code || "";
    if (c === "auth/popup-blocked") return "Tu navegador bloqueó la ventana de Google. Permite las ventanas emergentes para este sitio y pulsa otra vez.";
    if (c === "auth/popup-closed-by-user" || c === "auth/cancelled-popup-request") return "Cerraste la ventana de Google. Pulsa una sola vez e inténtalo otra vez.";
    if (c === "auth/unauthorized-domain") return "Firebase no permite entrar desde esta dirección todavía. Avisa a Mo.";
    if (c === "auth/network-request-failed") return "Sin conexión. Inténtalo otra vez.";
    if (c === "nocode") return "Código no reconocido.";
    if (c === "used") return "Ese código ya está vinculado a otra cuenta.";
    if (c === "permission-denied") return "Este código no es de esta cuenta de Google o no existe. Entra con el correo que le diste a Mo.";
    return "No se pudo entrar. Inténtalo otra vez.";
  };
  const go = async (withCode) => {
    setErr(""); setBusy(true);
    const c = code.trim();
    if (!auth.currentUser && (!withCode || CODE.test(c))) { setErr("Abriendo Google… Elige tu cuenta en la ventana nueva. Si no la ves, permite las ventanas emergentes (icono en la barra de direcciones) y pulsa otra vez."); setTimeout(() => setBusy(false), 6000); }
    if (CODE.test(c)) sessionStorage.setItem("swm_code", c);
    try {
      if (withCode && !CODE.test(c)) { setErr("Ese código no tiene el formato correcto (ejemplo: 73001)."); setBusy(false); return; }
      const u = auth.currentUser || (await signInGoogle()).user;
      await after(u, withCode && CODE.test(c) ? c : "");
    } catch (x) { setErr(msg(x)); }
    setBusy(false);
  };
  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-ink px-5 py-10">
      <div className="w-full max-w-md">
        <a href="/app/" className="mb-8 flex items-center justify-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-amber/40 bg-brand-amber/10 font-display text-sm text-brand-amber">M</span>
          <span className="font-display text-[17px] text-brand-cream">Spanish with Mo</span>
        </a>
        <div className="rounded-2xl border border-brand-line bg-brand-surface p-6 sm:p-8">
          <p className="text-[10px] uppercase tracking-[0.26em] text-brand-muted">Entrar</p>
          <h1 className="mt-2 font-display text-3xl text-brand-cream">Entra a tu clase</h1>
          <p className="mt-2 text-sm leading-relaxed text-brand-muted">Elige una forma de entrar. Mo registró tu correo.</p>
          <form className="mt-6 space-y-3" autoComplete="off" onSubmit={(e) => { e.preventDefault(); go(true); }}>
            <label className="text-[10px] uppercase tracking-[0.18em] text-brand-muted" htmlFor="code">1 · Con tu código</label>
            <input id="code" name="swm-code" autoComplete="off" value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" placeholder="Escribe tu código" className="w-full rounded-xl border border-brand-line bg-brand-ink/50 px-4 py-3 text-sm text-brand-cream outline-none focus:border-brand-amber/50" />
            <button disabled={busy} className="w-full rounded-full bg-brand-amber px-5 py-3.5 text-sm font-medium text-brand-ink disabled:opacity-60">Entrar con mi código</button>
            <p className="text-[11px] text-brand-muted">Se abrirá una ventana de Google para confirmar tu correo.</p>
          </form>
          <div className="my-5 text-center text-[11px] uppercase tracking-[0.2em] text-brand-muted">o</div>
          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); linkMode ? finishLink(email.trim().toLowerCase()) : sendLink(); }}>
            <label className="text-[10px] uppercase tracking-[0.18em] text-brand-muted" htmlFor="mail">2 · Con tu correo</label>
            <input id="mail" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@correo.com" className="w-full rounded-xl border border-brand-line bg-brand-ink/50 px-4 py-3 text-sm text-brand-cream outline-none focus:border-brand-amber/50" />
            <button disabled={busy} className="w-full rounded-full border border-brand-amber/60 px-5 py-3.5 text-sm font-medium text-brand-amber disabled:opacity-60">{linkMode ? "Confirmar y entrar" : "Enviarme un enlace de acceso"}</button>
          </form>
          <div className="my-5 text-center text-[11px] uppercase tracking-[0.2em] text-brand-muted">o</div>
          <button disabled={busy} onClick={() => go(false)} className="flex w-full items-center justify-center gap-2 rounded-full border border-brand-line px-5 py-3.5 text-sm font-medium text-brand-cream hover:bg-white/5 disabled:opacity-60"><GoogleIcon className="h-4 w-4" /> 3 · Continuar con Google</button>
          {info && <p role="status" className="mt-4 text-xs text-brand-cream">{info}</p>}
          {err && <p role="alert" className="mt-4 text-xs text-brand-amber">{err}</p>}
          <p className="mt-5 text-[11px] leading-relaxed text-brand-muted">No guardamos contraseñas. Google solo confirma tu correo.</p>
        </div>
      </div>
    </div>
  );
}
