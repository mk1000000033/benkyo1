"use client";
import type { SubjectColor } from "@content/subjects";
import { formatPercent } from "@/lib/stats";
import { conquered, subjectTotal, type SetRef, type SubjectLog } from "@/lib/progress";
import type { SetRecord } from "@/lib/records";

export interface SubjectInfo {
  id: string;
  name: string;
  emoji: string;
  color: SubjectColor;
  sets: SetRef[];
}

const BAR: Record<SubjectColor, string> = {
  pink: "bg-candy-pink",
  sky: "bg-candy-sky",
  purple: "bg-candy-purple",
  yellow: "bg-candy-yellow",
  mint: "bg-candy-mint",
};

/** 教科ごとの解いた問題数（選んだ期間と、これまでの合計） */
export function SubjectStats({ subjects, log, records, dates, days }: { subjects: SubjectInfo[]; log: SubjectLog; records: Map<string, SetRecord>; dates: string[]; days: number }) {
  const rows = subjects.map((s) => ({ ...s, period: subjectTotal(log, s.id, dates), all: subjectTotal(log, s.id), own: conquered(s.sets, records) }));
  const max = Math.max(1, ...rows.map((r) => r.period.answered));
  return (
    <section className="card p-4">
      <h2 className="font-extrabold">📚 教科ごと</h2>
      <p className="text-xs font-bold text-ink-soft">棒は直近{days}日に解いた問題数</p>
      <ul className="mt-3 space-y-4">
        {rows.map((r) => (
          <li key={r.id}>
            <div className="flex items-baseline justify-between gap-2">
              <span className="min-w-0 truncate font-extrabold">
                {r.emoji} {r.name}
              </span>
              <span className="shrink-0 font-extrabold">{r.period.answered}問</span>
            </div>
            <div className="mt-1 h-3 overflow-hidden rounded-full bg-[#f1ecfb]" aria-hidden>
              <div className={`h-full rounded-full ${BAR[r.color]}`} style={{ width: `${(r.period.answered / max) * 100}%` }} />
            </div>
            <p className="mt-1 text-xs font-bold text-ink-soft">
              合計 {r.all.answered}問・正答率 {r.all.answered ? `${formatPercent(r.all.correct, r.all.answered)}%` : "—"}・👑 制覇 {r.own.done}/{r.own.total}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink-soft">👑 制覇＝1回でも正解したことのある問題</p>
    </section>
  );
}
