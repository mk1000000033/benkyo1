"use client";
// 画面下のタブ。解いている途中は、押しまちがいを防ぐために出さない
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", emoji: "🏠", label: "ホーム" },
  { href: "/review/all", emoji: "📂", label: "苦手" },
  { href: "/stats", emoji: "📊", label: "記録" },
];

export function TabBar() {
  const path = usePathname();
  const solving = path.startsWith("/review/") || (path.startsWith("/quiz/") && !path.includes("/result/"));
  if (solving) return null;
  const active = path === "/stats" ? "/stats" : "/";
  return (
    <nav aria-label="メニュー" className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-line bg-paper pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto flex max-w-3xl">
        {TABS.map((t) => (
          <li key={t.href} className="flex-1">
            <Link
              href={t.href}
              aria-current={active === t.href ? "page" : undefined}
              className={`flex min-h-[56px] flex-col items-center justify-center text-xs font-extrabold ${active === t.href ? "text-candy-pink-deep" : "text-ink-soft"}`}
            >
              <span className="text-xl leading-tight" aria-hidden>{t.emoji}</span>
              {t.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
