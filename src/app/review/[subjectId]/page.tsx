import { notFound } from "next/navigation";
import { getSubject, listActiveSummaries, toRefs } from "@/lib/quiz-registry";
import { ReviewPlayer } from "./ReviewPlayer";

/** /review/all は全教科 */
export default async function ReviewPage({ params }: { params: Promise<{ subjectId: string }> }) {
  const { subjectId } = await params;
  const all = subjectId === "all";
  const subject = all ? undefined : getSubject(subjectId);
  if (!all && !subject) notFound();
  return <ReviewPlayer title={subject?.name ?? "全教科"} backHref={subject ? `/subjects/${subject.id}` : "/"} sets={toRefs(listActiveSummaries(subject?.id))} />;
}
