import { createContext, useContext, useEffect, useState } from "react";
import { auth, getProfile, isTeacher, onAuthStateChanged, signOutNow } from "@/lib/firebase";

let current = { user: null, profile: null, ready: false };
const listeners = new Set();
let readyResolve;
const readyPromise = new Promise((r) => (readyResolve = r));
const emit = () => listeners.forEach((l) => l(current));

if (import.meta.env.VITE_PREVIEW) {
  const role = (new URLSearchParams(location.search).get("as")) || "student";
  current = { user: { id: "preview-" + role, email: role === "teacher" ? "preview-teacher@example.test" : "preview-student@example.test", full_name: role === "teacher" ? "Profesor (vista previa)" : "Alumno (vista previa)", role: role === "teacher" ? "admin" : "user" }, profile: { name: "Alumno (vista previa)", level: "B1.1", status: "active" }, ready: true };
  readyResolve();
} else
onAuthStateChanged(auth, async (fu) => {
  if (!fu) {
    current = { user: null, profile: null, ready: true };
  } else {
    const admin = isTeacher(fu);
    let profile = null;
    try { profile = await getProfile(fu.uid); } catch { profile = null; }
    current = {
      user: { id: fu.uid, email: fu.email, full_name: profile?.name || fu.displayName || fu.email, role: admin ? "admin" : "user" },
      profile,
      ready: true,
    };
  }
  readyResolve();
  emit();
});

export const waitForAuth = async () => { await readyPromise; return current; };
export const getAuthState = () => current;
export const refreshProfile = async () => {
  if (current.user) { current = { ...current, profile: await getProfile(current.user.id) }; emit(); }
};

const Ctx = createContext(current);
export function AuthProvider({ children }) {
  const [state, setState] = useState(current);
  useEffect(() => { listeners.add(setState); setState(current); return () => listeners.delete(setState); }, []);
  return <Ctx.Provider value={state}>{children}</Ctx.Provider>;
}
export function useAuth() {
  const s = useContext(Ctx);
  return { user: s.user, profile: s.profile, isLoadingAuth: !s.ready, logout: async () => { await signOutNow(); window.location.href = "/app/"; } };
}
