// 作り直したセットの古い版の記録を消す処理のテスト
import { test } from "node:test";
import assert from "node:assert/strict";
import { pruneRecord, type AttemptRecord, type SetRecord } from "../src/lib/records";

function att(id: string, version: number, score: number, n = 10): AttemptRecord {
  return { id, setId: "s", version, questionCount: n, score, startedAt: id, completedAt: id, answers: [], prev: { attemptsCount: 0, totalCorrect: 0, totalQuestions: 0 } };
}
const rec = (attempts: AttemptRecord[]): SetRecord => ({
  attemptsCount: attempts.length,
  totalCorrect: attempts.reduce((s, a) => s + a.score, 0),
  totalQuestions: attempts.reduce((s, a) => s + a.questionCount, 0),
  best: { score: 10, questionCount: 10 },
  perfects: 1,
  attempts,
});

test("古い版の挑戦を消して、累計と最高記録を数え直す", () => {
  const r = pruneRecord(rec([att("a", 1, 10), att("b", 2, 4), att("c", 3, 6, 6), att("d", 3, 5, 6)]), 3)!;
  assert.equal(r.attemptsCount, 2);
  assert.equal(r.totalCorrect, 11);
  assert.equal(r.totalQuestions, 12);
  assert.deepEqual(r.best, { score: 6, questionCount: 6 });
  assert.equal(r.perfects, 1);
  assert.equal(r.lastCompletedAt, "d");
  assert.equal(r.attempts[0].prevBest, null);
  assert.deepEqual(r.attempts[1].prev, { attemptsCount: 1, totalCorrect: 6, totalQuestions: 6 });
});

test("新しい版の挑戦がなければ記録ごと消す", () => {
  assert.equal(pruneRecord(rec([att("a", 1, 3), att("b", 2, 4)]), 3), null);
});

test("消すものがなければそのまま", () => {
  const r = rec([att("a", 3, 3)]);
  assert.equal(pruneRecord(r, 3), r);
});
