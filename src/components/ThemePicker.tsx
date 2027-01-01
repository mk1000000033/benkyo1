"use client";
import { useEffect, useRef, useState } from "react";
import { THEMES, applyTheme, currentTheme, type Theme } from "@/lib/theme";

export function ThemePicker() {
  const [theme, setTheme] = useState<Theme>("pop");
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = currentTheme();
    setTheme(t);
    if (t !== "pop") applyTheme(t); // 画面のいちばん上の色もそろえる
  }, []);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-label="色を変える"
        onClick={() => setOpen(!open)}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-candy-purple-soft text-base"
      >
        🎨
      </button>
      {open && (
        <div role="group" aria-label="色をえらぶ" className="absolute right-0 top-11 w-56 animate-pop-in space-y-1 rounded-3xl border-2 border-line bg-paper p-2 shadow-xl">
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={theme === t.id}
              onClick={() => {
                applyTheme(t.id);
                setTheme(t.id);
              }}
              className={`flex min-h-[48px] w-full items-center gap-2 rounded-2xl px-3 text-left text-sm font-extrabold ${theme === t.id ? "bg-candy-purple-soft text-candy-purple-deep" : ""}`}
            >
              <span aria-hidden>{t.emoji}</span>
              <span className="min-w-0 flex-1">{t.name}</span>
              <span className="flex" aria-hidden>
                {t.swatch.map((c) => (
                  <span key={c} className="-ml-1.5 h-5 w-5 rounded-full border-2 border-line" style={{ background: c }} />
                ))}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
