// swm-student-repair-20261230 · PREVIEW ONLY.
// Sustituye los imports de Firebase SOLO dentro de public/ (preview
// aislado tras Cloudflare Access, datos sintéticos). La raíz canónica
// sigue importando Firebase real; producción no usa este archivo.
// No es un bypass: el preview no tiene D1/Firebase/datos reales y su
// API sintética vive en preview/worker.js.
const user = {
  uid: "preview-student",
  email: "alumno@preview.invalid",
  displayName: "Alumno de prueba",
  emailVerified: true,
  providerData: [{ providerId: "password" }],
  getIdToken: async () => "preview-synthetic-token",
};
export const initializeApp = () => ({});
export const getApps = () => [{}];
export const getApp = () => ({});
export const getAuth = () => ({ currentUser: user });
export const browserLocalPersistence = {};
export const setPersistence = async () => {};
export const onAuthStateChanged = (auth, cb) => { queueMicrotask(() => cb(user)); return () => {}; };
export const signOut = async () => {};
export const updateProfile = async () => {};
export const sendPasswordResetEmail = async () => {};
export const getFirestore = () => ({});
export const collection = (db, name) => ({ name });
export const doc = (db, name, id) => ({ name, id });
export const query = (col, ...rest) => ({ name: col && col.name, rest });
export const where = (field, op, value) => ({ field, op, value });
export const orderBy = () => ({});
export const limit = () => ({});
export const serverTimestamp = () => new Date().toISOString();
export const addDoc = async () => ({ id: "preview-doc" });
export const updateDoc = async () => {};
export const setDoc = async () => {};
export const deleteDoc = async () => {};
export const getDoc = async () => ({ exists: () => false, data: () => ({}) });
// Colecciones sintéticas mínimas para que el panel de prueba muestre el
// estado real de un alumno B1.1 activo (sesión 1 abierta, sin clase
// inventada con fecha): group_content abre solo la sesión 1.
const ROWS = {
  group_content: [{ id: "preview-gc-1", group: "B1.1 mañana", grupo: "B1.1 mañana", session: 1, visible: true }],
  ent_ClassSlot: [],
  ent_Submission: [],
  ent_Attendance: [],
  absences: [],
  ent_Signal: [],
  students: [{ id: "preview-student", name: "Alumno de prueba", email: "alumno@preview.invalid", level: "B1.1", group: "B1.1 mañana", status: "active" }],
};
export const getDocs = async (q) => {
  const name = (q && q.name) || "";
  const rows = ROWS[name] || [];
  return { docs: rows.map((r) => ({ id: r.id, data: () => r })) };
};
export const onSnapshot = (q, cb) => { queueMicrotask(() => cb({ docs: [] })); return () => {}; };

// fix-all-20261230: exports que authPage() usa al inicializar; sin ellos
// /login/ del preview caía en «No se pudo cargar el acceso».
export class GoogleAuthProvider { setCustomParameters() {} }
export class RecaptchaVerifier { constructor() {} render() { return Promise.resolve(0); } clear() {} }
export const TotpMultiFactorGenerator = { FACTOR_ID: "totp" };
export const multiFactor = () => ({ enrolledFactors: [] });
export const getRedirectResult = async () => null;
export const isSignInWithEmailLink = () => false;
export const signInWithPopup = async () => ({ user });
export const signInWithRedirect = async () => {};
export const signInWithEmailAndPassword = async () => ({ user });
export const signInWithEmailLink = async () => ({ user });
export const signInWithPhoneNumber = async () => ({ confirm: async () => ({ user }) });
export const sendSignInLinkToEmail = async () => {};
export const confirmPasswordReset = async () => {};
export const updatePassword = async () => {};
