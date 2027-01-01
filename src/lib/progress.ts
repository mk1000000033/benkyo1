// 教科ごとの記録と、やる気のしくみ（ノルマ・役職・勲章・連続正解）
//   教科は問題セットのID（"教科のID-…"）から判断します。
//   この機能より前の分は、保存済みの挑戦から1回だけ補完します。
import { SUBJECTS } from "@content/subjects";
import { addToLog, dateKey, loadDailyLog, recordDailyAnswer, type DailyLog, type DayStat } from "./daily";
import { PERFECT_GOAL, perfectsOf, pruneOldVersions, RECORD_PREFIX, PROGRESS_PREFIX, type Progress, type SetRecord, type StoredAnswer } from "./records";

export interface SubjectLog {
  /** 日付がわからない古い分 */
  base: Record<string, DayStat>;
  /** 教科のID → 日ごとの記録 */
  days: Record<string, DailyLog>;
}

export interface SetRef {
  id: string;
  version: number;
  questionCount: number;
  group?: string | null;
}

const ZERO: DayStat = { answered: 0, correct: 0 };
const add = (a: DayStat, b: DayStat): DayStat => ({ answered: a.answered + b.answered, correct: a.correct + b.correct });

export function subjectOfSet(setId: string): string | null {
  return SUBJECTS.find((s) => setId.startsWith(`${s.id}-`))?.id ?? null;
}

export function addToSubjectLog(log: SubjectLog, subjectId: string, key: string, isCorrect: boolean): SubjectLog {
  return { ...log, days: { ...log.days, [subjectId]: addToLog(log.days[subjectId] ?? {}, key, isCorrect) } };
}

/** これまでの記録（完了した挑戦＋途中の挑戦）から教科ごとの記録を作る */
export function subjectLogFrom(records: { setId: string; record: SetRecord }[], inProgress: Progress[]): SubjectLog {
  let log: SubjectLog = { base: {}, days: {} };
  const addAnswers = (setId: string, iso: string, answers: StoredAnswer[]) => {
    const sub = subjectOfSet(setId);
    if (!sub) return;
    const key = dateKey(new Date(iso));
    for (const a of answers) log = addToSubjectLog(log, sub, key, a.isCorrect);
  };
  for (const { setId, record } of records) {
    const sub = subjectOfSet(setId);
    if (!sub) continue;
    let known = ZERO;
    for (const a of record.attempts) {
      addAnswers(setId, a.completedAt, a.answers);
      known = add(known, { answered: a.answers.length, correct: a.score });
    }
    // 詳細は直近の30回分しか残っていないので、残りは日付なしで足す
    const rest = {
      answered: Math.max(0, record.totalQuestions - known.answered),
      correct: Math.max(0, record.totalCorrect - known.correct),
    };
    if (rest.answered) log.base[sub] = add(log.base[sub] ?? ZERO, rest);
  }
  for (const p of inProgress) addAnswers(p.setId, p.startedAt, p.answers);
  return log;
}

/** 教科の合計。dates を渡すとその日だけ、なければ全期間 */
export function subjectTotal(log: SubjectLog, subjectId: string, dates?: string[]): DayStat {
  const days = log.days[subjectId] ?? {};
  if (dates) return dates.reduce((s, d) => add(s, days[d] ?? ZERO), ZERO);
  return Object.values(days).reduce(add, log.base[subjectId] ?? ZERO);
}

/** 解いた問題の合計（全教科・全期間） */
export function totalAnswered(log: SubjectLog, daily: DailyLog): number {
  const bySubject = SUBJECTS.reduce((s, x) => s + subjectTotal(log, x.id).answered, 0);
  const byDay = Object.values(daily).reduce((s, d) => s + d.answered, 0);
  return Math.max(bySubject, byDay);
}

// ---------------- 問題ごとの印（制覇・苦手） ----------------

/** 0：まちがえたまま　1：最後に解いたとき正解　2：前に正解したが、最後はまちがい */
export type Mark = 0 | 1 | 2;
/** "セットID@バージョン" → 問題番号（0始まり） → 印 */
export type Marks = Record<string, Record<number, Mark>>;

export interface WeakItem {
  setId: string;
  index: number;
}

const markKey = (setId: string, version: number) => `${setId}@${version}`;

export function addMark(marks: Marks, setId: string, version: number, index: number, isCorrect: boolean): Marks {
  const key = markKey(setId, version);
  const prev = marks[key]?.[index];
  return { ...marks, [key]: { ...marks[key], [index]: isCorrect ? 1 : prev ? 2 : 0 } };
}

export function marksFrom(records: SetRecord[], inProgress: Progress[]): Marks {
  let marks: Marks = {};
  // 途中の挑戦は、必ず完了した挑戦よりあとに始めたもの
  for (const a of [...records.flatMap((r) => r.attempts), ...inProgress]) {
    for (const x of a.answers) marks = addMark(marks, a.setId, a.version, x.index, x.isCorrect);
  }
  return marks;
}

function marksOf(set: SetRef, marks: Marks): [number, Mark][] {
  return Object.entries(marks[markKey(set.id, set.version)] ?? {})
    .map(([i, m]): [number, Mark] => [Number(i), m])
    .filter(([i]) => i < set.questionCount);
}

/** 1回でも正解したことのある問題の数（いま公開中の問題だけ） */
export function conquered(sets: SetRef[], marks: Marks): { done: number; total: number } {
  let done = 0;
  let total = 0;
  for (const s of sets) {
    total += s.questionCount;
    done += marksOf(s, marks).filter(([, m]) => m > 0).length;
  }
  return { done, total };
}

/** 最後に解いたときにまちがえた問題（正解すると外れる） */
export function weakItems(sets: SetRef[], marks: Marks): WeakItem[] {
  return sets.flatMap((s) => marksOf(s, marks).filter(([, m]) => m !== 1).map(([index]) => ({ setId: s.id, index })));
}

// ---------------- 試験日のカウントダウン ----------------

export interface Exam {
  /** "YYYY-MM-DD" */
  date: string;
  /** 範囲に入れないフォルダ */
  excluded: string[];
}
export type Exams = Record<string, Exam>;

/** 試験日まであと何日か（当日は0、過ぎたらマイナス） */
export function daysUntil(date: string, now: Date): number {
  const [y, m, d] = date.split("-").map(Number);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.round((new Date(y, m - 1, d).getTime() - today) / 86_400_000);
}

/** 試験日までに全問制覇するには1日何問か（今日から前日まで） */
export function pace(remaining: number, days: number): number {
  return Math.ceil(remaining / Math.max(1, days));
}

// ---------------- 連続正解・ノルマ・役職・勲章 ----------------

/** いま何問続けて正解しているか */
export function currentCombo(answers: StoredAnswer[]): number {
  let n = 0;
  for (let i = answers.length - 1; i >= 0 && answers[i].isCorrect; i--) n++;
  return n;
}

function longestCombo(answers: StoredAnswer[]): number {
  let best = 0;
  let n = 0;
  for (const a of answers) {
    n = a.isCorrect ? n + 1 : 0;
    best = Math.max(best, n);
  }
  return best;
}

/** これまででいちばん長く続いた日数 */
export function longestStreak(log: DailyLog): number {
  let best = 0;
  let n = 0;
  let prev = "";
  for (const key of Object.keys(log).filter((k) => log[k].answered > 0).sort()) {
    const [y, m, d] = key.split("-").map(Number);
    n = prev && dateKey(new Date(y, m - 1, d - 1)) === prev ? n + 1 : 1;
    best = Math.max(best, n);
    prev = key;
  }
  return best;
}

export const GOALS = [10, 20, 30, 50, 100, 200, 300, 500] as const;
export const DEFAULT_GOAL = 20;

export const RANKS = [
  { min: 0, name: "見習い委員", emoji: "🌱" },
  { min: 50, name: "平委員", emoji: "📎" },
  { min: 150, name: "書記", emoji: "✏️" },
  { min: 300, name: "会計", emoji: "🧮" },
  { min: 600, name: "副委員長", emoji: "🎖️" },
  { min: 1000, name: "委員長代理", emoji: "👓" },
  { min: 2000, name: "名誉委員長", emoji: "👑" },
  { min: 3000, name: "再試の天敵", emoji: "🐉" },
] as const;

export function rankOf(total: number) {
  let i = 0;
  while (i + 1 < RANKS.length && total >= RANKS[i + 1].min) i++;
  return { rank: RANKS[i], next: RANKS[i + 1] ?? null };
}

export interface Badge {
  id: string;
  emoji: string;
  name: string;
  how: string;
  got: boolean;
}

export function badges(input: { total: number; daily: DailyLog; records: SetRecord[]; log: SubjectLog; subjectIds: string[] }): Badge[] {
  const { total, daily, records, log, subjectIds } = input;
  const attempts = records.flatMap((r) => r.attempts);
  const days = longestStreak(daily);
  const combo = attempts.reduce((m, a) => Math.max(m, longestCombo(a.answers)), 0);
  const revenge = records.some((r) => {
    const low = r.attempts.findIndex((a) => a.score / a.questionCount < 0.6);
    return low >= 0 && r.attempts.slice(low + 1).some((a) => a.score / a.questionCount >= 0.8);
  });
  const all = subjectIds.length > 0 && subjectIds.every((id) => subjectTotal(log, id).answered > 0);
  const halls = records.filter((r) => perfectsOf(r) >= PERFECT_GOAL).length;
  const maxDay = Object.values(daily).reduce((m, d) => Math.max(m, d.answered), 0);
  return [
    { id: "first", emoji: "🔰", name: "入会届 受理", how: "はじめて1問解く", got: total >= 1 },
    { id: "perfect", emoji: "💯", name: "満場一致", how: "1セット全問正解", got: records.some((r) => perfectsOf(r) > 0) },
    { id: "hall1", emoji: "💎", name: "三審制", how: "同じセットで満点3回", got: halls >= 1 },
    { id: "hall5", emoji: "🏛️", name: "殿堂の番人", how: "満点3回のセットが5つ", got: halls >= 5 },
    { id: "combo", emoji: "⚡", name: "異議なし", how: "10問連続で正解", got: combo >= 10 },
    { id: "revenge", emoji: "🔁", name: "名誉回復", how: "60%未満だったセットで80%以上", got: revenge },
    { id: "streak3", emoji: "🔥", name: "皆勤のきざし", how: "3日連続で解く", got: days >= 3 },
    { id: "streak7", emoji: "📅", name: "皆勤委員", how: "7日連続で解く", got: days >= 7 },
    { id: "day50", emoji: "🌙", name: "臨時会議", how: "1日に50問解く", got: maxDay >= 50 },
    { id: "all", emoji: "🗂️", name: "全部署 視察", how: "全教科を1問以上解く", got: all },
    { id: "t500", emoji: "🏅", name: "五百の議案", how: "合計500問", got: total >= 500 },
    { id: "t1000", emoji: "🏆", name: "千の議案", how: "合計1000問", got: total >= 1000 },
  ];
}

// ---------------- ブラウザ保存 ----------------
const KEY = "yq:v1:subjects";
const GOAL_KEY = "rk:goal";

function readAll<T>(prefix: string): { setId: string; value: T }[] {
  pruneOldVersions();
  const out: { setId: string; value: T }[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k?.startsWith(prefix)) continue;
      const value = JSON.parse(localStorage.getItem(k) ?? "null") as T | null;
      if (value) out.push({ setId: k.slice(prefix.length), value });
    }
  } catch {
    /* 読めない分は飛ばす */
  }
  return out;
}

export function loadAllRecords(): Map<string, SetRecord> {
  return new Map(readAll<SetRecord>(RECORD_PREFIX).filter((x) => Array.isArray(x.value.attempts)).map((x) => [x.setId, x.value]));
}

/** 教科ごとの記録を読む。まだなければ、これまでの挑戦から補完して保存する */
export function loadSubjectLog(): SubjectLog {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as SubjectLog;
    const records = [...loadAllRecords()].map(([setId, record]) => ({ setId, record }));
    const log = subjectLogFrom(records, readAll<Progress>(PROGRESS_PREFIX).map((x) => x.value).filter((p) => Array.isArray(p.answers)));
    localStorage.setItem(KEY, JSON.stringify(log));
    return log;
  } catch {
    return { base: {}, days: {} };
  }
}

export function recordSubjectAnswer(subjectId: string, isCorrect: boolean, now: Date = new Date()): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(addToSubjectLog(loadSubjectLog(), subjectId, dateKey(now), isCorrect)));
  } catch {
    /* 保存できない環境では記録しない */
  }
}

const MARKS_KEY = "yq:v1:marks";
const EXAMS_KEY = "rk:exams";
export const EXAMS_EVENT = "rk:exams-change";

/** 問題ごとの印を読む。まだなければ、これまでの挑戦から作って保存する */
export function loadMarks(): Marks {
  pruneOldVersions();
  try {
    const raw = localStorage.getItem(MARKS_KEY);
    if (raw) return JSON.parse(raw) as Marks;
    const inProgress = readAll<Progress>(PROGRESS_PREFIX).map((x) => x.value).filter((p) => Array.isArray(p.answers));
    const marks = marksFrom([...loadAllRecords().values()], inProgress);
    localStorage.setItem(MARKS_KEY, JSON.stringify(marks));
    return marks;
  } catch {
    return {};
  }
}

export function loadExams(): Exams {
  try {
    return (JSON.parse(localStorage.getItem(EXAMS_KEY) ?? "null") as Exams | null) ?? {};
  } catch {
    return {};
  }
}

export function saveExams(exams: Exams): void {
  try {
    localStorage.setItem(EXAMS_KEY, JSON.stringify(exams));
    window.dispatchEvent(new Event(EXAMS_EVENT)); // 科目の行の「試験まで◯日」も更新する
  } catch {
    /* noop */
  }
}

/** 1問の回答をすべての記録に足す。ノルマ達成・昇進があれば、お祝いの文を返す */
export function recordAnswer(q: { subjectId: string; setId: string; version: number; index: number }, isCorrect: boolean): string[] {
  const before = snapshot();
  recordDailyAnswer(isCorrect);
  recordSubjectAnswer(q.subjectId, isCorrect);
  try {
    localStorage.setItem(MARKS_KEY, JSON.stringify(addMark(loadMarks(), q.setId, q.version, q.index, isCorrect)));
  } catch {
    /* 保存できない環境では記録しない */
  }
  const after = snapshot();
  const goal = loadGoal();
  const news: string[] = [];
  if (before.today < goal && after.today >= goal) news.push(`🎉 本日のノルマ ${goal}問 達成！`);
  const rank = rankOf(after.total).rank;
  if (rank !== rankOf(before.total).rank) news.push(`${rank.emoji} 「${rank.name}」に昇進！`);
  return news;
}

export function loadGoal(): number {
  try {
    const n = Number(localStorage.getItem(GOAL_KEY));
    return (GOALS as readonly number[]).includes(n) ? n : DEFAULT_GOAL;
  } catch {
    return DEFAULT_GOAL;
  }
}

export function saveGoal(n: number): void {
  try {
    localStorage.setItem(GOAL_KEY, String(n));
  } catch {
    /* noop */
  }
}

/** 今日解いた数と、これまでの合計（ノルマ・昇進の判定用） */
export function snapshot(now: Date = new Date()): { today: number; total: number } {
  const daily = loadDailyLog();
  return { today: daily[dateKey(now)]?.answered ?? 0, total: totalAnswered(loadSubjectLog(), daily) };
}
