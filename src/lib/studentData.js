import { useEffect, useState, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { LESSON, SECTIONS } from "@/content/session03";
import { computeSkills } from "@/lib/skills";

const rows = (r) => (Array.isArray(r) ? r : r?.items ?? []);

// A "task" is a piece of work the lesson asks the student to hand in: every voice recording,
// plus the open writing prompts of the speaking and after-class sections.
export const TASKS = SECTIONS.flatMap((s) =>
  (s.blocks || [])
    .filter((b) => b.id && (b.type === "audio" || (b.type === "open" && ["comunica", "despues-de-la-clase"].includes(s.key))))
    .map((b) => ({ id: b.id, kind: b.type === "audio" ? "audio" : "text", prompt: b.prompt || b.label || b.id, section: s.key, sectionLabel: s.label }))
);

export function useStudentData() {
  const { user, profile } = useAuth();
  const [d, setD] = useState({ loading: true, progress: null, notifications: [], submissions: [], config: null, zooms: {}, live: [], error: false });
  const load = useCallback(async () => {
    if (!user) return;
    try {
      const [p, n, s, c, lq, zl] = await Promise.all([
        base44.entities.Progress.filter({ session_slug: LESSON.slug }),
        base44.entities.Notification.filter({ user_email: user.email }),
        base44.entities.Submission.filter({ session_slug: LESSON.slug }),
        base44.entities.LessonConfig.filter({ session_slug: LESSON.slug }),
        base44.entities.LiveQuestion.list().catch(() => []),
        base44.entities.LessonConfig.list().catch(() => []),
      ]);
      const mineSub = rows(s).filter((r) => r.created_by_id === user.id);
      setD({
        loading: false, error: false,
        progress: rows(p).find((r) => r.created_by_id === user.id) ?? null,
        notifications: rows(n).sort((a, b) => String(b.created_date).localeCompare(String(a.created_date))),
        submissions: mineSub.sort((a, b) => String(b.updated_date).localeCompare(String(a.updated_date))),
        config: rows(c)[0] ?? null,
        zooms: Object.fromEntries(rows(zl).filter((z) => String(z.session_slug).startsWith("zoom-")).map((z) => [String(z.session_slug).slice(5), z])),
        live: rows(lq).filter((q) => q.open !== false && !["sgdbnf", "dbbf"].includes(String(q.prompt || "").trim()) && String(q.prompt || "").trim().length > 3 && (!q.created_date || Date.now() - new Date(q.created_date).getTime() < 3 * 3600 * 1000)).sort((a, b) => String(b.created_date).localeCompare(String(a.created_date))),
      });
    } catch { setD((x) => ({ ...x, loading: false, error: true })); }
  }, [user]);
  useEffect(() => { load(); }, [load]);
  const done = new Set(d.submissions.filter((s) => s.response || s.audio_uri).map((s) => s.activity_id));
  const tasks = TASKS.map((t) => {
    const sub = d.submissions.find((s) => s.activity_id === t.id && (s.response || s.audio_uri));
    return { ...t, status: sub ? (sub.reviewed ? "reviewed" : "sent") : "pending", sub };
  });
  const skills = computeSkills(d.submissions);
  const completed = d.progress?.completed_sections ?? [];
  return {
    ...d, skills, reload: load, tasks, pendingTasks: tasks.filter((t) => t.status === "pending"),
    completed, total: SECTIONS.length, percent: Math.round((completed.length / SECTIONS.length) * 100),
    next: SECTIONS.find((s) => !completed.includes(s.key)) ?? SECTIONS[0],
    unread: d.notifications.filter((n) => !n.is_read).length, doneIds: done,
  };
}
