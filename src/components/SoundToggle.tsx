"use client";
import { useEffect, useState } from "react";
import { isSoundOn, onSoundChange, setSoundOn, sfx } from "@/lib/sound";

export function SoundToggle() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    const sync = () => setOn(isSoundOn());
    sync();
    return onSoundChange(sync);
  }, []);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? "効果音を消す" : "効果音を出す"}
      onClick={() => {
        setSoundOn(!on);
        if (!on) sfx.correct();
      }}
      className="flex h-9 w-9 items-center justify-center rounded-full bg-candy-purple-soft text-base"
    >
      {on ? "🔊" : "🔇"}
    </button>
  );
}
