// 「間違えた問題をAIに聞く」でコピーする文章を作る
import { BLANK_TOKEN, type FillBlank, type QuestionImage, type QuestionType, type QuizOption } from "./quiz-types";

export interface AskItem {
  type: QuestionType;
  prompt: string;
  options: QuizOption[] | null;
  blanks: FillBlank[] | null;
  image: QuestionImage | null;
  /** 表示用の文字にした回答 */
  mine: string;
  correct: string;
  explanation: string;
}

const NUM = ["①", "②", "③", "④", "⑤", "⑥"];
const plain = (s: string) => s.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/==([^=]+)==/g, "$1").trim();
const list = (o: QuizOption[]) => o.map((x) => x.text).join(" / ");

function block(q: AskItem, i: number): string {
  const multi = !!q.blanks && q.blanks.length > 1;
  let n = 0;
  const prompt = plain(q.prompt.split(BLANK_TOKEN).reduce((a, b) => `${a}（${multi ? NUM[n++] : "　　"}）${b}`));
  const lines = [`【問題${i + 1}】${q.type === "truefalse" ? "（○×問題）" : ""}`, prompt];
  if (q.image) lines.push(`※この問題には画像があります：${q.image.alt}`);
  if (multi) q.blanks!.forEach((b, k) => lines.push(`${NUM[k]}の選択肢：${list(b.options)}`));
  else if (q.type !== "truefalse" && q.options) lines.push(`選択肢：${list(q.options)}`);
  lines.push(`私の答え：${q.mine}`, `正解：${q.correct}`, `解説：${plain(q.explanation)}`);
  return lines.join("\n");
}

export function askAiText(subject: string, title: string, items: AskItem[]): string {
  return [
    `私は薬学部の学生です。「${subject}」の「${title}」の問題を解いて、次の${items.length}問を間違えました。`,
    `1問ずつ、次のことをわかりやすく教えてください。
・なぜその答えになるのか
・私の答えのどこが違うのか
・覚え方のコツ
最後に、同じ知識を確認できる練習問題を3問出してください（答えは私が解いてから教えてください）。
正解や解説がおかしいと思ったら、それも指摘してください。`,
    ...items.map(block),
  ].join("\n\n");
}
