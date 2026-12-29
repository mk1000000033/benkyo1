"use client";
import { useState } from "react";
import { copyText } from "@/lib/share";

/** 間違えた問題の文章をコピーするボタン（コピーできない端末では、文章を出して手でコピーしてもらう） */
export function AskAiButton({ text, count }: { text: string; count: number }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  return (
    <section className="card space-y-2 p-4 text-center">
      <button
        type="button"
        className="btn-pop pop-sky w-full"
        onClick={async () => {
          const ok = await copyText(text);
          setState(ok ? "copied" : "failed");
          if (ok) setTimeout(() => setState("idle"), 4000);
        }}
      >
        {state === "copied" ? "✓ コピーしました！" : `🤖 間違えた問題をAIに聞く（${count}問）`}
      </button>
      <p className="text-xs font-bold text-ink-soft" role="status">
        {state === "copied"
          ? "ChatGPTやClaudeなどを開いて、そのまま貼り付けてね。"
          : state === "failed"
            ? "自動でコピーできませんでした。下の文を長押しして、全部選んでコピーしてね。"
            : "問題・自分の答え・正解・解説をまとめてコピーします。"}
      </p>
      {state === "failed" && <textarea readOnly value={text} rows={8} aria-label="AIに貼る文章" onFocus={(e) => e.currentTarget.select()} className="w-full rounded-2xl border-2 border-[#ece6f8] p-3 text-left" />}
    </section>
  );
}
