// npm test で実行（Node.js 組み込みのテストランナー）
import { test } from "node:test";
import assert from "node:assert/strict";
import { compareRates, formatDelta, formatPercent } from "../src/lib/stats";
import { addAnswer, addCompletedAttempt, MAX_STORED_ATTEMPTS, type Progress, type SetRecord } from "../src/lib/records";
import { gradeAnswer } from "../src/lib/grade";
import { validateQuizSet } from "../src/lib/quiz-validate";
import type { QuizSetFile } from "../src/lib/quiz-types";
import sample from "../content/quiz-sets/natural-products-2024-q2.v1.json";

/** k問正解で15問回答済みの進行状態 */
function finished(id: string, k: number): Progress {
  return {
    attemptId: id, setId: "s", version: 1, questionCount: 15, currentIndex: 14, startedAt: "t",
    answers: Array.from({ length: 15 }, (_, i) => ({ index: i, answer: "a", isCorrect: i < k })),
  };
}
function play(rec: SetRecord | null, id: string, k: number) {
  return addCompletedAttempt(rec, finished(id, k), "2026-11-19T00:00:00Z");
}

test("平均正答率：仕様の例 12 → 9 → 15 で 80%", () => {
  let r = play(null, "1", 12).record;
  assert.equal(formatPercent(r.totalCorrect, r.totalQuestions), "80.0");
  r = play(r, "2", 9).record;
  assert.equal(formatPercent(r.totalCorrect, r.totalQuestions), "70.0"); // 下がる
  r = play(r, "3", 15).record;
  assert.equal(r.attemptsCount, 3);
  assert.equal(r.totalCorrect, 36);
  assert.equal(formatPercent(r.totalCorrect, r.totalQuestions), "80.0");
});

test("同じ挑戦を2回完了しても1回分だけ（二重タップ対策）", () => {
  const first = play(null, "x", 10);
  const again = addCompletedAttempt(first.record, finished("x", 10), "later");
  assert.equal(again.added, false);
  assert.equal(again.record.attemptsCount, 1);
  assert.equal(again.record.totalCorrect, 10);
});

test("未完了の挑戦は記録できない", () => {
  const p = finished("y", 5);
  p.answers = p.answers.slice(0, 14);
  assert.throws(() => addCompletedAttempt(null, p, "t"));
});

test("結果画面用に直前の累計を保存", () => {
  const r1 = play(null, "1", 12).record;
  const { attempt } = play(r1, "2", 9);
  assert.deepEqual(attempt.prev, { attemptsCount: 1, totalCorrect: 12, totalQuestions: 15 });
  assert.equal(formatDelta(12, 15, 21, 30), "−10.0");
});

test("詳細は直近だけ残すが、累計は消さない", () => {
  let r: SetRecord | null = null;
  for (let i = 0; i < MAX_STORED_ATTEMPTS + 5; i++) r = play(r, String(i), 15).record;
  assert.equal(r!.attempts.length, MAX_STORED_ATTEMPTS);
  assert.equal(r!.attemptsCount, MAX_STORED_ATTEMPTS + 5);
});

test("確定済みの回答は変更できない・順番飛ばしは無視", () => {
  let p: Progress = { ...finished("z", 0), currentIndex: 0, answers: [] };
  p = addAnswer(p, { index: 0, answer: "a", isCorrect: true });
  const again = addAnswer(p, { index: 0, answer: "b", isCorrect: false });
  assert.equal(again, p);
  assert.equal(addAnswer(p, { index: 5, answer: "a", isCorrect: true }), p);
});

test("採点", () => {
  const set = sample as unknown as QuizSetFile;
  const choice = set.questions.find((q) => q.type === "choice")!;
  if (choice.type !== "choice") throw new Error("unreachable");
  const wrong = choice.options.find((o) => o.id !== choice.answer)!.id;
  assert.equal(gradeAnswer(choice, choice.answer), true);
  assert.equal(gradeAnswer(choice, wrong), false);
  assert.equal(gradeAnswer(choice, "zzz"), null);
  const tf = set.questions.find((q) => q.type === "truefalse")!;
  assert.equal(gradeAnswer(tf, tf.answer), true); // ○×
  assert.equal(gradeAnswer(tf, "a"), null);
});

test("表示：小数第1位・厳密比較", () => {
  assert.equal(formatPercent(1, 3), "33.3");
  assert.equal(formatPercent(2, 3), "66.7");
  assert.equal(formatPercent(1, 8), "12.5");
  assert.equal(compareRates(12, 15, 24, 30), 0);
  assert.equal(compareRates(2001, 3000, 2000, 2999), 1);
  assert.equal(formatDelta(36, 45, 48, 60), "±0.0");
  assert.equal(formatDelta(1, 3, 1, 2), "+16.7");
});

test("問題データの検査：サンプルは合格・壊れたデータは不合格", () => {
  const ids = ["natural-products"];
  assert.deepEqual(validateQuizSet(sample, ids), []);
  const broken = structuredClone(sample) as any;
  broken.questions.find((q: any) => q.type === "choice").answer = "z";
  broken.questions.find((q: any) => q.type === "fill").prompt = "空欄なし";
  broken.questions.pop();
  const errs = validateQuizSet(broken, ids);
  assert.ok(errs.some((e) => e.includes("answer が選択肢ID")));
  assert.ok(errs.some((e) => e.includes("[[blank]]")));
  assert.ok(errs.some((e) => e.includes("1〜20問")) === false); // 14問は範囲内
  broken.questions = [];
  assert.ok(validateQuizSet(broken, ids).some((e) => e.includes("1〜20問")));
});

import { formatLastDate } from "../src/lib/dates";
import { lastCompletedAt } from "../src/lib/records";

test("取り組んだ回数と最後に取り組んだ日", () => {
  const r1 = addCompletedAttempt(null, finished("1", 10), "2026-11-17T10:00:00+09:00").record;
  const r2 = addCompletedAttempt(r1, finished("2", 12), "2026-11-19T09:00:00+09:00").record;
  assert.equal(r2.attemptsCount, 2);
  assert.equal(lastCompletedAt(r2), "2026-11-19T09:00:00+09:00");
  // 古い形式（lastCompletedAt なし）の記録でも最後の挑戦から求める
  const { lastCompletedAt: _, ...old } = r2;
  assert.equal(lastCompletedAt(old as SetRecord), "2026-11-19T09:00:00+09:00");
  assert.equal(lastCompletedAt(null), null);
});

test("日付の表示（今日・昨日・N日前・年またぎ）", () => {
  // 端末のタイムゾーンに依存しないよう、ローカル時刻で日付を作る
  const local = (y: number, m: number, d: number, h: number, min = 0) => new Date(y, m - 1, d, h, min).toISOString();
  const now = new Date(2026, 10, 19, 20, 0);
  assert.deepEqual(formatLastDate(local(2026, 11, 19, 0, 30), now), { date: "11月19日（木）", relative: "今日" });
  assert.deepEqual(formatLastDate(local(2026, 11, 18, 23, 59), now), { date: "11月18日（水）", relative: "昨日" });
  assert.equal(formatLastDate(local(2026, 11, 12, 12), now).relative, "7日前");
  assert.equal(formatLastDate(local(2025, 12, 31, 12), now).date, "2025年12月31日（水）");
});

import { validateNote } from "../src/lib/note-validate";
import sampleNote from "../content/notes/natural-products-2024-q2.json";

test("まとめの検査：サンプルは合格・壊れたデータは不合格", () => {
  assert.deepEqual(validateNote(sampleNote, ["natural-products-2024-q2"]), []);
  assert.ok(validateNote(sampleNote, ["other"]).some((e) => e.includes("setId")));
  const broken = structuredClone(sampleNote) as any;
  broken.sections.flatMap((s: any) => s.blocks).find((b: any) => b.type === "table").rows[0] = ["列が足りない"];
  broken.sections[1].blocks.push({ type: "video", url: "x" });
  const errs = validateNote(broken, ["natural-products-2024-q2"]);
  assert.ok(errs.some((e) => e.includes("列数")));
  assert.ok(errs.some((e) => e.includes('"video"')));
});

import { groupSets, titleInGroup } from "../src/lib/groups";

test("年度フォルダ：新しい年度が上・フォルダなしは最後", () => {
  const sets = [
    { id: "a", group: "2023年度 中間試験" }, { id: "b", group: "2024年度 中間試験" },
    { id: "c", group: null }, { id: "d", group: "2023年度 中間試験" }, { id: "e", group: "2024年度 期末試験" },
  ];
  const g = groupSets(sets);
  assert.deepEqual(g.map((x) => x.name), ["2024年度 中間試験", "2024年度 期末試験", "2023年度 中間試験", null]);
  assert.deepEqual(g[2].sets.map((x) => x.id), ["a", "d"]); // フォルダ内の順番は保つ
  assert.equal(titleInGroup("2024年度 大問2 脂肪酸", "2024年度 中間試験"), "大問2 脂肪酸");
  assert.equal(titleInGroup("2024年度 大問2 脂肪酸", "2023年度 中間試験"), "2024年度 大問2 脂肪酸");
  assert.equal(titleInGroup("第6回 自律神経", null), "第6回 自律神経");
});

import { addToLog, dateKey, logFromRecords, series, streak, totals } from "../src/lib/daily";

test("日ごとの学習記録：集計・空白日・連続日数", () => {
  const d = (y: number, m: number, day: number) => new Date(y, m - 1, day, 12);
  let log = {};
  log = addToLog(log, dateKey(d(2026, 11, 17)), true);
  log = addToLog(log, dateKey(d(2026, 11, 17)), false);
  log = addToLog(log, dateKey(d(2026, 11, 18)), true);
  log = addToLog(log, dateKey(d(2026, 11, 19)), true);
  const pts = series(log, d(2026, 11, 19), 5);
  assert.deepEqual(pts.map((p) => p.date), ["2026-11-15", "2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19"]);
  assert.deepEqual(pts.map((p) => p.answered), [0, 0, 2, 1, 1]);
  assert.equal(pts[2].rate, 50);
  assert.equal(pts[0].rate, null);
  assert.deepEqual(totals(pts), { answered: 4, correct: 3, activeDays: 3 });
  assert.equal(streak(log, d(2026, 11, 19)), 3);
  assert.equal(streak(log, d(2026, 11, 20)), 3); // 今日まだでも昨日まで続いていれば連続中
  assert.equal(streak(log, d(2026, 11, 21)), 0);
  // 月をまたぐ
  assert.deepEqual(series({}, d(2026, 12, 2), 3).map((p) => p.date), ["2026-11-30", "2026-12-01", "2026-12-02"]);
});

test("これまでの挑戦から日ごとの記録を補完", () => {
  const r1 = addCompletedAttempt(null, finished("1", 12), new Date(2026, 10, 17, 21).toISOString()).record;
  const r2 = addCompletedAttempt(r1, finished("2", 9), new Date(2026, 10, 18, 8).toISOString()).record;
  const log = logFromRecords([r2]);
  assert.deepEqual(log["2026-11-17"], { answered: 15, correct: 12 });
  assert.deepEqual(log["2026-11-18"], { answered: 15, correct: 9 });
});

import { shuffle } from "../src/lib/shuffle";
import { greeting, resultComment } from "../src/lib/iincho";

test("シャッフル：同じ中身で順番だけ変わる", () => {
  const a = Array.from({ length: 30 }, (_, i) => i);
  const b = shuffle(a);
  assert.deepEqual([...b].sort((x, y) => x - y), a);
  assert.notDeepEqual(b, a); // 30! 分の1 で偶然一致するだけ
  assert.deepEqual(a[0], 0); // 元の配列は変えない
});

test("委員長：点数でセリフと表情が変わる・同じ挑戦なら同じセリフ", () => {
  assert.equal(resultComment(100, "a").mood, "proud");
  assert.equal(resultComment(85, "a").mood, "proud");
  assert.equal(resultComment(70, "a").mood, "ok");
  assert.equal(resultComment(30, "a").mood, "worried");
  assert.equal(resultComment(70, "abc").line, resultComment(70, "abc").line);
  assert.equal(greeting(new Date(2026, 10, 19, 2), 0).mood, "sleepy");
  assert.match(greeting(new Date(2026, 10, 19, 15), 5).line, /5日連続/);
});

test("すべての問題にテーマが付いている（天然物化学）", async () => {
  const { readdirSync, readFileSync } = await import("node:fs");
  for (const f of readdirSync("content/quiz-sets").filter((x) => x.startsWith("natural-products") && x.endsWith(".json"))) {
    const d = JSON.parse(readFileSync(`content/quiz-sets/${f}`, "utf8"));
    for (const q of d.questions) assert.ok(q.tags?.length > 0, `${f} ${q.id} にテーマがない`);
  }
});

test("複数空欄の穴埋め：全部合っていれば正解・形式が違えば null", async () => {
  const s = (await import("../content/quiz-sets/natural-products-2025-structure.v1.json")).default as unknown as QuizSetFile;
  assert.deepEqual(validateQuizSet(s, ["natural-products"]), []);
  const q = s.questions[0];
  if (q.type !== "fill" || !q.blanks) throw new Error("multi fill expected");
  assert.equal(gradeAnswer(q, q.answer), true);
  const parts = q.answer.split("|");
  const wrongId = q.blanks[0].options.find((o) => o.id !== parts[0])!.id;
  assert.equal(gradeAnswer(q, [wrongId, ...parts.slice(1)].join("|")), false);
  assert.equal(gradeAnswer(q, parts[0]), null); // 空欄の数が足りない
  assert.equal(gradeAnswer(q, [parts[1], parts[0], ...parts.slice(2)].join("|")), null); // 別の空欄の選択肢
  const broken = structuredClone(s) as any;
  broken.questions[0].answer = "x";
  assert.ok(validateQuizSet(broken, ["natural-products"]).some((e) => e.includes("つないだもの")));
});

test("化合物いちらん：必要な項目がそろっていて、名前が重複していない", async () => {
  const f = (await import("../content/compounds/natural-products.json")).default as { compounds: { name: string; kind: string; years: number[]; group: string }[] };
  const names = f.compounds.map((c) => c.name);
  assert.equal(new Set(names).size, names.length);
  for (const c of f.compounds) {
    assert.ok(["antibiotic", "drug", "natural"].includes(c.kind), c.name);
    assert.ok(c.years.length > 0, `${c.name} の年度がない`);
    assert.ok(c.group, c.name);
  }
});

test("化合物いちらん：構造式の画像ファイルが存在する", async () => {
  const { existsSync } = await import("node:fs");
  const f = (await import("../content/compounds/natural-products.json")).default as { compounds: { name: string; images: { src: string }[] }[] };
  for (const c of f.compounds) for (const im of c.images) assert.ok(existsSync(`public${im.src}`), `${c.name}: ${im.src}`);
});

import { addMark, badges, conquered, daysUntil, marksFrom, pace, weakItems, currentCombo, longestStreak, rankOf, subjectLogFrom, subjectOfSet, subjectTotal, addToSubjectLog, totalAnswered } from "../src/lib/progress";

test("教科ごとの記録：過去の挑戦・途中の挑戦から補完し、古い分も数える", () => {
  let rec: SetRecord | null = null;
  for (let i = 0; i < MAX_STORED_ATTEMPTS + 2; i++) rec = play(rec, `p${i}`, 10).record; // 詳細は30回分だけ残る
  const inProgress = { ...finished("q", 2), setId: "immunology-x", startedAt: "2026-11-20T03:00:00Z", answers: finished("q", 2).answers.slice(0, 4) };
  let log = subjectLogFrom([{ setId: "natural-products-2024-q2", record: rec! }, { setId: "unknown", record: rec! }], [inProgress]);
  assert.deepEqual(subjectTotal(log, "natural-products"), { answered: 15 * 32, correct: 10 * 32 });
  assert.deepEqual(subjectTotal(log, "immunology"), { answered: 4, correct: 2 });
  log = addToSubjectLog(log, "immunology", "2026-12-29", true);
  assert.deepEqual(subjectTotal(log, "immunology", ["2026-12-29"]), { answered: 1, correct: 1 });
  assert.equal(totalAnswered(log, {}), 15 * 32 + 5);
});

test("制覇と苦手：最後の結果で苦手が決まり、一度でも正解すれば制覇", () => {
  const r = play(play(null, "1", 9).record, "2", 5).record; // 0〜4:正解 5〜8:前は正解・今回まちがい 9〜14:まちがい
  const sets = [{ id: "s", version: 1, questionCount: 15 }, { id: "t", version: 1, questionCount: 10 }];
  let m = marksFrom([r], []);
  assert.deepEqual(conquered(sets, m), { done: 9, total: 25 });
  assert.deepEqual(weakItems(sets, m).map((w) => w.index), [5, 6, 7, 8, 9, 10, 11, 12, 13, 14]);
  m = addMark(m, "s", 1, 9, true); // 再審議で正解
  assert.equal(weakItems(sets, m).length, 9);
  assert.equal(conquered(sets, m).done, 10);
  m = addMark(m, "s", 1, 9, false); // またまちがえると苦手に戻るが、制覇は残る
  assert.equal(weakItems(sets, m).length, 10);
  assert.equal(conquered(sets, m).done, 10);
  assert.deepEqual(weakItems([{ ...sets[0], version: 2 }], m), []);
});

test("試験日のカウントダウンとペース", () => {
  const now = new Date(2026, 11, 29, 23, 50);
  assert.equal(daysUntil("2026-12-29", now), 0);
  assert.equal(daysUntil("2027-01-10", now), 12);
  assert.equal(daysUntil("2026-12-28", now), -1);
  assert.equal(pace(210, 12), 18);
  assert.equal(pace(5, 0), 5);
});

test("連続正解・連続日数・役職・勲章", () => {
  const a = (s: string) => [...s].map((c, index) => ({ index, answer: "a", isCorrect: c === "o" }));
  assert.equal(currentCombo(a("oxooo")), 3);
  assert.equal(currentCombo(a("oox")), 0);
  const day = { answered: 1, correct: 1 };
  assert.equal(longestStreak({ "2026-12-31": day, "2027-01-01": day, "2027-01-02": day, "2027-01-05": day }), 3);
  assert.equal(rankOf(49).rank.name, "見習い委員");
  assert.equal(rankOf(50).rank.name, "平委員");
  assert.equal(rankOf(99999).next, null);
  const rec = play(play(null, "1", 5).record, "2", 15).record;
  const got = badges({ total: 30, daily: { "2026-12-29": day }, records: [rec], log: { base: {}, days: {} }, subjectIds: ["immunology"] }).filter((b) => b.got).map((b) => b.id);
  assert.deepEqual(got, ["first", "perfect", "combo", "revenge"]);
});

test("すべての問題セットのIDは教科のIDで始まる（教科ごとの集計に必要）", async () => {
  const fs = await import("node:fs");
  for (const f of fs.readdirSync("content/quiz-sets").filter((x) => x.endsWith(".json"))) {
    const s = JSON.parse(fs.readFileSync(`content/quiz-sets/${f}`, "utf8"));
    assert.equal(subjectOfSet(s.id), s.subjectId, f);
  }
});

import { bestBefore, bestOf } from "../src/lib/records";

test("最高正答率：下がらない・古い記録や31回目以降でも残る", () => {
  assert.equal(bestOf(null), null);
  const a = play(null, "1", 9);
  assert.equal(a.attempt.prevBest, null);
  const b = play(a.record, "2", 13);
  const c = play(b.record, "3", 6);
  assert.deepEqual(b.attempt.prevBest, { score: 9, questionCount: 15 });
  assert.deepEqual(bestOf(c.record), { score: 13, questionCount: 15 });
  // best を保存していなかった古い記録
  const old = { ...c.record, best: undefined, attempts: c.record.attempts.map(({ prevBest: _, ...x }) => x) };
  assert.deepEqual(bestOf(old), { score: 13, questionCount: 15 });
  assert.deepEqual(bestBefore(old, old.attempts[2]), { score: 13, questionCount: 15 });
  assert.equal(bestBefore(old, old.attempts[0]), null);
  // 詳細が消えても最高記録は残る
  let r = c.record;
  for (let i = 0; i < MAX_STORED_ATTEMPTS + 1; i++) r = play(r, `n${i}`, 5).record;
  assert.deepEqual(bestOf(r), { score: 13, questionCount: 15 });
});

import { mapSpots } from "../src/lib/map";

test("攻略マップ：番号順・保管フォルダは除く・フォルダが少なければセット単位", () => {
  const mk = (id: string, group: string | null) => ({ id, version: 1, subjectId: "x", title: id, lectureDate: null, group, questionCount: 2, isSample: false, hasNote: false });
  const sets = [mk("a", "小テスト10 い"), mk("b", "小テスト2 ろ"), mk("c", "小テスト1 は"), mk("d", "小テスト3 に"), mk("e", "小テスト1 は"), mk("z", "📦 保管")];
  const m = addMark(addMark({}, "c", 1, 0, true), "e", 1, 1, false);
  const spots = mapSpots(sets, m);
  assert.deepEqual(spots.map((s) => s.label), ["小テスト1 は", "小テスト2 ろ", "小テスト3 に", "小テスト10 い"]);
  assert.deepEqual([spots[0].done, spots[0].total, spots[0].weak], [1, 4, 1]);
  assert.deepEqual(mapSpots(sets.slice(0, 2), {}).map((s) => s.key), ["b", "a"]);
});

import { askAiText } from "../src/lib/ask-ai";

test("AIに聞く文章：問題・選択肢・答え・解説が入り、装飾記号は残らない", () => {
  const o = (...t: string[]) => t.map((text) => ({ id: text, text }));
  const base = { options: null, blanks: null, image: null, mine: "あ", correct: "い", explanation: "**太字**と==マーカー==" };
  const text = askAiText("免疫学", "第1回", [
    { ...base, type: "truefalse", prompt: "正しいか" },
    { ...base, type: "fill", prompt: "A[[blank]]B[[blank]]C", blanks: [{ options: o("1", "2"), answer: "1" }, { options: o("3", "4"), answer: "3" }] },
    { ...base, type: "choice", prompt: "どれか", options: o("い", "う"), image: { src: "/x.png", alt: "構造式の図" } },
  ]);
  for (const s of ["次の3問", "【問題1】（○×問題）", "A（①）B（②）C", "②の選択肢：3 / 4", "選択肢：い / う", "構造式の図", "私の答え：あ", "正解：い", "解説：太字とマーカー"]) assert.ok(text.includes(s), s);
  assert.ok(!/\[\[|\*\*|==/.test(text));
});

import { perfectsAt, perfectsOf } from "../src/lib/records";

test("満点の回数：3回で殿堂入り・古い記録からも数える・31回目以降も減らない", () => {
  let r: SetRecord | null = null;
  const ats = [15, 9, 15, 15].map((n, i) => { const x = play(r, `h${i}`, n); r = x.record; return x.attempt; });
  const rec = r as unknown as SetRecord;
  assert.deepEqual(ats.map((a) => a.perfects), [1, 1, 2, 3]);
  assert.equal(perfectsOf(rec), 3);
  assert.equal(perfectsOf(null), 0);
  const old = { ...rec, perfects: undefined, attempts: rec.attempts.map(({ perfects: _, ...x }) => x) };
  assert.equal(perfectsOf(old), 3);
  assert.equal(perfectsAt(old, old.attempts[2]), 2);
  assert.equal(play(old, "h9", 15).attempt.perfects, 4);
  let many = rec;
  for (let i = 0; i < MAX_STORED_ATTEMPTS + 1; i++) many = play(many, `m${i}`, 5).record;
  assert.equal(perfectsOf(many), 3);
  const got = badges({ total: 60, daily: {}, records: [rec], log: { base: {}, days: {} }, subjectIds: [] }).filter((b) => b.got).map((b) => b.id);
  assert.ok(got.includes("hall1") && !got.includes("hall5"));
});
