// 満点の回数スタンプと、満点3回（殿堂入り）のキラキラ
import type { CSSProperties } from "react";
import { PERFECT_GOAL } from "@/lib/records";

const SPOTS: [number, number, number, number][] = [
  // 左(%)・上(%)・大きさ(px)・遅れ(秒)
  [4, 12, 18, 0], [92, 8, 22, 0.5], [78, 30, 13, 1.1], [14, 56, 14, 1.5], [95, 62, 16, 0.9], [48, 5, 13, 1.8], [60, 92, 18, 0.3], [6, 90, 20, 1.2],
];

/** カードの上でまたたく星（親に relative が必要） */
export function Twinkles() {
  return (
    <span aria-hidden className="motion-decor pointer-events-none absolute inset-0 z-10">
      {SPOTS.map(([x, y, size, delay]) => (
        <span key={`${x}-${y}`} className="twinkle" style={{ left: `${x}%`, top: `${y}%`, fontSize: size, animationDelay: `${delay}s` } as CSSProperties}>
          ✨
        </span>
      ))}
    </span>
  );
}

/** 満点スタンプ（3つたまると殿堂入り） */
export function PerfectStamps({ count, animateLast = false }: { count: number; animateLast?: boolean }) {
  const left = PERFECT_GOAL - count;
  return (
    <div className="flex items-center justify-center gap-3">
      <span className="flex gap-1" role="img" aria-label={`満点 ${count}回`}>
        {Array.from({ length: PERFECT_GOAL }, (_, i) =>
          i < count ? (
            <span key={i} className={`flex h-9 w-9 items-center justify-center text-3xl ${animateLast && i === Math.min(count, PERFECT_GOAL) - 1 ? "animate-pop-in" : ""}`}>
              💮
            </span>
          ) : (
            <span key={i} className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-dashed border-line-strong bg-paper text-xs font-extrabold text-ink-soft">
              {i + 1}
            </span>
          ),
        )}
      </span>
      <span className="text-left text-xs font-extrabold leading-snug text-ink-soft">
        {left > 0 ? (count === 0 ? "満点3回で殿堂入り" : `あと${left}回満点で殿堂入り`) : `💎 殿堂入り（満点${count}回）`}
      </span>
    </div>
  );
}
