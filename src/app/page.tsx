import { listActiveSummaries, listSubjectsWithCounts, toRefs } from "@/lib/quiz-registry";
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
    sets: toRefs(summaries.filter((x) => x.subjectId === id)),
  }));
  return <HomeView subjects={subjects} allSets={toRefs(summaries)} />;
}
