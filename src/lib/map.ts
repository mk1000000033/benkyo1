// 科目別の攻略マップ：フォルダ（少ない科目は問題セット）を順番に並べた地点を作る
import { ARCHIVE_MARK, titleInGroup } from "./groups";
import { conquered, weakItems, type Marks } from "./progress";
import { PERFECT_GOAL } from "./records";
import type { QuizSetSummary } from "./quiz-types";

export interface Spot {
  key: string;
  label: string;
  /** 一覧で開くフォルダ名（null は「その他」） */
  folder: string | null;
  done: number;
  total: number;
  weak: number;
  /** 全セットが殿堂入り（満点3回） */
  shiny: boolean;
}

/** フォルダがこれより少ない科目では、問題セットを1地点にする */
const MIN_FOLDERS = 4;

export function mapSpots(sets: QuizSetSummary[], marks: Marks, perfects: Record<string, number> = {}): Spot[] {
  const live = sets.filter((s) => !s.group?.startsWith(ARCHIVE_MARK));
  const folders = [...new Set(live.map((s) => s.group))].sort((a, b) =>
    a === null ? 1 : b === null ? -1 : a.localeCompare(b, "ja", { numeric: true }),
  );
  const spot = (key: string, label: string, folder: string | null, own: QuizSetSummary[]): Spot => ({
    key, label, folder, ...conquered(own, marks), weak: weakItems(own, marks).length,
    shiny: own.every((s) => (perfects[s.id] ?? 0) >= PERFECT_GOAL),
  });
  if (folders.length >= MIN_FOLDERS) return folders.map((f) => spot(f ?? "", f ?? "その他", f, live.filter((s) => s.group === f)));
  return folders.flatMap((f) => live.filter((s) => s.group === f).map((s) => spot(s.id, titleInGroup(s.title, s.group), f, [s])));
}
