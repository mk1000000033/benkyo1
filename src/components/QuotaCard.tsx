"use client";
// ホームの「本日のノルマ」：今日解いた数・連続日数・役職
import { useEffect, useState } from "react";
import { loadDailyLog, streak } from "@/lib/daily";
import { GOALS, loadGoal, rankOf, saveGoal, snapshot } from "@/lib/progress";
import { ProgressBar } from "@/components/ui";

export function QuotaCard() {
  const [d, setD] = useState<{ today: number; total: number; streak: number } | null>(null);
  const [goal, setGoal] = useState(0);
  useEffect(() => {
    setGoal(loadGoal());
    setD({ ...snapshot(), streak: streak(loadDailyLog(), new Date()) });
  }, []);
  if (!d) return <div className="card h-[188px]" aria-hidden />;
  const { rank, next } = rankOf(d.total);
  const left = goal - d.today;
  return (
    <section className="card space-y-3 p-5">
      <div className="flex items-end justify-between gap-2">
        <h2 className="font-extrabold">📋 本日のノルマ</h2>
        <p className="font-extrabold text-candy-pink-deep">
          <span className="text-2xl">{d.today}</span> / {goal}問
        </p>
      </div>
      <ProgressBar value={Math.min(d.today, goal)} max={goal} label="今日解いた問題数" />
      <p className="text-sm font-bold text-ink-soft">
        {left <= 0 ? "🎉 ノルマ達成！委員会はキミの帰宅を許可する。" : d.today === 0 ? "まずは1問。委員会はいつでも開いている。" : `あと${left}問で達成！`}
      </p>
      <div className="flex items-center gap-2" role="group" aria-label="1日のノルマを選ぶ">
        {GOALS.map((g) => (
          <button
            key={g}
            type="button"
            aria-pressed={g === goal}
            onClick={() => {
              setGoal(g);
              saveGoal(g);
            }}
            className={`min-h-[40px] flex-1 rounded-full text-sm font-extrabold ${g === goal ? "bg-candy-purple text-white" : "bg-candy-purple-soft text-candy-purple-deep"}`}
          >
            {g}問
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 text-center">
        <div className="rounded-2xl bg-candy-yellow-soft p-2">
          <p className="text-xs font-bold text-ink-soft">連続</p>
          <p className="font-extrabold text-candy-yellow-deep">🔥 {d.streak}日</p>
        </div>
        <div className="rounded-2xl bg-candy-mint-soft p-2">
          <p className="text-xs font-bold text-ink-soft">{next ? `昇進まで あと${next.min - d.total}問` : "最高位"}</p>
          <p className="font-extrabold text-candy-mint-deep">
            {rank.emoji} {rank.name}
          </p>
        </div>
      </div>
    </section>
  );
}
