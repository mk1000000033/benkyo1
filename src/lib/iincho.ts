// 委員長のセリフ（結果や時間帯に合わせて選ぶ）

export type Mood = "proud" | "ok" | "worried" | "sleepy";

/** 同じ挑戦なら毎回同じセリフになるよう、文字列から番号を作る */
function pick<T>(list: T[], seed: string): T {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return list[h % list.length];
}

const RESULT: { min: number; mood: Mood; lines: string[] }[] = [
  {
    min: 100,
    mood: "proud",
    lines: [
      "満点。委員会はキミの再試回避を正式に承認する。",
      "全問正解。もはや再試のほうがキミを避けている。",
      "完璧だ。本日の議事録に太字で記録しておく。",
    ],
  },
  {
    min: 80,
    mood: "proud",
    lines: [
      "再試回避率、高め。油断は禁物だが悪くない。",
      "合格圏内と判断する。委員会、満場一致で拍手。",
      "よろしい。この調子なら再試は他人事だ。",
    ],
  },
  {
    min: 60,
    mood: "ok",
    lines: [
      "ぎりぎり回避圏。委員会は経過観察とする。",
      "悪くはない。だが再試の気配がまだ少しする。",
      "あと一押し。まとめを読めば回避率は上がる。",
    ],
  },
  {
    min: 0,
    mood: "worried",
    lines: [
      "…再試の足音が聞こえる。まとめを読むのだ。",
      "委員会より緊急通達：復習を強く推奨する。",
      "大丈夫。ここで間違えた分は本番で取り返せる。もう一回だ。",
    ],
  },
];

/** 結果画面のひとこと（percent：今回の正答率） */
export function resultComment(percent: number, seed: string): { mood: Mood; line: string } {
  const tier = RESULT.find((t) => percent >= t.min)!;
  return { mood: tier.mood, line: pick(tier.lines, seed) };
}

