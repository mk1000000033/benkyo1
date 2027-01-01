"use client";
// ホームのいちばん上：今日の進みぐあいと、次にやること1つ
import Link from "next/link";
import { useEffect, useState } from "react";
import { loadDailyLog, streak } from "@/lib/daily";
import { GOALS, loadGoal, loadMarks, rankOf, saveGoal, snapshot, weakItems, type SetRef } from "@/lib/progress";
import { loadProgress } from "@/lib/records";

interface Data {
  today: number;
  total: number;
  streak: number;
  weak: number;
  paused: string | null;
}

const R = 42;
const LEN = 2 * Math.PI * R;

export function TodayCard({ sets }: { sets: SetRef[] }) {
  const [d, setD] = useState<Data | null>(null);
  const [goal, setGoal] = useState(0);
  const [edit, setEdit] = useState(false);
  useEffect(() => {
    setGoal(loadGoal());
    const paused = sets.find((s) => {
      const p = loadProgress(s.id);
      return p && p.version === s.version && p.answers.length > 0;
    });
    setD({ ...snapshot(), streak: streak(loadDailyLog(), new Date()), weak: weakItems(sets, loadMarks()).length, paused: paused?.id ?? null });
  }, [sets]);
  if (!d) return <div className="card h-[250px]" aria-hidden />;

  const { rank, next } = rankOf(d.total);
  const left = goal - d.today;
  const ratio = Math.min(1, d.today / goal);
  const action = d.paused
    ? { href: `/quiz/${d.paused}`, label: "▶ 途中のクイズの続き" }
    : d.weak > 0
      ? { href: "/review/all", label: `📂 苦手を解く（${d.weak}問）` }
      : null;

  return (
    <section className="card space-y-4 p-5">
      <div className="flex items-center gap-4">
        <div className="relative h-[104px] w-[104px] shrink-0" role="progressbar" aria-label="今日のノルマ" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.min(d.today, goal)}>
          <svg viewBox="0 0 104 104" className="h-full w-full -rotate-90" aria-hidden>
            <circle cx="52" cy="52" r={R} fill="none" stroke="var(--color-track)" strokeWidth="11" />
            {ratio > 0 && <circle cx="52" cy="52" r={R} fill="none" stroke="var(--color-candy-pink)" strokeWidth="11" strokeLinecap="round" strokeDasharray={`${LEN * ratio} ${LEN}`} />}
          </svg>
          <p className="absolute inset-0 flex flex-col items-center justify-center font-extrabold leading-tight">
            <span className="text-2xl">{d.today}</span>
            <span className="text-xs text-ink-soft">/ {goal}問</span>
          </p>
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-bold text-ink-soft">本日のノルマ</h2>
          <p className="text-xl font-extrabold leading-snug">{left <= 0 ? "達成！🎉" : d.today === 0 ? "まずは1問" : `あと${left}問`}</p>
          <button type="button" aria-expanded={edit} onClick={() => setEdit(!edit)} className="min-h-[40px] text-sm font-bold text-candy-purple-deep">
            {edit ? "とじる ▲" : "ノルマを変える ▼"}
          </button>
        </div>
      </div>

      {edit && (
        <div className="grid grid-cols-4 gap-2" role="group" aria-label="1日のノルマを選ぶ">
          {GOALS.map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={g === goal}
              onClick={() => {
                setGoal(g);
                saveGoal(g);
              }}
              className={`min-h-[44px] rounded-full text-sm font-extrabold ${g === goal ? "bg-candy-purple text-on-accent" : "bg-candy-purple-soft text-candy-purple-deep"}`}
            >
              {g}問
            </button>
          ))}
        </div>
      )}

      {action ? (
        <Link href={action.href} className="btn-pop pop-pink w-full text-lg">
          {action.label}
        </Link>
      ) : (
        <a href="#subjects" className="btn-pop pop-pink w-full text-lg">
          📚 科目をえらぶ
        </a>
      )}

      <p className="flex flex-wrap justify-between gap-x-3 text-sm font-bold">
        <span>🔥 {d.streak}日連続</span>
        <span>
          {rank.emoji} {rank.name}
          {next && <span className="text-ink-soft">（昇進まで{next.min - d.total}問）</span>}
        </span>
      </p>
    </section>
  );
}
