"use client";
// 回答したあとの正誤・解説（クイズと「苦手だけ再審議」で共通）
import { RichText } from "@/components/RichText";
import { StarBurst } from "@/components/ui";
import { answerLabel } from "@/components/QuestionBody";
import { SKIP_ANSWER, type AnswerValue, type Question } from "@/lib/quiz-types";

const PRAISE = ["せいかい！すごい！", "ナイス！その調子✨", "かんぺき！", "やったね！正解！", "さすが！🎉"];
const CHEER = [
  "おしい！解説でしっかり確認しよう",
  "ドンマイ！ここで覚えれば本番はバッチリ",
  "惜しい！次はきっと正解できるよ",
  "大丈夫！まちがえた問題こそ伸びしろ🌱",
];

export function toView(q: Question) {
  return { type: q.type, prompt: q.prompt, options: q.type === "truefalse" ? null : q.options, image: q.image ?? null, blanks: q.type === "fill" ? q.blanks ?? null : null };
}

interface Props {
  q: Question;
  mine: { answer: AnswerValue; isCorrect: boolean };
  /** ほめ言葉・はげましを選ぶ番号 */
  seed: number;
  combo: number;
  bonus: string[];
  nextLabel: string;
  last: boolean;
  onNext: () => void;
}

export function AnswerPanel({ q, mine, seed, combo, bonus, nextLabel, last, onNext }: Props) {
  return (
    <section
      className={`card relative overflow-hidden p-5 ${mine.isCorrect ? "animate-pop-in border-candy-mint bg-candy-mint-soft/50" : "animate-wiggle border-oops/50 bg-oops-soft"}`}
      aria-live="polite"
    >
      {mine.isCorrect && <StarBurst />}
      <p className={`relative text-2xl font-extrabold ${mine.isCorrect ? "text-candy-mint-deep" : "text-oops-deep"}`}>
        {mine.isCorrect ? `⭕ ${PRAISE[seed % PRAISE.length]}` : `🌱 ${CHEER[seed % CHEER.length]}`}
      </p>
      {mine.isCorrect && combo >= 3 && <p className="relative mt-1 font-extrabold text-candy-yellow-deep">🔥 {combo}問連続正解！</p>}
      {bonus.map((b) => (
        <p key={b} className="relative mt-2 animate-pop-in rounded-2xl bg-candy-yellow-soft px-4 py-2 text-center font-extrabold text-candy-yellow-deep">
          {b}
        </p>
      ))}
      {mine.answer === SKIP_ANSWER && <p className="relative mt-1 text-sm font-bold text-ink-soft">答えを見たので、この問題は不正解として記録したよ。次はいける！</p>}
      {!mine.isCorrect && (
        <p className="relative mt-2 font-bold">
          正解は <span className="rounded-lg bg-white px-2 py-0.5 text-candy-mint-deep">{answerLabel(toView(q), q.answer)}</span>
        </p>
      )}
      <div className="relative mt-4 rounded-2xl bg-white p-4">
        <p className="text-sm font-extrabold text-candy-purple-deep">💡 解説</p>
        <p className="mt-1 whitespace-pre-wrap leading-relaxed"><RichText text={q.explanation} /></p>
        {q.sourcePage && <p className="mt-2 text-xs font-bold text-ink-soft">📄 授業資料：{q.sourcePage}</p>}
      </div>
      <button className={`btn-pop ${last ? "pop-purple" : "pop-sky"} relative mt-4 w-full text-lg`} onClick={onNext}>
        {nextLabel}
      </button>
    </section>
  );
}
