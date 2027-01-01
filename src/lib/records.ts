// 学習記録（この端末のブラウザに保存）
//   ・挑戦の完了ごとに累計正解数・累計出題数・挑戦回数を積み上げる（低い点も削除しない）
//   ・同じ挑戦を2回完了させても1回分しか数えない（冪等）
//   ・途中の挑戦は別に保存し、最高正答率・回数には含めない
import type { AnswerValue } from "./quiz-types";
import { compareRates } from "./stats";

export interface StoredAnswer {
  index: number;
  answer: AnswerValue;
  isCorrect: boolean;
}

export interface Totals {
  attemptsCount: number;
  totalCorrect: number;
  totalQuestions: number;
}

/** いちばん正答率が高かった挑戦の得点 */
export interface Best {
  score: number;
  questionCount: number;
}

export interface AttemptRecord {
  id: string;
  setId: string;
  version: number;
  questionCount: number;
  score: number;
  startedAt: string;
  completedAt: string;
  answers: StoredAnswer[];
  /** この挑戦を完了する直前の累計（結果画面の「前回との差」に使う） */
  prev: Totals;
  /** この挑戦より前の最高記録（初回は null。古い記録にはない） */
  prevBest?: Best | null;
  /** この挑戦までに満点を取った回数（古い記録にはない） */
  perfects?: number;
}

export interface SetRecord extends Totals {
  /** 最後に挑戦を完了した日時（ISO文字列） */
  lastCompletedAt?: string;
  /** 最高記録（古い記録にはないので bestOf で読む） */
  best?: Best;
  /** 満点を取った回数（古い記録にはないので perfectsOf で読む） */
  perfects?: number;
  /** 復習用に直近の挑戦の詳細を保存（古いものから削除。累計値は削除しない） */
  attempts: AttemptRecord[];
}

export interface Progress {
  attemptId: string;
  setId: string;
  version: number;
  questionCount: number;
  /** 表示中の問題番号（0始まり） */
  currentIndex: number;
  /** 確定済みの回答（currentIndex の回答があれば解説を表示中） */
  answers: StoredAnswer[];
  startedAt: string;
}

export const MAX_STORED_ATTEMPTS = 30;
const EMPTY: SetRecord = { attemptsCount: 0, totalCorrect: 0, totalQuestions: 0, attempts: [] };

function better(a: Best | null, b: Best): Best {
  return a && compareRates(a.score, a.questionCount, b.score, b.questionCount) >= 0 ? a : b;
}

/** 最高記録。保存がない古い記録では、残っている挑戦から求める */
export function bestOf(r: SetRecord | null | undefined): Best | null {
  if (!r) return null;
  return r.attempts.reduce<Best | null>((m, a) => better(m, { score: a.score, questionCount: a.questionCount }), r.best ?? null);
}

/** 満点をこの回数取ると殿堂入り（キラキラになる） */
export const PERFECT_GOAL = 3;

export const isPerfect = (a: Best) => a.questionCount > 0 && a.score === a.questionCount;

/** 満点を取った回数。保存がない古い記録では、残っている挑戦から数える */
export function perfectsOf(r: SetRecord | null | undefined): number {
  return r ? r.perfects ?? r.attempts.filter(isPerfect).length : 0;
}

/** その挑戦までに満点を取った回数 */
export function perfectsAt(r: SetRecord | null, attempt: AttemptRecord): number {
  if (attempt.perfects !== undefined) return attempt.perfects;
  const i = r?.attempts.findIndex((a) => a.id === attempt.id) ?? -1;
  return r && i >= 0 ? r.attempts.slice(0, i + 1).filter(isPerfect).length : Number(isPerfect(attempt));
}

/** その挑戦より前の最高記録（初回は null） */
export function bestBefore(r: SetRecord | null, attempt: AttemptRecord): Best | null {
  if (attempt.prevBest !== undefined) return attempt.prevBest;
  const i = r?.attempts.findIndex((a) => a.id === attempt.id) ?? -1;
  return r && i > 0 ? bestOf({ ...r, best: undefined, attempts: r.attempts.slice(0, i) }) : null;
}

/** 完了した挑戦を記録に加える（純粋関数）。既に記録済みなら変更しない */
export function addCompletedAttempt(
  record: SetRecord | null,
  progress: Progress,
  completedAt: string,
): { record: SetRecord; attempt: AttemptRecord; added: boolean } {
  const base = record ?? EMPTY;
  const existing = base.attempts.find((a) => a.id === progress.attemptId);
  if (existing) return { record: base, attempt: existing, added: false };
  if (progress.answers.length < progress.questionCount) throw new Error("まだ全問回答していません");

  const answers = [...progress.answers].sort((a, b) => a.index - b.index);
  const score = answers.filter((a) => a.isCorrect).length;
  const prevBest = bestOf(base);
  const perfects = perfectsOf(base) + Number(isPerfect({ score, questionCount: progress.questionCount }));
  const attempt: AttemptRecord = {
    id: progress.attemptId,
    setId: progress.setId,
    version: progress.version,
    questionCount: progress.questionCount,
    score,
    startedAt: progress.startedAt,
    completedAt,
    answers,
    prev: { attemptsCount: base.attemptsCount, totalCorrect: base.totalCorrect, totalQuestions: base.totalQuestions },
    prevBest,
    perfects,
  };
  return {
    added: true,
    attempt,
    record: {
      attemptsCount: base.attemptsCount + 1,
      totalCorrect: base.totalCorrect + score,
      totalQuestions: base.totalQuestions + progress.questionCount,
      lastCompletedAt: completedAt,
      best: better(prevBest, { score, questionCount: progress.questionCount }),
      perfects,
      attempts: [...base.attempts, attempt].slice(-MAX_STORED_ATTEMPTS),
    },
  };
}

/** 回答を進行状態に加える（純粋関数）。確定済みの問題・順番飛ばしは無視 */
export function addAnswer(p: Progress, a: StoredAnswer): Progress {
  if (a.index !== p.currentIndex || p.answers.some((x) => x.index === a.index)) return p;
  return { ...p, answers: [...p.answers, a] };
}

/** 最後に取り組んだ日時（古い形式の記録にも対応） */
export function lastCompletedAt(r: SetRecord | null): string | null {
  if (!r) return null;
  return r.lastCompletedAt ?? r.attempts[r.attempts.length - 1]?.completedAt ?? null;
}

// ---------------- ブラウザ保存（localStorage） ----------------

export const RECORD_PREFIX = "yq:v1:record:";
export const PROGRESS_PREFIX = "yq:v1:progress:";
const recordKey = (setId: string) => `${RECORD_PREFIX}${setId}`;
const progressKey = (setId: string) => `${PROGRESS_PREFIX}${setId}`;

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false; // プライベートモード・容量不足など
  }
}

// ---------------- 作り直したセットの古い版の記録を消す ----------------
// 問題を作り直したセットは、ここに「この版より前の記録は消す」を書く。
// 各端末で最初に記録を読むときに1回だけ実行される。
export const PRUNE_BELOW: Record<string, number> = {
  "immunology-01a": 3,
  "immunology-01b": 3,
  "immunology-02a": 3,
  "immunology-02b": 3,
  "immunology-03b": 2,
};
const PRUNE_DONE_KEY = "yq:v1:pruned:2027-01-immunology";
const MARKS_STORAGE_KEY = "yq:v1:marks";

/** 指定した版より前の挑戦を取り除き、累計・最高記録・満点回数を残った挑戦から数え直す（純粋関数） */
export function pruneRecord(r: SetRecord, minVersion: number): SetRecord | null {
  const kept = r.attempts.filter((a) => a.version >= minVersion);
  if (kept.length === r.attempts.length && r.attempts.length === r.attemptsCount) return r;
  if (kept.length === 0) return null;
  let totals: Totals = { attemptsCount: 0, totalCorrect: 0, totalQuestions: 0 };
  let best: Best | null = null;
  let perfects = 0;
  const attempts: AttemptRecord[] = [];
  for (const a of kept) {
    const prev = totals;
    const prevBest: Best | null = best;
    perfects += Number(isPerfect(a));
    best = better(best, { score: a.score, questionCount: a.questionCount });
    totals = { attemptsCount: prev.attemptsCount + 1, totalCorrect: prev.totalCorrect + a.score, totalQuestions: prev.totalQuestions + a.questionCount };
    attempts.push({ ...a, prev, prevBest, perfects });
  }
  return { ...totals, lastCompletedAt: kept[kept.length - 1].completedAt, best: best ?? undefined, perfects, attempts };
}

let pruneChecked = false;
/** 古い版の記録を消す（端末ごとに1回だけ） */
export function pruneOldVersions() {
  if (pruneChecked) return;
  pruneChecked = true;
  try {
    if (localStorage.getItem(PRUNE_DONE_KEY)) return;
    for (const [setId, min] of Object.entries(PRUNE_BELOW)) {
      const r = read<SetRecord>(recordKey(setId));
      if (r && Array.isArray(r.attempts)) {
        const next = pruneRecord(r, min);
        if (!next) localStorage.removeItem(recordKey(setId));
        else if (next !== r) write(recordKey(setId), next);
      }
      const p = read<Progress>(progressKey(setId));
      if (p && p.version < min) localStorage.removeItem(progressKey(setId));
    }
    const marks = read<Record<string, unknown>>(MARKS_STORAGE_KEY);
    if (marks) {
      for (const key of Object.keys(marks)) {
        const [setId, v] = key.split("@");
        if (setId in PRUNE_BELOW && Number(v) < PRUNE_BELOW[setId]) delete marks[key];
      }
      write(MARKS_STORAGE_KEY, marks);
    }
    localStorage.setItem(PRUNE_DONE_KEY, "1");
  } catch {
    /* 保存できない環境では何もしない */
  }
}

export const loadRecord = (setId: string) => (pruneOldVersions(), read<SetRecord>(recordKey(setId)));
export const saveRecord = (setId: string, r: SetRecord) => write(recordKey(setId), r);
export const loadProgress = (setId: string) => (pruneOldVersions(), read<Progress>(progressKey(setId)));
export const saveProgress = (p: Progress) => write(progressKey(p.setId), p);
export function clearProgress(setId: string) {
  try {
    localStorage.removeItem(progressKey(setId));
  } catch {
    /* noop */
  }
}

// 保存できない環境でも直後の結果画面は表示できるよう、メモリにも持っておく
const recentAttempts = new Map<string, AttemptRecord>();

/** 挑戦を完了し、記録を保存する（二重に呼ばれても1回分だけ） */
export function completeAndSave(progress: Progress): AttemptRecord {
  const { record, attempt, added } = addCompletedAttempt(loadRecord(progress.setId), progress, new Date().toISOString());
  if (added) saveRecord(progress.setId, record);
  clearProgress(progress.setId);
  recentAttempts.set(attempt.id, attempt);
  return attempt;
}

/** 完了した挑戦を探す（結果画面用） */
export function findAttempt(setId: string, attemptId: string): AttemptRecord | null {
  return loadRecord(setId)?.attempts.find((a) => a.id === attemptId) ?? recentAttempts.get(attemptId) ?? null;
}

export function newAttemptId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

/** この端末の記録をすべて消す（設定などから使う場合用） */
export function clearAllRecords() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith("yq:"))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    /* noop */
  }
}
