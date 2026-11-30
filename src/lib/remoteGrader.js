// Remote grading client. Sends ONE answer; the server returns correct/explanation only for that answer.
// GRADER_URL is empty until the owner approves and the grading service exists. While empty, answers are saved ungraded (no keys in the app).
export const GRADER_URL = (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.VITE_GRADER_URL) || "";
export async function gradeRemote({ idToken, activityId, choice, values }) {
  if (!GRADER_URL) return null;
  try {
    const r = await fetch(GRADER_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ idToken, activityId, choice, values }) });
    const j = await r.json();
    if (!j || j.error) return null;
    return { correct: !!j.correct, correctIndex: j.correctIndex, explanation: j.explanation || "", details: j.details || null, correctText: j.correctText || "" };
  } catch { return null; }
}
