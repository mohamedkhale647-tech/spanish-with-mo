// V7.1 engine (preview). No content invention: it only works with what the bank holds. Missing slots are reported as "na".
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { BANK, SKILLS } from "@/content/bankV71";
import { DEMO } from "@/lib/swm";

const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const DAY30 = 30 * 864e5;

// attempts: [{model, at}] from placement_attempts/{uid}. Models used in the last 30 days are skipped; if all are used, restart at "A".
export async function getAttempts(uid) {
  if (DEMO) { try { return JSON.parse(localStorage.getItem("swm_demo_attempts") || "[]"); } catch { return []; } }
  try { const s = await getDoc(doc(db, "placement_attempts", uid)); return s.exists() ? s.data().attempts || [] : []; } catch { return []; }
}
export async function pickModel(uid) {
  const used = (await getAttempts(uid)).filter((a) => Date.now() - a.at < DAY30).map((a) => a.model);
  const available = ["A", "B", "C"].filter((m) => BANK.some((q) => q.model === m) && !used.includes(m));
  if (!available.length) return "A";
  return available[Math.floor(Math.random() * available.length)];
}
export const pickByDifficulty = (pool, d, n) => shuffle(pool.filter((q) => q.difficulty_provisional === d)).slice(0, n);
// Stratified request: 5 skills x (2 easy + 4 medium + 2 hard). Returns the questions that exist and a report of the empty slots.
export function pickQuestions(model, bank = BANK) {
  const test = []; const missing = [];
  for (const skill of SKILLS) {
    const pool = bank.filter((q) => q.model === model && q.skill === skill);
    for (const [d, n] of [[1, 2], [2, 4], [3, 2]]) {
      const got = pickByDifficulty(pool, d, n); test.push(...got);
      if (got.length < n) missing.push({ skill, difficulty: d, na: n - got.length });
    }
  }
  return { questions: test, missing, requested: 40 };
}
// Spec function, unchanged in behaviour: raw level change; stop at 3 wrong in a row.
export function nextQuestion(currentLevel, lastAnswer, wrongStreak) {
  if (lastAnswer === "correct") return { level: currentLevel + 1, wrongStreak: 0 };
  if (lastAnswer === "wrong" || lastAnswer === "No sé") {
    const s = wrongStreak + 1;
    if (s >= 3) return { level: currentLevel, stop: true, wrongStreak: s };
    return { level: currentLevel - 1, wrongStreak: s };
  }
  return { level: currentLevel, wrongStreak };
}
// Choose the unanswered question whose difficulty is closest to the target (1..3).
export const chooseNext = (remaining, level) => { const t = Math.min(3, Math.max(1, level)); return [...remaining].sort((a, b) => Math.abs(a.difficulty_provisional - t) - Math.abs(b.difficulty_provisional - t))[0]; };
export function calculateScore(answers) {
  const score = answers.reduce((s, a) => s + (a.correct ? a.difficulty_provisional : 0), 0);
  const max = answers.reduce((s, a) => s + a.difficulty_provisional, 0);
  return { score, max, method: "Weighted provisional", irt_theta: null, note: "IRT calibration pending - pilot of 50 students needed" };
}
export const detectGaps = (answers) => answers.filter((a) => !a.correct).map((a) => ({ gap: a.gap_if_wrong, level: a.level, skill: a.skill }));
// skills: % correct per skill from scored answers; null = no scored question (na)
export function skillPercents(answers) {
  const out = {};
  for (const s of SKILLS) { const a = answers.filter((x) => x.skill === s && x.scored !== false); out[s] = a.length ? Math.round((100 * a.filter((x) => x.correct).length) / a.length) : null; }
  return out;
}
const ORDER = ["A1.1", "A1.2", "A1.3", "A2.1", "A2.2", "A2.3", "B1.1", "B1.2", "B1.3"];
// Estimate from the bank questions only: the highest level answered correctly (very coarse with so few questions).
export function estimateLevel(answers) {
  const ok = answers.filter((a) => a.correct && a.level && ORDER.includes(a.level)).map((a) => ORDER.indexOf(a.level));
  return ORDER[ok.length ? Math.max(...ok) : 0];
}
