// Dev-only ts-fsrs prototype: deterministic vocab review scheduling.
// NOT in production bundle; proves algorithm vs current SM-2-lite intervals 0/1/3/7.
import { test } from "node:test";
import assert from "node:assert";
import { fsrs, createEmptyCard, Rating } from "ts-fsrs";
test("ts-fsrs deterministic scheduling", () => {
  const f = fsrs();
  const now = new Date("2026-12-30T00:00:00Z");
  const card = createEmptyCard(now);
  const again = f.repeat(card, now)[Rating.Again].card;
  const good = f.repeat(card, now)[Rating.Good].card;
  const easy = f.repeat(card, now)[Rating.Easy].card;
  assert.ok(again.due <= good.due, "Again due before Good");
  assert.ok(good.due <= easy.due, "Good due before Easy");
  // second review after Good interval grows stability
  const later = new Date(good.due.getTime() + 86400000);
  const good2 = f.repeat(good, later)[Rating.Good].card;
  assert.ok(good2.stability > good.stability, "stability grows");
  console.log(
    JSON.stringify({ again: again.due, good: good.due, easy: easy.due, stability: [good.stability, good2.stability] })
  );
});
