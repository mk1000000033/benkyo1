import { listActiveSummaries, listSubjectsWithCounts } from "@/lib/quiz-registry";
import { StatsView } from "./StatsView";

export default function StatsPage() {
  const summaries = listActiveSummaries();
  const subjects = listSubjectsWithCounts()
    .filter((s) => !s.isSample && s.setCount > 0)
    .map(({ id, name, emoji, color }) => ({
      id,
      name,
      emoji,
      color,
      sets: summaries.filter((x) => x.subjectId === id).map((x) => ({ id: x.id, version: x.version, questionCount: x.questionCount })),
    }));
  return <StatsView subjects={subjects} />;
}
