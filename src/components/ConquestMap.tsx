"use client";
// 科目別の攻略マップ。地点をタップすると、一覧のそのフォルダへ移動する
import { useEffect, useMemo, useState } from "react";
import { IinchoAvatar } from "@/components/Iincho";
import { mapSpots } from "@/lib/map";
import { loadMarks, type Marks } from "@/lib/progress";
import { loadRecord, perfectsOf } from "@/lib/records";
import { Twinkles } from "@/components/Shiny";
import type { QuizSetSummary } from "@/lib/quiz-types";

const X = [20, 50, 80, 50]; // 横の位置（%）。くねくね曲がる道になる
const ROW = 136;
const TOP = 60;
const SCENERY = ["🌲", "🍄", "⛰️", "🧪", "🌳", "💊", "🏕️", "📚"]; // 道のわきの飾り

export function ConquestMap({ sets, onPick }: { sets: QuizSetSummary[]; onPick: (folder: string | null) => void }) {
  const [marks, setMarks] = useState<Marks | null>(null);
  useEffect(() => setMarks(loadMarks()), []);
  const spots = useMemo(() => (marks ? mapSpots(sets, marks, Object.fromEntries(sets.map((s) => [s.id, perfectsOf(loadRecord(s.id))]))) : []), [sets, marks]);
  if (!marks || spots.length === 0) return null;

  const done = spots.reduce((s, x) => s + x.done, 0);
  const total = spots.reduce((s, x) => s + x.total, 0);
  const next = spots.findIndex((s) => s.done < s.total); // いまいる場所＝まだ制覇していない最初の地点
  const at = (i: number) => ({ x: i === spots.length ? 50 : X[i % X.length], y: TOP + i * ROW });
  const height = TOP + spots.length * ROW + 76;

  return (
    <section className="card overflow-hidden p-4">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-extrabold">🗺️ 攻略マップ</h2>
        <p className="text-sm font-extrabold text-candy-purple-deep">👑 {done} / {total}問</p>
      </div>
      <p className="mt-1 text-xs font-bold text-ink-soft">輪が1周すると制覇（全問を1回以上正解）。赤い数字は、まちがえたままの問題の数です。満点を3回取ると 💎 になります。</p>

      <div className="relative -mx-4 -mb-4 mt-3 bg-gradient-to-b from-candy-mint-soft to-candy-sky-soft" style={{ height }}>
        <div aria-hidden>
          {spots.map((s, i) => (
            <span key={s.key} className="absolute -translate-x-1/2 text-3xl opacity-60" style={{ left: `${at(i).x === 50 ? (i % 4 === 1 ? 12 : 88) : 100 - at(i).x + (at(i).x < 50 ? 6 : -6)}%`, top: at(i).y - 4 }}>
              {SCENERY[i % SCENERY.length]}
            </span>
          ))}
        </div>
        <svg aria-hidden className="absolute inset-0 h-full w-full" viewBox={`0 0 100 ${height}`} preserveAspectRatio="none">
          {spots.map((s, i) => {
            const a = at(i);
            const b = at(i + 1);
            const clear = s.done >= s.total;
            return (
              <path
                key={s.key}
                d={`M${a.x} ${a.y} C${a.x} ${a.y + ROW * 0.6} ${b.x} ${b.y - ROW * 0.6} ${b.x} ${b.y}`}
                fill="none"
                stroke={clear ? "var(--color-candy-yellow)" : "var(--color-road)"}
                strokeWidth={8}
                strokeLinecap="round"
                strokeDasharray={clear ? undefined : "2 14"}
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
        </svg>

        <ol>
          {spots.map((s, i) => {
            const pct = s.total ? Math.floor((s.done / s.total) * 100) : 0;
            const { x, y } = at(i);
            return (
              <li key={s.key} className="absolute w-[116px] -translate-x-1/2 text-center" style={{ left: `${x}%`, top: y - 34 }}>
                <button type="button" onClick={() => onPick(s.folder)} className="block w-full active:scale-95" aria-label={`${s.label}：${s.total}問中${s.done}問 制覇${s.shiny ? "、殿堂入り" : ""}${s.weak ? `、苦手${s.weak}問` : ""}`}>
                  <span className="relative mx-auto flex h-[68px] w-[68px] items-center justify-center rounded-full" style={{ background: s.shiny ? "conic-gradient(#ff6fae, #ffc93c, #3fd6a4, #4cb8ff, #9b7bff, #ff6fae)" : `conic-gradient(var(--color-candy-yellow) ${pct}%, var(--color-line-strong) 0)` }}>
                    {s.shiny && <Twinkles />}
                    <span className={`flex h-[54px] w-[54px] items-center justify-center rounded-full font-extrabold ${pct === 100 ? "bg-candy-yellow-soft text-2xl" : pct > 0 ? "bg-paper text-candy-purple-deep" : "bg-tint text-ink-soft"}`}>
                      {s.shiny ? "💎" : pct === 100 ? "👑" : pct > 0 || s.done > 0 ? `${pct}%` : "未踏"}
                    </span>
                    {s.weak > 0 && (
                      <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-oops-deep px-1 text-xs font-extrabold text-on-accent">{s.weak}</span>
                    )}
                    {i === next && (
                      <span className={`absolute top-3 animate-pop-in ${x > 50 ? "right-full mr-1" : "left-full ml-1"}`}>
                        <IinchoAvatar mood="ok" size={40} />
                      </span>
                    )}
                  </span>
                  <span className="mt-1 block rounded-lg bg-paper/90 px-1 py-0.5">
                    <span className="line-clamp-2 text-xs font-extrabold leading-tight">{s.label}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="absolute left-1/2 w-40 -translate-x-1/2 text-center" style={{ top: at(spots.length).y - 26 }}>
          <span className={`block text-5xl ${next === -1 ? "" : "opacity-40 grayscale"}`} aria-hidden>🏯</span>
          <span className="block text-sm font-extrabold">{next === -1 ? "再試回避城、落城！" : "再試回避城"}</span>
        </div>
      </div>
    </section>
  );
}
