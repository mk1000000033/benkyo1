"use client";
// 苦手だけ再審議：最後にまちがえた問題から最大10問。正解すると「解決済み」になり、一覧から外れる
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AnswerPanel, toView } from "@/components/AnswerPanel";
import { IinchoSays } from "@/components/Iincho";
import { QuestionBody, TYPE_LABEL } from "@/components/QuestionBody";
import { Confetti, ErrorBox, LoadingScreen, ProgressBar } from "@/components/ui";
import { gradeAnswer } from "@/lib/grade";
import { currentCombo, loadMarks, recordAnswer, snapshot, weakItems, type SetRef } from "@/lib/progress";
import { SKIP_ANSWER, type AnswerValue, type Question, type QuizSetFile } from "@/lib/quiz-types";
import type { StoredAnswer } from "@/lib/records";
import { shuffle } from "@/lib/shuffle";
import { playAnswerSound, sfx } from "@/lib/sound";

const ROUND = 10;

interface Item {
  set: QuizSetFile;
  index: number;
  q: Question;
}

async function fetchSet(id: string): Promise<QuizSetFile> {
  const res = await fetch(`/api/quiz/${id}`);
  if (!res.ok) throw new Error(String(res.status));
  return (await res.json()) as QuizSetFile;
}

export function ReviewPlayer({ title, backHref, sets }: { title: string; backHref: string; sets: SetRef[] }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<StoredAnswer[]>([]);
  const [selected, setSelected] = useState<AnswerValue | null>(null);
  const [bonus, setBonus] = useState<string[]>([]);

  const start = useCallback(async () => {
    setItems(null);
    setFailed(false);
    setIdx(0);
    setAnswers([]);
    setSelected(null);
    setBonus([]);
    snapshot(); // 回答を足す前に、これまでの分の補完をすませておく
    const picked = shuffle(weakItems(sets, loadMarks())).slice(0, ROUND);
    try {
      const loaded = await Promise.all([...new Set(picked.map((w) => w.setId))].map(fetchSet));
      const byId = new Map(loaded.map((s) => [s.id, s]));
      setItems(
        picked.flatMap((w) => {
          const set = byId.get(w.setId);
          const q = set?.questions[w.index];
          return set && q ? [{ set, index: w.index, q }] : [];
        }),
      );
    } catch {
      setFailed(true);
    }
  }, [sets]);

  useEffect(() => {
    void start();
  }, [start]);

  if (failed) return <ErrorBox message="問題を読み込めませんでした。電波のよいところでもう一度ためしてね。" onRetry={() => void start()} />;
  if (!items) return <LoadingScreen message="苦手な問題を招集中…" />;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-md space-y-5">
        <IinchoSays mood="proud" line="再審議すべき議案はない。じつに平和だ。" />
        <p className="card p-5 text-center text-sm font-bold text-ink-soft">クイズでまちがえた問題が、ここに集まります。</p>
        <Link href={backHref} className="btn-pop pop-purple w-full">
          ◀ もどる
        </Link>
      </div>
    );
  }

  const solved = answers.filter((a) => a.isCorrect).length;

  if (idx >= items.length) {
    const left = weakItems(sets, loadMarks()).length;
    return (
      <div className="mx-auto max-w-md space-y-5">
        {solved > 0 && <Confetti />}
        <section className="card animate-pop-in p-6 text-center">
          <p className="text-sm font-extrabold text-ink-soft">再審議の結果</p>
          <p className="mt-1 text-5xl font-extrabold text-candy-mint-deep">{solved}問 解決</p>
          <p className="mt-2 font-bold text-ink-soft">{left > 0 ? `${title}の苦手は のこり${left}問` : `${title}の苦手は ゼロになりました！`}</p>
        </section>
        <IinchoSays
          mood={left === 0 ? "proud" : solved * 2 >= items.length ? "ok" : "worried"}
          line={left === 0 ? "全議案、解決。委員会は本日これにて解散とする。" : solved * 2 >= items.length ? "順調に議案が片付いている。次の会議も期待している。" : "継続審議とする。解説を読んだ今が、いちばん覚えやすい。"}
        />
        {left > 0 && (
          <button className="btn-pop pop-pink w-full text-lg" onClick={() => void start()}>
            🔁 続けて再審議する
          </button>
        )}
        <Link href={backHref} className="btn-pop pop-white w-full">
          ◀ もどる
        </Link>
      </div>
    );
  }

  const { set, index, q } = items[idx];
  const mine = answers[idx];
  const last = idx === items.length - 1;
  const type = TYPE_LABEL[q.type];

  function answer(value: AnswerValue, isCorrect: boolean) {
    if (mine) return;
    const next = [...answers, { index: idx, answer: value, isCorrect }];
    setAnswers(next);
    const news = recordAnswer({ subjectId: set.subjectId, setId: set.id, version: set.version, index }, isCorrect);
    setBonus(news);
    playAnswerSound(isCorrect, currentCombo(next), news.length > 0);
  }

  function submit() {
    if (selected === null) return;
    const isCorrect = gradeAnswer(q, selected);
    if (isCorrect !== null) answer(selected, isCorrect);
  }

  function goNext() {
    if (last) sfx.finish(solved / items!.length);
    setIdx(idx + 1);
    setSelected(null);
    setBonus([]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <div className="flex items-center justify-between gap-2">
        <Link href={backHref} className="shrink-0 whitespace-nowrap text-sm font-bold text-ink-soft">
          ✕ やめる
        </Link>
        <p className="min-w-0 truncate text-right text-xs font-bold text-ink-soft">{set.title}</p>
      </div>
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-candy-pink px-4 py-1 text-lg font-extrabold text-on-accent">
          📂 再審議 {idx + 1}
          <span className="text-sm opacity-80"> / {items.length}</span>
        </span>
        <span className="rounded-full bg-candy-mint-soft px-4 py-1 font-extrabold text-candy-mint-deep">✅ 解決 {solved}</span>
      </div>
      <ProgressBar value={answers.length} max={items.length} label="回答した問題数" />

      <section key={idx} className="card relative animate-pop-in p-5">
        <span className={`mb-3 inline-block rounded-full px-3 py-0.5 text-xs font-extrabold ${type.cls}`}>{type.text}</span>
        <QuestionBody
          q={toView(q)}
          selected={selected}
          reveal={mine ? { answer: mine.answer, correctAnswer: q.answer } : null}
          onSelect={mine ? undefined : (v) => { sfx.tap(); setSelected(v); }}
        />
      </section>

      {!mine ? (
        <div className="space-y-2">
          <button className="btn-pop pop-pink w-full text-lg" disabled={selected === null} onClick={submit}>
            {selected === null ? "答えを選んでね" : "これで回答する！"}
          </button>
          <button
            type="button"
            onClick={() => answer(SKIP_ANSWER, false)}
            className="w-full rounded-2xl border-2 border-dashed border-line-strong bg-paper/70 py-3 text-sm font-extrabold text-ink-soft active:scale-[0.98]"
          >
            🤔 わからない…答えを見る（不正解になります）
          </button>
        </div>
      ) : (
        <AnswerPanel q={q} mine={mine} seed={idx} combo={currentCombo(answers)} bonus={bonus} nextLabel={last ? "📋 結果を見る" : "次の議案へ ▶"} last={last} onNext={goNext} />
      )}
      {bonus.length > 0 && <Confetti count={28} />}
    </div>
  );
}
