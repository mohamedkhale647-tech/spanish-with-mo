import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
// Plans are not stored per student any more.
export async function getMyPlan(profile) {
  if (import.meta.env.VITE_PREVIEW) {
    try { const l = JSON.parse(localStorage.getItem("swm_demo_plan")); if (l) return l; } catch { /* ignore */ }
    return { planPrice: "EJEMPLO (demo)", planStatus: "Pendiente (demo)", expiryDate: new Date(Date.now() + 40 * 864e5), demo: true };
  }
  return null;
}
