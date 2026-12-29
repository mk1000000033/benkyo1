"use client";
// 「苦手だけ再審議」への入口。まちがえたままの問題があるときだけ出す
import Link from "next/link";
import { useEffect, useState } from "react";
import { loadMarks, weakItems, type SetRef } from "@/lib/progress";

export function ReviewCard({ subjectId, sets }: { subjectId: string; sets: SetRef[] }) {
  const [n, setN] = useState(0);
  useEffect(() => setN(weakItems(sets, loadMarks()).length), [sets]);
  if (n === 0) return null;
  return (
    <Link href={`/review/${subjectId}`} className="card flex items-center gap-3 p-4 active:scale-[0.99]">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-candy-pink-soft text-2xl" aria-hidden>📂</span>
      <span className="min-w-0 flex-1">
        <span className="block font-extrabold">苦手だけ再審議</span>
        <span className="block text-xs font-bold text-ink-soft">まちがえたままの問題 {n}問</span>
      </span>
      <span className="font-extrabold text-candy-pink" aria-hidden>▶</span>
    </Link>
  );
}
