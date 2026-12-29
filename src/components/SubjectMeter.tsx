"use client";
// ホームの科目カード：解いた問題数と「制覇」（1回でも正解した問題）の割合
import { useEffect, useState } from "react";
import { conquered, loadAllRecords, loadSubjectLog, subjectTotal, type SetRef } from "@/lib/progress";

export function SubjectMeter({ subjectId, sets }: { subjectId: string; sets: SetRef[] }) {
  const [d, setD] = useState<{ answered: number; done: number; total: number } | null>(null);
  useEffect(() => {
    setD({ answered: subjectTotal(loadSubjectLog(), subjectId).answered, ...conquered(sets, loadAllRecords()) });
  }, [subjectId, sets]);
  const pct = d?.total ? (d.done / d.total) * 100 : 0;
  return (
    <div className="mt-1 min-h-[44px]">
      {d && (
        <>
          <p className="text-xs font-bold text-ink-soft">
            <span className="block">✏️ 解いた {d.answered}問</span>
            <span className="block">👑 制覇 {d.done}/{d.total}</span>
          </p>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#f1ecfb]" role="progressbar" aria-label="制覇した問題" aria-valuemin={0} aria-valuemax={d.total} aria-valuenow={d.done}>
            <div className="h-full rounded-full bg-candy-yellow" style={{ width: `${pct}%` }} />
          </div>
        </>
      )}
    </div>
  );
}
