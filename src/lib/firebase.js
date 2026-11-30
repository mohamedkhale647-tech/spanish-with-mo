import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, sendSignInLinkToEmail, signInAnonymously, isSignInWithEmailLink, signInWithEmailLink, signInWithEmailAndPassword, sendPasswordResetEmail, createUserWithEmailAndPassword, sendEmailVerification } from "firebase/auth";
import { getFirestore, doc, getDoc, getDocs, setDoc, updateDoc, query, where, collection, serverTimestamp } from "firebase/firestore";
const app = initializeApp({
  apiKey: "AIzaSyBkmGEDq2y5RAfosAa2s8s-CXZB5AcCJ_8",
  authDomain: "spanish-with-mo.firebaseapp.com",
  projectId: "spanish-with-mo",
  storageBucket: "spanish-with-mo.firebasestorage.app",
  messagingSenderId: "85190649792",
  appId: "1:85190649792:web:e94c558f052ca5ef8bca25",
});
export const auth = getAuth(app);
export const db = getFirestore(app);
export const TEACHERS = ["spanishwithmo.egy@gmail.com", "mohamedkhale647@gmail.com", "mohammed.kh01093@gmail.com"];
export const TEACHER = TEACHERS[0];
export const isTeacher = (u) => !!u && u.emailVerified && TEACHERS.includes((u.email || "").toLowerCase());
let busy = null;
export const signInGoogle = (hint) => {
  if (busy) return busy;
  const pr = new GoogleAuthProvider();
  pr.setCustomParameters(hint ? { prompt: "select_account", login_hint: hint } : { prompt: "select_account" });
  busy = signInWithPopup(auth, pr).finally(() => { busy = null; });
  return busy;
};
export const signOutNow = () => signOut(auth);
export async function getProfile(uid) { const s = await getDoc(doc(db, "students", uid)); return s.exists() ? s.data() : null; }
export { onAuthStateChanged };

export const sendEmailLink = (email) => sendSignInLinkToEmail(auth, email, { url: window.location.origin + "/app/?emaillink=1#/login", handleCodeInApp: true }).then(() => localStorage.setItem("swm_email_for_signin", email));
export const isEmailLink = () => isSignInWithEmailLink(auth, window.location.href);
export const finishEmailLink = (email) => signInWithEmailLink(auth, email, window.location.href).then((r) => { localStorage.removeItem("swm_email_for_signin"); return r; });

// Student access = the owner's allowlist only (allowed_students/{gmail}, active == true). Checked on every load.
export async function accessStatus(profile) {
  if (!profile) return "ok";
  try {
    const em = String(profile.email || "").toLowerCase();
    if (!em) return "disabled";
    const a = await getDoc(doc(db, "allowed_students", em));
    return a.exists() && a.data().active === true ? "ok" : "disabled";
  } catch (e) { return e && e.code === "permission-denied" ? "disabled" : "ok"; }
}

// Teacher login with email + password (Firebase Email/Password provider). isTeacher still requires emailVerified.
export const signInPassword = (email, pw) => signInWithEmailAndPassword(auth, email.trim().toLowerCase(), pw);
export const resetPassword = (email) => sendPasswordResetEmail(auth, email.trim().toLowerCase());

// ---- Student Google sign-in from the owner's allowlist (rules v14.4). Fails safe: without the rules (or not on the list) it returns {ok:false}. ----
const cairoDay = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
export async function googleStudentEntry(u) {
  const em = (u.email || "").toLowerCase().trim();
  const no = (why, x) => ({ ok: false, why, email: em, detail: x && x.code ? String(x.code) : "" });
  if (!em) return no("sin-correo");
  if (!u.emailVerified) return no("correo-sin-verificar");
  let al;
  try { al = await getDoc(doc(db, "allowed_students", em)); } catch (x) { return no("reglas-lectura", x); }
  if (!al.exists()) return no("no-esta-en-la-lista");
  if (al.data().active !== true) return no("inactivo");
  const a = al.data();
  try {
    const sr = doc(db, "students", u.uid);
    let p = await getDoc(sr);
    if (!p.exists()) {
      await setDoc(sr, { level: a.level, group: a.group, name: String(a.name || u.displayName || "").slice(0, 60), email: em, progress: { speak: 0, listen: 0, write: 0, grammar: 0 }, updatedAt: serverTimestamp(), allowed: true });
      p = await getDoc(sr);
    }
    const name = String(p.data().name || a.name || u.displayName || "").slice(0, 60);
    try { // attendance: once per day, own record only
      const day = cairoDay(), ar = doc(db, "attendance", day + "_" + u.uid);
      await setDoc(ar, { uid: u.uid, email: em, name, date: day, session: "B1.1-S04", at: serverTimestamp() });
    } catch { /* attendance is best effort */ }
    return { ok: true, name };
  } catch (x) { return no("reglas-perfil", x); }
}

export const signUpPassword = async (email, pw) => { const cr = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), pw); try { await sendEmailVerification(cr.user); } catch { /* ignore */ } return cr; };
export { sendEmailVerification };

// login_logs: email, time, ok, device. Never the password. Best effort: if the rules do not allow it yet, nothing happens.
export const logLogin = (email, ok) => { try { const ua = (typeof navigator !== "undefined" ? navigator.userAgent : "") || ""; const dev = (/iPhone|iPad/.test(ua) ? "iPhone/iPad" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac/.test(ua) ? "Mac" : "otro") + " · " + (/Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : /Firefox\//.test(ua) ? "Firefox" : "navegador"); setDoc(doc(collection(db, "login_logs")), { email: String(email || "").toLowerCase().slice(0, 120), ok: !!ok, device: dev, at: serverTimestamp() }).catch(() => {}); } catch { /* ignore */ } };
