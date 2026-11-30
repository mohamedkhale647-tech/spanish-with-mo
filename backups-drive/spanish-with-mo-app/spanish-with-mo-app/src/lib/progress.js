import { base44 } from "@/api/base44Client";

export async function saveProgress({ user, sessionSlug, sectionKey, totalMinutes }) {
  if (!user) return null;

  const result = await base44.entities.Progress.filter({ session_slug: sessionSlug });
  const rows = Array.isArray(result) ? result : result.items ?? [];
  const mine = rows.find((row) => row.created_by_id === user.id);

  if (!mine) {
    return base44.entities.Progress.create({
      student_email: user.email,
      student_name: user.full_name || user.email,
      session_slug: sessionSlug,
      completed_sections: [sectionKey],
      current_section: sectionKey,
      minutes_spent: totalMinutes ?? 0,
    });
  }

  const completed = new Set(mine.completed_sections ?? []);
  completed.add(sectionKey);

  return base44.entities.Progress.update(mine.id, {
    completed_sections: Array.from(completed),
    current_section: sectionKey,
    minutes_spent: mine.minutes_spent ?? totalMinutes ?? 0,
  });
}
