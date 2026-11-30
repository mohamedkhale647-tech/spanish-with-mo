import { useEffect, useRef, useState } from "react";
import { useNavigate, Link } from "@tanstack/react-router";
import { TEACHERS, signOutNow, sendEmailLink, isEmailLink, finishEmailLink, auth, isTeacher, signInGoogle, signInPassword, resetPassword, sendEmailVerification, logLogin, googleStudentEntry } from "@/lib/firebase";
import { getProfile } from "@/lib/firebase";
import { refreshProfile } from "@/lib/AuthContext";
import { GoogleIcon } from "./GoogleIcon";

const DICT = {"welcome": {"es": "Bienvenido de nuevo", "en": "Welcome back", "ar": "أهلاً بعودتك"}, "sub": {"es": "Entra a tu cuenta de Spanish with Mo", "en": "Sign in to your Spanish with Mo account", "ar": "سجّل الدخول إلى حسابك في Spanish with Mo"}, "google": {"es": "Continuar con Google", "en": "Continue with Google", "ar": "المتابعة عبر Google"}, "or": {"es": "o", "en": "or", "ar": "أو"}, "label": {"es": "Tu código o tu correo", "en": "Your code or your email", "ar": "رمزك أو بريدك الإلكتروني"}, "ph": {"es": "Código o tu@correo.com", "en": "Code or you@email.com", "ar": "الرمز أو بريدك"}, "btnCode": {"es": "Entrar con mi código", "en": "Sign in with my code", "ar": "الدخول برمزي"}, "btnMail": {"es": "Enviarme un enlace de acceso", "en": "Email me a sign-in link", "ar": "أرسل لي رابط الدخول"}, "btnConfirm": {"es": "Confirmar y entrar", "en": "Confirm and sign in", "ar": "تأكيد والدخول"}, "hintMail": {"es": "Te llega un enlace a tu correo. Se entra en esta misma página.", "en": "A link arrives in your email. You sign in on this same page.", "ar": "يصلك رابط على بريدك. تدخل من نفس الصفحة."}, "hintCode": {"es": "Con código se abre una ventana de Google para confirmar tu correo.", "en": "With a code, a Google window opens to confirm your email.", "ar": "مع الرمز تُفتح نافذة Google لتأكيد بريدك."}, "foot": {"es": "No usamos contraseñas. Mo registró tu correo.", "en": "We use no passwords. Mo registered your email.", "ar": "لا نستخدم كلمات مرور. سجّل مو بريدك."}, "linkUsed": {"es": "Este enlace ya se usó o caducó. Pide uno nuevo.", "en": "This link was already used or has expired. Ask for a new one.", "ar": "هذا الرابط استُخدم أو انتهت صلاحيته. اطلب رابطاً جديداً."}, "sameMail": {"es": "Escribe el mismo correo al que te llegó el enlace y pulsa el botón.", "en": "Type the same email the link was sent to and press the button.", "ar": "اكتب البريد نفسه الذي وصله الرابط واضغط الزر."}, "badMail": {"es": "Escribe un correo válido.", "en": "Type a valid email.", "ar": "اكتب بريداً صحيحاً."}, "mailOff": {"es": "El acceso por correo aún no está activado. Avisa a Mo.", "en": "Email sign-in is not enabled yet. Tell Mo.", "ar": "الدخول بالبريد غير مفعّل بعد. أخبر مو."}, "noCode": {"es": "Entraste, pero este correo no tiene un código registrado. Pídele a Mo que lo añada, o escribe tu código arriba.", "en": "You are in, but this email has no registered code. Ask Mo to add it, or type your code above.", "ar": "دخلت، لكن هذا البريد ليس له رمز مسجّل. اطلب من مو إضافته أو اكتب رمزك أعلاه."}, "noRec": {"es": "Código no reconocido.", "en": "Code not recognised.", "ar": "الرمز غير معروف."}, "used": {"es": "Ese código ya está vinculado a otra cuenta.", "en": "That code is already linked to another account.", "ar": "هذا الرمز مرتبط بحساب آخر."}, "fail": {"es": "No se pudo entrar. Inténtalo otra vez.", "en": "Sign-in failed. Try again.", "ar": "تعذّر الدخول. حاول مرة أخرى."}, "fmt": {"es": "Ese código no tiene el formato correcto. Debe ser así: MO-XXXX-XXXX.", "en": "That code has the wrong format. It must look like: MO-XXXX-XXXX.", "ar": "صيغة الرمز غير صحيحة. يجب أن يكون هكذا: MO-XXXX-XXXX."}, "opening": {"es": "Abriendo Google… Elige tu cuenta en la ventana nueva. Si no la ves, permite las ventanas emergentes (icono en la barra de direcciones) y pulsa otra vez.", "en": "Opening Google… Choose your account in the new window. If you do not see it, allow pop-ups (icon in the address bar) and press again.", "ar": "جارٍ فتح Google… اختر حسابك في النافذة الجديدة. إن لم تظهر، اسمح بالنوافذ المنبثقة واضغط مجدداً."}, "sent": {"es": "Listo. Te enviamos un enlace a {e}. Ábrelo en este mismo dispositivo. Revisa también spam.", "en": "Done. We sent a link to {e}. Open it on this same device. Check spam too.", "ar": "تم. أرسلنا رابطاً إلى {e}. افتحه على هذا الجهاز نفسه. تحقق من البريد المزعج."}, "blocked": {"es": "Tu navegador bloqueó la ventana de Google. Permite las ventanas emergentes para este sitio y pulsa otra vez.", "en": "Your browser blocked the Google window. Allow pop-ups for this site and press again.", "ar": "منع المتصفح نافذة Google. اسمح بالنوافذ المنبثقة لهذا الموقع واضغط مجدداً."}, "closed": {"es": "Cerraste la ventana de Google. Pulsa una sola vez e inténtalo otra vez.", "en": "The Google window was closed. Press once and try again.", "ar": "أُغلقت نافذة Google. اضغط مرة واحدة وحاول مجدداً."}};
const getLang = () => { try { const q = new URLSearchParams(location.search).get("lang"); if (q && ["es","en","ar"].includes(q)) { localStorage.setItem("swm_lang", q); return q; } return localStorage.getItem("swm_lang") || "es"; } catch { return "es"; } };
const CODE = /^[0-9]{4,8}$/;
const MAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export function LoginPage() {
  const nav = useNavigate();
  const [lang, setLang] = useState(getLang());
  const [langOpen, setLangOpen] = useState(false);
  const T = (k, e) => (DICT[k]?.[lang] || DICT[k]?.es || k).replace("{e}", e || "");
  const [code, setCode] = useState("");
  const [err, setErr] = useState(() => { try { const k = sessionStorage.getItem("swm_kicked"); sessionStorage.removeItem("swm_kicked"); return k === "expired" ? "Tu acceso ha caducado. Pide uno nuevo a Mo." : k ? "Tu acceso fue desactivado por Mo." : ""; } catch { return ""; } });
  const [busy, setBusy] = useState(false);
  const inApp = typeof navigator !== "undefined" && /WhatsApp|FBAN|FBAV|FB_IAB|Instagram|Line\/|MicroMessenger|; wv\)|GSA\//i.test(navigator.userAgent || "");
  const tBusy = useRef(false); const [tInfo, setTInfo] = useState("");
  const [tEmail, setTEmail] = useState(""); const [tPw, setTPw] = useState("");
  const [email, setEmail] = useState("");
  const [field, setField] = useState("");
  const [info, setInfo] = useState("");
  const [eMail, setEMail] = useState(""); const [ePw, setEPw] = useState(""); const [eMode, setEMode] = useState("in");
  const LK = "swm_fail";
  const lockLeft = () => { try { const o = JSON.parse(localStorage.getItem(LK) || "{}"); return o.until && o.until > Date.now() ? o.until - Date.now() : 0; } catch { return 0; } };
  const failAdd = () => { try { const o = JSON.parse(localStorage.getItem(LK) || "{}"); const n = (o.until && o.until < Date.now() ? 0 : o.n || 0) + 1; localStorage.setItem(LK, JSON.stringify(n >= 3 ? { n: 0, until: Date.now() + 300000 } : { n })); return n; } catch { return 1; } };
  const failReset = () => { try { localStorage.removeItem(LK); } catch { /* ignore */ } };
  const [linkMode, setLinkMode] = useState(false);
  useEffect(() => {
    try { if (isEmailLink()) { setLinkMode(true); const e = localStorage.getItem("swm_email_for_signin"); if (e) { setEmail(e); setField(e); finishLink(e); } else setInfo(T("sameMail")); } } catch { /* ignore */ }
    // eslint-disable-next-line
  }, []);
  const finishLink = async (em) => {
    setErr(""); setBusy(true);
    try { const u = (await finishEmailLink(em)).user; await after(u); }
    catch (x) { setErr(x?.code === "auth/invalid-action-code" ? T("linkUsed") : x?.code === "auth/invalid-email" ? "Ese correo no coincide con el del enlace." : msg(x)); }
    setBusy(false);
  };
  const sendLink = async (v) => {
    setErr(""); setInfo("");
    const em = (v || email).trim().toLowerCase();
    if (!MAIL.test(em)) { setErr(T("badMail")); return; }
    setBusy(true);
    try { await sendEmailLink(em); setInfo(T("sent", em)); }
    catch (x) { setErr(x?.code === "auth/operation-not-allowed" ? T("mailOff") : x?.code === "auth/unauthorized-continue-uri" ? "Esta dirección no está autorizada en Firebase todavía. Avisa a Mo." : msg(x)); }
    setBusy(false);
  };
  const after = async (u) => {
    if (isTeacher(u)) { await refreshProfile(); nav({ to: "/teacher" }); return; }
    const g = await googleStudentEntry(u).catch((x) => ({ ok: false, why: "error", email: (u.email || "").toLowerCase(), detail: String(x?.code || "") }));
    if (g.ok) { await refreshProfile(); nav({ to: "/sesion/$sub/$n", params: { sub: "B1.1", n: "4" } }); return; }
    try { await signOutNow(); } catch { /* ignore */ }
    const WHY = { "sin-correo": "Google no dio correo", "correo-sin-verificar": "correo sin verificar", "reglas-lectura": "no se pudo leer la lista (reglas)", "no-esta-en-la-lista": "ese Gmail no está en la lista", "inactivo": "acceso desactivado", "reglas-perfil": "no se pudo crear tu perfil (reglas)", "error": "error" };
    setErr("No permitido. Entra con el Gmail que le diste a Mo. / غير مسموح: بريدك غير مضاف. [Gmail usado: " + (g.email || "?") + " · motivo: " + (WHY[g.why] || g.why || "?") + (g.detail ? " · " + g.detail : "") + "]");
  };

  const msg = (x) => {
    const c = x?.code || "";
    if (c === "auth/popup-blocked") return T("blocked");
    if (c === "auth/popup-closed-by-user" || c === "auth/cancelled-popup-request") return T("closed");
    if (c === "auth/unauthorized-domain") return "Firebase no permite entrar desde esta dirección todavía. Avisa a Mo.";
    if (c === "auth/network-request-failed") return "Sin conexión. Inténtalo otra vez.";
    if (c === "nocode") return T("noRec");
    if (c === "used") return T("used");
    if (c === "permission-denied") return "Este código no es de esta cuenta de Google o no existe. Entra con el correo que le diste a Mo.";
    return T("fail");
  };
  const go = async (withCode) => {
    setErr(""); setBusy(true);
    const c = code.trim();
    if (!auth.currentUser && (!withCode || CODE.test(c))) { setErr(T("opening")); setTimeout(() => setBusy(false), 6000); }
    if (CODE.test(c)) sessionStorage.setItem("swm_code", c);
    try {
      if (withCode && !CODE.test(c)) { setErr(T("fmt")); setBusy(false); return; }
      const u = auth.currentUser || (await signInGoogle()).user;
      await after(u);
    } catch (x) { setErr(msg(x)); if (x?.code === "permission-denied" || x?.code === "nocode" || x?.code === "used") { try { await signOutNow(); } catch { /* ignore */ } } }
    setBusy(false);
  };
  const isMail = field.includes("@");
  return (
    <div dir={lang === "ar" ? "rtl" : "ltr"} lang={lang} className="flex min-h-screen items-center justify-center bg-[#fbf9f4] px-5 py-10">
      <div className="w-full max-w-md">
        <div className="relative mb-4 flex justify-center"><button type="button" aria-label="Idioma / Language / اللغة" aria-haspopup="menu" aria-expanded={langOpen} onClick={() => setLangOpen((v) => !v)} className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d9d4c8] bg-white text-[#0F2A44] hover:bg-[#f6f3ec]"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg></button>{langOpen && (<div role="menu" className="absolute top-12 z-20 min-w-[150px] rounded-2xl border border-[#e6e1d6] bg-white p-1.5 shadow-lg">{["es","en","ar"].map((l) => (<button key={l} role="menuitem" type="button" onClick={() => { localStorage.setItem("swm_lang", l); setLang(l); setLangOpen(false); }} className={"block w-full rounded-xl px-3 py-2 text-start text-sm text-[#0F2A44] hover:bg-[#f6f3ec] " + (lang === l ? "bg-[#FFF3CD]" : "")}>{l === "es" ? "Español" : l === "en" ? "English" : "العربية"}</button>))}</div>)}</div>
        <div className="mb-6 flex flex-col items-center text-center">
          <img src="/assets/logo-mo.png" alt="Spanish with Mo" className="h-20 w-20 rounded-full object-cover shadow-md" />
          <h1 className="mt-6 font-display text-4xl font-bold text-[#0F2A44]">{T("welcome")}</h1>
          <p className="mt-2 text-base text-[#64779a]">{T("sub")}</p>
        </div>
        {err && <p role="alert" data-testid="login-err" className="mb-4 rounded-xl border border-[#b3261e]/30 bg-white p-3 text-sm font-medium text-[#b3261e]">{err}</p>}
        <div className="mb-4 rounded-3xl border border-[#e6e1d6] bg-white p-6 shadow-sm" data-testid="student-google-card">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#0E3A6E]">Entrar con Email</p>
          <form noValidate className="space-y-3" data-testid="email-form" onSubmit={async (e) => { e.preventDefault(); setErr(""); setInfo(""); const em = eMail.trim().toLowerCase(); if (!MAIL.test(em)) { setErr("Escribe tu Gmail."); return; } if (ePw.length < 6) { setErr("Tu contraseña debe tener al menos 6 caracteres."); return; } const lk = lockLeft(); if (lk > 0) { setErr("Demasiados intentos. Espera " + Math.ceil(lk / 60000) + " min e inténtalo otra vez."); return; } if (tBusy.current) return; tBusy.current = true; setBusy(true); try { { const u = (await signInPassword(em, ePw)).user; if (!u.emailVerified) { try { await sendEmailVerification(u); } catch { /* ignore */ } try { await signOutNow(); } catch { /* ignore */ } setErr("Tu Gmail todavía no está verificado. Te enviamos otro correo con el enlace."); } else { failReset(); logLogin(em, true); await after(u); } } } catch (x) { const c = x?.code || ""; if (c === "auth/email-already-in-use") { setEMode("in"); setErr("Ese Gmail ya tiene contraseña. Escríbela y entra, o pulsa «Olvidé mi contraseña»."); } else if (c === "auth/invalid-credential" || c === "auth/wrong-password" || c === "auth/user-not-found") { const n = failAdd(); logLogin(em, false); setErr(n >= 3 ? "Demasiados intentos. Espera 5 min." : "Gmail o contraseña incorrectos."); } else if (c === "auth/too-many-requests") setErr("Demasiados intentos. Espera unos minutos."); else if (c === "auth/weak-password") setErr("Contraseña demasiado débil (mínimo 6 caracteres)."); else setErr(msg(x)); } tBusy.current = false; setBusy(false); }}>
            <input data-testid="email-input" name="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={eMail} onChange={(e) => setEMail(e.target.value)} placeholder="Tu Gmail" aria-label="Tu Gmail" className="w-full rounded-xl border-2 border-[#0E3A6E] bg-white px-4 py-3 text-base text-[#111111]" />
            <input data-testid="email-pw" name="password" type="password" autoComplete="current-password" value={ePw} onChange={(e) => setEPw(e.target.value)} placeholder="Tu contraseña" aria-label="Tu contraseña" className="w-full rounded-xl border-2 border-[#0E3A6E] bg-white px-4 py-3 text-base text-[#111111]" />
            <button data-testid="email-btn" type="submit" className="w-full touch-manipulation rounded-xl bg-[#0E3A6E] px-4 py-3.5 text-base font-semibold text-white hover:bg-[#1A5FA0]">{"Entrar"}</button>
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <button data-testid="email-change" type="button" onClick={async () => { setErr(""); setInfo(""); const em = eMail.trim().toLowerCase(); if (!MAIL.test(em)) { setErr("Escribe tu Gmail arriba y vuelve a pulsar."); return; } try { await resetPassword(em); } catch { /* same message either way */ } setInfo("Si ese Gmail tiene cuenta, te enviamos un enlace para cambiar la contraseña."); }} className="font-semibold text-[#0E3A6E] underline hover:text-[#1A5FA0]">Cambiar contraseña</button>
              <button data-testid="email-forgot" type="button" onClick={async () => { setErr(""); setInfo(""); const em = eMail.trim().toLowerCase(); if (!MAIL.test(em)) { setErr("Escribe tu Gmail arriba y vuelve a pulsar."); return; } try { await resetPassword(em); } catch { /* same message either way */ } setInfo("Si ese Gmail tiene cuenta, te enviamos un enlace para cambiar la contraseña."); }} className="font-semibold text-[#0E3A6E] underline hover:text-[#1A5FA0]">¿Olvidaste tu contraseña?</button>
            </div>
          </form>
          {info && <p role="status" data-testid="email-info" className="mt-3 rounded-xl bg-[#EAF1F8] p-3 text-sm text-[#0E3A6E]">{info}</p>}
          <div className="my-4 flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-[#64779a]"><span className="h-px flex-1 bg-[#e6e1d6]" />o<span className="h-px flex-1 bg-[#e6e1d6]" /></div>
          <button data-testid="student-google" type="button" onClick={async () => { setErr(""); if (inApp) { setErr("Google no funciona en el navegador de WhatsApp/Instagram. Copia el enlace y ábrelo en Chrome o Safari."); return; } if (tBusy.current) return; tBusy.current = true; try { const u = (await signInGoogle()).user; await after(u); } catch (x) { setErr(msg(x)); } tBusy.current = false; }} className="flex w-full touch-manipulation items-center justify-center gap-3 rounded-xl border-2 border-[#0E3A6E] bg-white px-4 py-2.5 text-sm font-semibold text-[#0E3A6E] hover:text-[#1A5FA0]"><GoogleIcon className="h-5 w-5" />Entrar con Google</button>
          <p className="mt-2 text-center text-xs text-[#64779a]">Solo entra el Gmail que le diste a Mo. Si cierras la ventana de Google, usa tu Gmail y contraseña arriba.</p>
        </div>
        {(typeof window !== "undefined" && /portal/.test(window.location.hash + window.location.search)) && (
        <div className="rounded-3xl border border-[#e6e1d6] bg-white p-6 shadow-sm sm:p-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#64779a]">Profesor</p>
          {inApp && (<div className="mb-3 rounded-xl border border-[#C9A227] bg-[#F6F0D8] p-3 text-sm text-[#0F2A44]" data-testid="inapp-banner"><p className="font-semibold">Estás en el navegador de WhatsApp/Instagram.</p><p className="mt-1">Google no funciona aquí. Abre este enlace en Chrome o Safari (menú ⋮ → «Abrir en el navegador»), o entra con correo y contraseña.</p><button type="button" data-testid="copy-link" onClick={() => { const u = window.location.href; try { navigator.clipboard.writeText(u).then(() => setTInfo("Enlace copiado. Pégalo en Chrome o Safari."), () => setTInfo(u)); } catch { setTInfo(u); } }} className="mt-2 rounded-lg bg-[#0F2A44] px-3 py-2 text-sm font-semibold text-white">Copiar enlace</button></div>)}
          {tInfo && <p className="mb-3 rounded-xl bg-[#F6F0D8] p-3 text-sm text-[#0F2A44] break-all" data-testid="teacher-info" role="status">{tInfo}</p>}
          <form className="space-y-3" data-testid="teacher-form" noValidate onSubmit={async (e) => { e.preventDefault(); setErr(""); setTInfo(""); if (tBusy.current) return; const em = tEmail.trim(); if (!em.includes("@")) { setErr("Escribe tu correo."); return; } if (!tPw) { setErr("Escribe tu contraseña."); return; } tBusy.current = true; try { const u = (await signInPassword(em, tPw)).user; if (!u.emailVerified) { try { await signOutNow(); } catch { /* ignore */ } setErr("Tu correo todavía no está verificado. Pulsa «Olvidé mi contraseña» y crea tu contraseña con el enlace que recibirás."); } else await after(u); } catch (x) { setErr(x?.code === "auth/invalid-credential" || x?.code === "auth/wrong-password" || x?.code === "auth/user-not-found" ? "Correo o contraseña incorrectos." : msg(x)); } tBusy.current = false; }}>
            <input data-testid="teacher-email" name="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={tEmail} onChange={(e) => setTEmail(e.target.value)} placeholder="Correo" aria-label="Correo" className="w-full rounded-xl border border-[#d9d4c8] bg-white px-4 py-3.5 text-base text-[#0F2A44]" />
            <input data-testid="teacher-pw" name="password" type="password" autoComplete="current-password" value={tPw} onChange={(e) => setTPw(e.target.value)} placeholder="Contraseña" aria-label="Contraseña" className="w-full rounded-xl border border-[#d9d4c8] bg-white px-4 py-3.5 text-base text-[#0F2A44]" />
            <button data-testid="teacher-btn" type="submit" className="w-full touch-manipulation rounded-xl bg-[#0F2A44] px-4 py-3.5 text-base font-semibold text-white">Entrar</button>
            <button data-testid="teacher-reset" type="button" onClick={async () => { setErr(""); setTInfo(""); const em = tEmail.trim(); if (!em.includes("@")) { setErr("Escribe tu correo arriba y vuelve a pulsar."); return; } try { await resetPassword(em); setTInfo("Listo. Si el correo existe, Firebase te envía un enlace para crear tu contraseña (revisa también spam)."); } catch (x) { setErr(msg(x)); } }} className="w-full touch-manipulation py-2 text-sm text-[#0F2A44] underline">Olvidé mi contraseña / crear contraseña</button>
            <p className="text-center text-xs text-[#64779a]">Solo para profesores autorizados</p>
          </form>
          <div className="my-6 hidden gap-4 text-xs uppercase tracking-[0.2em] text-[#64779a]"><span className="h-px flex-1 bg-[#e6e1d6]" />{T("or")}<span className="h-px flex-1 bg-[#e6e1d6]" /></div>

          {info && <p role="status" className="mt-4 text-sm text-[#0F2A44]">{info}</p>}
          <p className="mt-5 hidden text-xs text-[#64779a]">{T("foot")}</p>
        </div>
        )}
        <div className="mt-5 rounded-3xl border border-[#e6e1d6] bg-white p-6 shadow-sm sm:p-8">
          <p className="mt-4 text-sm text-[#64779a]" data-testid="login-reservar">{lang === "en" ? "Not a student yet?" : lang === "ar" ? "لست طالبا بعد؟" : "¿Aún no eres alumno?"} <Link to="/placement" search={{ g: "", plan: "" }} className="font-semibold underline">Reservar</Link></p>
        </div>
      </div>
    </div>
  );
}
