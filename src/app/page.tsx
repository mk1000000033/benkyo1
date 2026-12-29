import { listActiveSummaries, listSubjectsWithCounts } from "@/lib/quiz-registry";
import { HomeView } from "./HomeView";

export default function HomePage() {
  // 科目と問題セット数（正答を含まないメタ情報だけを渡す）
  const summaries = listActiveSummaries();
  const subjects = listSubjectsWithCounts().map(({ id, name, emoji, color, isSample, setCount }) => ({
    id,
    name,
    emoji,
    color,
    isSample: !!isSample,
    setCount,
    sets: summaries.filter((x) => x.subjectId === id).map((x) => ({ id: x.id, version: x.version, questionCount: x.questionCount })),
  }));
  return <HomeView subjects={subjects} />;
}
