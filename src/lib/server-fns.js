// Replaces Base44 server functions: grading and saving now happen in the browser, stored in Firestore.
import { base44 } from "@/api/base44Client";
import { getAuthState } from "@/lib/AuthContext";
import { gradeRemote } from "@/lib/remoteGrader";
import { SECTIONS } from "@/content/session03";

const findBlock = (id) => SECTIONS.flatMap((s) => s.blocks || []).find((b) => b.id === id);

function correctText(block, activityId, graded) {
  return graded?.correctText || (graded?.correctIndex != null ? block?.options?.[graded.correctIndex] ?? "" : "");
}

export const saveWork = async ({ data }) => {
  const u = getAuthState().user;
  let idToken = ""; try { idToken = (await (await import("@/lib/firebase")).auth?.currentUser?.getIdToken?.()) || ""; } catch {}
  const graded = await gradeRemote({ idToken, activityId: data.activityId, choice: data.choice, values: data.values });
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
      student_email: u.email, student_name: u.full_name || u.email, date: new Date().toISOString(), skill: skillOf({ kind: "speech", section_key: data.sectionKey }),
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
        correct_text: correctText(block, data.activityId, graded).slice(0, 300), explanation: (graded.explanation || "").slice(0, 600), skill: skillOf({ kind: data.kind, section_key: data.sectionKey, max_score: 1 }),
        student_email: u.email, student_name: u.full_name || u.email, date: new Date().toISOString(),
      });
    }
  }
  return { id: mine?.id, correct: graded ? graded.correct : null, correctIndex: graded?.correctIndex, explanation: graded?.explanation ?? null, details: graded?.details ?? null, ungraded: !graded };
};

import { skillOf } from "@/lib/skills";
import { listGoogleStudents } from "@/lib/swm";
export const notifyStudents = async ({ data }) => {
  // Recipients = the Google allowlist (allowed_students, active) of the level/group; the legacy access list is added if it still has people.
  let g = []; try { g = await listGoogleStudents(); } catch { g = []; }
  const lv = String(data.level || "").toLowerCase(); const gr = String(data.group || "").toUpperCase();
  const mine = g.filter((x) => x.active !== false && (!lv || String(x.level || "").toLowerCase() === lv || String(x.groupLabel || "").toLowerCase().startsWith(lv + " ")) && (!gr || String(x.group || "").toUpperCase().endsWith(gr)));
  const emails = new Set(mine.map((x) => x.id));
  let legacy = []; try { legacy = await base44.entities.AccessList.list(); } catch { legacy = []; }
  legacy = legacy.filter((x) => x.email && (!data.level || x.level === data.level) && (!gr || String(x.group || "").toUpperCase().endsWith(gr)));
  legacy.forEach((x) => emails.add(String(x.email).toLowerCase()));
  const list = [...emails];
  await Promise.all(list.map((e) => base44.entities.Notification.create({ user_email: e, title: data.title, body: data.byGroup ? "Entra a Zoom desde tu panel: la clase ya empezó." : data.body || "", link: data.link || "", kind: data.kind || "session", is_read: false })));
  return { sent: list.length };
};
