// Replaces Base44 server functions: grading and saving now happen in the browser, stored in Firestore.
import { base44 } from "@/api/base44Client";
import { getAuthState } from "@/lib/AuthContext";
import { gradeAnswer, ANSWER_KEYS } from "@/lib/answerKeys";
import { SECTIONS } from "@/content/session03";

const findBlock = (id) => SECTIONS.flatMap((s) => s.blocks || []).find((b) => b.id === id);

function correctText(block, activityId) {
  const key = ANSWER_KEYS[activityId];
  if (!key) return "";
  if (key.answers) return Object.entries(key.answers).map(([k, v]) => `${k}: ${v}`).join(" · ");
  if (key.categories) return "";
  return block?.options?.[key.correct] ?? "";
}

export const saveWork = async ({ data }) => {
  const u = getAuthState().user;
  const graded = gradeAnswer(data.activityId, { choice: data.choice, values: data.values });
  const payload = {
    session_slug: data.sessionSlug, section_key: data.sectionKey, activity_id: data.activityId, kind: data.kind,
    prompt: (data.prompt || "").slice(0, 600),
    response: (data.response || (data.values ? JSON.stringify(data.values) : "")).slice(0, 8000),
    audio_uri: data.audioUri || "", student_email: u.email, student_name: u.full_name || u.email, reviewed: false,
  };
  if (graded) { payload.score = graded.correct ? 1 : 0; payload.max_score = 1; }
  const rows = await base44.entities.Submission.filter({ session_slug: data.sessionSlug });
  const mine = rows.find((r) => r.created_by_id === u.id && r.activity_id === data.activityId);
  if (mine) await base44.entities.Submission.update(mine.id, payload); else await base44.entities.Submission.create(payload);

  if (data.kind === "speech") {
    await base44.entities.Mistake.create({
      session_slug: data.sessionSlug, section_key: data.sectionKey, activity_id: data.activityId, kind: "speech",
      prompt: (data.prompt || "").slice(0, 600), response: payload.response.slice(0, 600), correct_text: "",
      explanation: "Frase hablada. Mo la revisa y te dice la versión correcta.",
      student_email: u.email, student_name: u.full_name || u.email, date: new Date().toISOString(),
    });
  }
  // First wrong answer on an exercise becomes an entry in the student's Feedback list.
  if (graded && !graded.correct) {
    const seen = await base44.entities.Mistake.filter({ session_slug: data.sessionSlug });
    if (!seen.some((m) => m.created_by_id === u.id && m.activity_id === data.activityId)) {
      const block = findBlock(data.activityId);
      await base44.entities.Mistake.create({
        session_slug: data.sessionSlug, section_key: data.sectionKey, activity_id: data.activityId,
        prompt: (data.prompt || "").slice(0, 600), response: payload.response.slice(0, 600),
        correct_text: correctText(block, data.activityId).slice(0, 300), explanation: (graded.explanation || "").slice(0, 600),
        student_email: u.email, student_name: u.full_name || u.email, date: new Date().toISOString(),
      });
    }
  }
  return { id: mine?.id, correct: graded ? graded.correct : null, correctIndex: graded?.correctIndex, explanation: graded?.explanation ?? null, details: graded?.details ?? null, ungraded: !graded };
};

export const notifyStudents = async ({ data }) => {
  const students = await base44.entities.AccessList.list();
  await Promise.all(students.map((s) => base44.entities.Notification.create({ user_email: s.email, title: data.title, body: data.body || "", link: data.link || "", kind: data.kind || "session" })));
  return { sent: students.length };
};
