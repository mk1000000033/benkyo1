import Link from "next/link";
import { SoundToggle } from "@/components/SoundToggle";
import { ThemePicker } from "@/components/ThemePicker";

export function AppHeader() {
  return (
    <header className="safe-top sticky top-0 z-30 border-b-2 border-candy-purple-soft/60 bg-paper/85 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-2.5">
        <Link href="/" className="flex items-center gap-1 text-base font-extrabold" aria-label="ホームへ">
          <span aria-hidden>🛡️</span>
          <span>
            再試<span className="text-accent">回避</span>委員会
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <SoundToggle />
          <ThemePicker />
        </div>
      </div>
    </header>
  );
}
