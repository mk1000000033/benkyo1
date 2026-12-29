"use client";
// ホームの試験日カウントダウン。範囲（フォルダ）の全問制覇までの1日のペースも出す
import { useEffect, useState } from "react";
import { dateKey } from "@/lib/daily";
import { ARCHIVE_MARK } from "@/lib/groups";
import { conquered, daysUntil, loadExams, loadMarks, pace, saveExams, type Exams, type Marks, type SetRef } from "@/lib/progress";

interface Item {
  id: string;
  name: string;
  emoji: string;
  sets: SetRef[];
}

const OTHER = "その他";
const folderOf = (s: SetRef) => s.group ?? OTHER;
const foldersOf = (x: Item) =>
  [...new Set(x.sets.map(folderOf))].sort((a, b) => Number(a.startsWith(ARCHIVE_MARK)) - Number(b.startsWith(ARCHIVE_MARK)) || a.localeCompare(b, "ja", { numeric: true }));

export function ExamCard({ subjects }: { subjects: Item[] }) {
  const [exams, setExams] = useState<Exams | null>(null);
  const [marks, setMarks] = useState<Marks>({});
  const [edit, setEdit] = useState<{ id: string; date: string; excluded: string[] } | null>(null);
  useEffect(() => {
    setExams(loadExams());
    setMarks(loadMarks());
  }, []);
  if (!exams || subjects.length === 0) return null;

  const now = new Date();
  const rows = subjects
    .flatMap((s) => {
      const e = exams[s.id];
      const days = e ? daysUntil(e.date, now) : -1;
      if (!e || days < 0) return []; // 終わった試験は出さない
      const { done, total } = conquered(s.sets.filter((x) => !e.excluded.includes(folderOf(x))), marks);
      return [{ s, days, done, total }];
    })
    .sort((a, b) => a.days - b.days);

  function open(s: Item) {
    const e = exams?.[s.id];
    const live = e && daysUntil(e.date, new Date()) >= 0;
    setEdit({ id: s.id, date: live ? e.date : "", excluded: e?.excluded ?? foldersOf(s).filter((f) => f.startsWith(ARCHIVE_MARK)) });
  }
  function save(next: Exams) {
    setExams(next);
    saveExams(next);
    setEdit(null);
  }
  const target = edit && subjects.find((s) => s.id === edit.id);

  return (
    <section className="card space-y-3 p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-extrabold">⏰ カウントダウン</h2>
        {!edit && (
          <button type="button" className="min-h-[40px] shrink-0 rounded-full bg-candy-purple-soft px-4 text-sm font-extrabold text-candy-purple-deep" onClick={() => open(subjects.find((s) => !rows.some((r) => r.s.id === s.id)) ?? subjects[0])}>
            ＋ 試験日
          </button>
        )}
      </div>

      {rows.length === 0 && !edit && <p className="text-sm font-bold text-ink-soft">試験日を入れると、残り日数と1日に解くペースが出ます。</p>}

      <ul className="space-y-2">
        {rows.map(({ s, days, done, total }) => (
          <li key={s.id}>
            <button type="button" onClick={() => open(s)} aria-label={`${s.name}の試験日を変更`} className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left ${days <= 7 ? "bg-candy-pink-soft" : "bg-candy-sky-soft"}`}>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-extrabold">
                  {s.emoji} {s.name}
                </span>
                <span className="block text-xs font-bold text-ink-soft">
                  {done >= total ? "👑 全問制覇ずみ！" : days === 0 ? `のこり${total - done}問` : `1日${pace(total - done, days)}問ペース（のこり${total - done}問）`}
                </span>
              </span>
              <span className={`shrink-0 font-extrabold ${days <= 7 ? "text-candy-pink-deep" : "text-candy-sky-deep"}`}>
                {days === 0 ? "今日！" : <>あと<span className="text-2xl">{days}</span>日</>}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {edit && target && (
        <div className="space-y-3 rounded-2xl border-2 border-[#ece6f8] p-3">
          <label className="block text-sm font-extrabold">
            教科
            <select
              value={edit.id}
              onChange={(e) => { const s = subjects.find((x) => x.id === e.target.value); if (s) open(s); }}
              className="mt-1 block min-h-[44px] w-full rounded-2xl border-2 border-[#ece6f8] bg-white px-3 font-bold"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-extrabold">
            試験日
            <input
              type="date"
              value={edit.date}
              min={dateKey(now)}
              onChange={(e) => setEdit({ ...edit, date: e.target.value })}
              className="mt-1 block min-h-[44px] w-full min-w-0 appearance-none rounded-2xl border-2 border-[#ece6f8] bg-white px-3 font-bold"
            />
          </label>
          <details>
            <summary className="py-1 text-sm font-extrabold text-candy-purple-deep">
              試験範囲をえらぶ（{foldersOf(target).filter((f) => !edit.excluded.includes(f)).length}/{foldersOf(target).length}）
            </summary>
            <ul className="mt-1">
              {foldersOf(target).map((f) => (
                <li key={f}>
                  <label className="flex min-h-[44px] items-center gap-3 text-sm font-bold">
                    <input
                      type="checkbox"
                      className="h-5 w-5 shrink-0"
                      checked={!edit.excluded.includes(f)}
                      onChange={(e) => setEdit({ ...edit, excluded: e.target.checked ? edit.excluded.filter((x) => x !== f) : [...edit.excluded, f] })}
                    />
                    {f}
                  </label>
                </li>
              ))}
            </ul>
          </details>
          <button
            type="button"
            className="btn-pop pop-purple w-full"
            disabled={!edit.date || daysUntil(edit.date, now) < 0 || foldersOf(target).every((f) => edit.excluded.includes(f))}
            onClick={() => save({ ...exams, [edit.id]: { date: edit.date, excluded: edit.excluded } })}
          >
            これで決定
          </button>
          <div className="flex justify-between">
            <button type="button" className="min-h-[44px] px-2 text-sm font-bold text-ink-soft" onClick={() => setEdit(null)}>
              とじる
            </button>
            {rows.some((r) => r.s.id === edit.id) && (
              <button
                type="button"
                className="min-h-[44px] px-2 text-sm font-bold text-oops-deep"
                onClick={() => { const next = { ...exams }; delete next[edit.id]; save(next); }}
              >
                この試験日を消す
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
