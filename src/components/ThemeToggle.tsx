"use client";
import { useEffect, useState } from "react";
import { applyTheme, currentTheme, type Theme } from "@/lib/theme";

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("pop");
  useEffect(() => {
    const t = currentTheme();
    setTheme(t);
    if (t === "night") applyTheme(t); // 上のバーの色もそろえる
  }, []);
  const next: Theme = theme === "night" ? "pop" : "night";
  return (
    <button
      type="button"
      aria-label={next === "night" ? "夜の自習室の色にする" : "ポップな色にする"}
      onClick={() => {
        applyTheme(next);
        setTheme(next);
      }}
      className="flex h-9 w-9 items-center justify-center rounded-full bg-candy-purple-soft text-base"
    >
      {next === "night" ? "🌙" : "☀️"}
    </button>
  );
}
