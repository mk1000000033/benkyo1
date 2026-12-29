import { listActiveSummaries, listSubjectsWithCounts, toRefs } from "@/lib/quiz-registry";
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
      sets: toRefs(summaries.filter((x) => x.subjectId === id)),
    }));
  return <StatsView subjects={subjects} />;
}
