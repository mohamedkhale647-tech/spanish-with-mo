import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, sendSignInLinkToEmail, isSignInWithEmailLink, signInWithEmailLink } from "firebase/auth";
import { getFirestore, doc, getDoc, getDocs, setDoc, updateDoc, query, where, collection, serverTimestamp } from "firebase/firestore";
const app = initializeApp({
  apiKey: "PASTE_FROM_FIREBASE_CONSOLE",
  authDomain: "spanish-with-mo.firebaseapp.com",
  projectId: "spanish-with-mo",
  storageBucket: "spanish-with-mo.firebasestorage.app",
  messagingSenderId: "PASTE_FROM_FIREBASE_CONSOLE",
  appId: "PASTE_FROM_FIREBASE_CONSOLE",
});
export const auth = getAuth(app);
export const db = getFirestore(app);
export const TEACHER = "spanishwithmo.egy@gmail.com";
export const isTeacher = (u) => !!u && u.emailVerified && (u.email || "").toLowerCase() === TEACHER;
let busy = null;
export const signInGoogle = () => {
  if (busy) return busy;
  const pr = new GoogleAuthProvider();
  pr.setCustomParameters({ prompt: "select_account" });
  busy = signInWithPopup(auth, pr).finally(() => { busy = null; });
  return busy;
};
export async function findCodeByEmail(u) {
  const em = (u.email || "").toLowerCase();
  if (!em) return "";
  const s = await getDocs(query(collection(db, "codes"), where("email", "==", em)));
  let best = "";
  s.forEach((d) => { const c = d.data(); if ((!best || c.uid === u.uid) && (!c.uid || c.uid === u.uid)) best = d.id; });
  return best;
}
export const signOutNow = () => signOut(auth);
export async function claimCode(code, u) {
  const ref = doc(db, "codes", code);
  const s = await getDoc(ref);
  if (!s.exists()) throw { code: "nocode" };
  const d = s.data();
  if (d.uid && d.uid !== u.uid) throw { code: "used" };
  if (!d.uid) await updateDoc(ref, { uid: u.uid });
  const sr = doc(db, "students", u.uid);
  const p = await getDoc(sr);
  if (!p.exists()) await setDoc(sr, { code, level: d.level, group: d.group, name: d.name, email: u.email || "", progress: { speak: 0, listen: 0, write: 0, grammar: 0 }, updatedAt: serverTimestamp() });
  return (await getDoc(sr)).data();
}
export async function getProfile(uid) { const s = await getDoc(doc(db, "students", uid)); return s.exists() ? s.data() : null; }
export { onAuthStateChanged };

export const sendEmailLink = (email) => sendSignInLinkToEmail(auth, email, { url: "https://spanishwithmo.surge.sh/app/?emaillink=1#/login", handleCodeInApp: true }).then(() => localStorage.setItem("swm_email_for_signin", email));
export const isEmailLink = () => isSignInWithEmailLink(auth, window.location.href);
export const finishEmailLink = (email) => signInWithEmailLink(auth, email, window.location.href).then((r) => { localStorage.removeItem("swm_email_for_signin"); return r; });
