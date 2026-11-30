// Answer keys removed from the repository (kept private by the owner). Add them locally to enable grading.
export const ANSWER_KEYS = {};

const normalize = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[.,;!¡?¿]/g, "")
    .replace(/\s+/g, " ");

export function gradeAnswer(activityId, payload) {
  const key = ANSWER_KEYS[activityId];
  if (!key) return null;

  if (key.categories) {
    const values = payload?.values ?? {};
    const details = Object.entries(key.categories).map(([itemId, expected]) => ({
      itemId,
      expected,
      got: Number(values[itemId]),
      ok: Number(values[itemId]) === expected,
    }));
    return {
      correct: details.every((d) => d.ok),
      explanation: key.explanation,
      details,
    };
  }

  if (key.answers) {
    const values = payload?.values ?? {};
    const details = Object.entries(key.answers).map(([blankId, expected]) => ({
      blankId,
      expected,
      ok: normalize(values[blankId]) === normalize(expected),
    }));
    return {
      correct: details.every((d) => d.ok),
      explanation: key.explanation,
      details,
    };
  }

  const got = Number(payload?.choice);
  return {
    correct: got === key.correct,
    correctIndex: key.correct,
    explanation: key.explanation,
  };
}
