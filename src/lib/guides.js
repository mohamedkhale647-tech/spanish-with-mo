import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { DEMO } from "@/lib/swm";
// Teacher Guide texts. Firestore session_guides/{id}: read = teachers, write = owner only (rules v14.2). Students never call this.
const k = (id) => "swm_demo_guide_" + id;
export async function getGuide(id) {
  if (DEMO) { try { return JSON.parse(localStorage.getItem(k(id))) || {}; } catch { return {}; } }
  try { const s = await getDoc(doc(db, "session_guides", id)); return s.exists() ? s.data().fields || {} : {}; } catch { return null; }
}
export async function saveGuide(id, fields) {
  if (DEMO) { localStorage.setItem(k(id), JSON.stringify(fields)); return; }
  await setDoc(doc(db, "session_guides", id), { fields });
}
