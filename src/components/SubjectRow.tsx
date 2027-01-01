"use client";
// ホームの科目（1行）：制覇の割合と、試験までの日数
import Link from "next/link";
import { useEffect, useState } from "react";
import { EXAMS_EVENT, conquered, daysUntil, loadExams, loadMarks, type SetRef } from "@/lib/progress";

interface Props {
  id: string;
  name: string;
  emoji: string;
  setCount: number;
  isSample: boolean;
  sets: SetRef[];
}

export function SubjectRow({ id, name, emoji, setCount, isSample, sets }: Props) {
  const [d, setD] = useState<{ done: number; total: number; days: number | null } | null>(null);
  useEffect(() => {
    const load = () => {
      const exam = loadExams()[id];
      const days = exam ? daysUntil(exam.date, new Date()) : -1;
      setD({ ...conquered(sets, loadMarks()), days: days >= 0 ? days : null });
    };
    load();
    window.addEventListener(EXAMS_EVENT, load);
    return () => window.removeEventListener(EXAMS_EVENT, load);
  }, [id, sets]);

  if (setCount === 0) {
    return (
      <p className="flex min-h-[64px] items-center gap-3 px-4 py-3 text-ink-soft">
        <span className="text-2xl opacity-60" aria-hidden>{emoji}</span>
        <span className="min-w-0 flex-1 font-bold">{name}</span>
        <span className="text-xs font-bold">準備中</span>
      </p>
    );
  }
  const pct = d?.total ? Math.floor((d.done / d.total) * 100) : 0;
  return (
    <Link href={`/subjects/${id}`} className="flex min-h-[72px] items-center gap-3 px-4 py-3 active:bg-tint">
      <span className="text-2xl" aria-hidden>{emoji}</span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="min-w-0 font-extrabold">{name}{isSample && "（確認用）"}</span>
          {d?.days != null && <span className="shrink-0 text-xs font-extrabold text-candy-pink-deep">{d.days === 0 ? "試験 今日！" : `試験まで${d.days}日`}</span>}
        </span>
        <span className="mt-1.5 flex items-center gap-2">
          <span className="h-2 flex-1 overflow-hidden rounded-full bg-track" aria-hidden>
            <span className="block h-full rounded-full bg-candy-yellow" style={{ width: `${pct}%` }} />
          </span>
          <span className="w-[6.5em] shrink-0 text-right text-xs font-bold text-ink-soft">{d ? `制覇 ${d.done}/${d.total}` : "…"}</span>
        </span>
      </span>
      <span className="font-extrabold text-ink-soft" aria-hidden>▶</span>
    </Link>
  );
}
