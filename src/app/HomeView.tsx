import type { SubjectColor } from "@content/subjects";
import { ExamCard } from "@/components/ExamCard";
import { NewsPopup } from "@/components/NewsPopup";
import { SubjectRow } from "@/components/SubjectRow";
import { TodayCard } from "@/components/TodayCard";
import type { SetRef } from "@/lib/progress";

interface SubjectItem {
  id: string;
  name: string;
  emoji: string;
  color: SubjectColor;
  isSample: boolean;
  setCount: number;
  sets: SetRef[];
}

export function HomeView({ subjects, allSets }: { subjects: SubjectItem[]; allSets: SetRef[] }) {
  const ready = subjects.filter((s) => s.setCount > 0 && !s.isSample);
  return (
    <div className="space-y-6">
      <h1 className="sr-only">再試回避委員会</h1>

      <TodayCard sets={allSets} />

      <section id="subjects" className="scroll-mt-20">
        <h2 className="mb-3 text-lg font-extrabold">📚 科目</h2>
        <ul className="card divide-y-2 divide-line overflow-hidden">
          {subjects.map((s) => (
            <li key={s.id}>
              <SubjectRow {...s} />
            </li>
          ))}
        </ul>
      </section>

      <ExamCard subjects={ready} />

      <NewsPopup />

      <p className="text-center text-xs text-ink-soft">
        📱 学習記録はこの端末のブラウザに保存されます（機種変更やSafariのデータ消去で消えます）
      </p>
    </div>
  );
}
