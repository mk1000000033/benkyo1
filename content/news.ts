// 新機能のお知らせ（トップ画面のポップアップ）
// 新しいお知らせは配列の先頭に足す。id を変えると、見た人にももう一度表示される。

export interface NewsItem {
  emoji: string;
  title: string;
  text: string;
  /** タップで移動する先（任意） */
  href?: string;
}

export interface News {
  id: string;
  /** 表示用の日付（例: "2026年11月21日"） */
  date: string;
  /** 委員長のひとこと */
  line: string;
  items: NewsItem[];
}

export const NEWS: News[] = [
  {
    id: "2026-12-29-motivation",
    date: "2026年12月29日",
    line: "委員会は音と勲章を導入した。気分よく再試を回避したまえ。",
    items: [
      { emoji: "🔊", title: "効果音", text: "正解・不正解・結果発表で音が鳴ります。連続で正解すると音が高くなるよ。右上の 🔊 で消せます。" },
      { emoji: "📋", title: "本日のノルマ", text: "1日の目標を10〜50問から選べます。達成するとお祝いが出ます。" },
      { emoji: "📚", title: "教科ごとの記録", text: "解いた問題数・正答率・制覇（1回でも正解した問題）を教科ごとに。これまで解いた分も入っています。", href: "/stats" },
      { emoji: "👑", title: "最高正答率", text: "平均の代わりに、これまででいちばん良かった正答率を表示。悪い回があっても下がりません。" },
      { emoji: "🎖️", title: "役職と勲章", text: "解いた数で見習い委員から昇進。勲章は10種類あります。", href: "/stats" },
      { emoji: "📝", title: "天然物化学 本試験対策", text: "本試験5年分と、化合物いちらん・横断まとめもあります。", href: "/subjects/natural-products" },
    ],
  },
  {
    id: "2026-12-29-np-final",
    date: "2026年12月29日",
    line: "委員会より通達だ。天然物化学の本試験対策がそろったぞ。",
    items: [
      {
        emoji: "📝",
        title: "天然物化学 本試験 5年分",
        text: "2021〜2025年度の本試験を、大問ごとのまとめと問題に。各年度に構造式クイズ（画像を見て名前・分類・経路を答える）もあります。",
        href: "/subjects/natural-products",
      },
      {
        emoji: "🧾",
        title: "化合物いちらん（本試験）",
        text: "本試験に出た化合物だけの一覧を、中間試験とは別に作りました。経路・化合物群・抗生物質で絞り込めて、構造式も見られます。",
        href: "/compounds/natural-products-final",
      },
      {
        emoji: "🔁",
        title: "本試験 横断まとめ",
        text: "5年分を通した「生合成経路・分類」「毎年出る誤り」「お薬・抗生物質」の3つのまとめ。",
      },
    ],
  },
  {
    id: "2026-11-21-compounds",
    date: "2026年11月21日",
    line: "委員会より新機能のお知らせだ。再試回避の武器が増えたぞ。",
    items: [
      {
        emoji: "🧾",
        title: "化合物いちらん",
        text: "試験に出た化合物を、化合物群・生合成経路・何の薬か・もとになる物質で一覧に。抗生物質だけ・経路ごと・年度ごとに絞り込めます。",
        href: "/compounds/natural-products",
      },
      {
        emoji: "🖍️",
        title: "解説にマーカー",
        text: "クイズの解説の大事なところにマーカーと太字。構造式クイズには「分類の見分け方」も付きました。",
      },
      {
        emoji: "🤔",
        title: "わからない…答えを見る",
        text: "わからない問題は、回答ボタンの下のボタンをタップ1回で答えと解説が見られます（その問題は不正解として記録）。",
      },
      {
        emoji: "📖",
        title: "構造式まとめ",
        text: "構造式クイズにまとめが付きました。構造式ごとに、名前・分類・生合成経路・何の薬か・由来をまとめています。",
        href: "/subjects/natural-products",
      },
      {
        emoji: "🧪",
        title: "構造式クイズ",
        text: "試験に出た構造式を見て、名前・化合物群・生合成経路を答えよう。各年度フォルダのいちばん下にあるよ。画像はタップで拡大できます。",
        href: "/subjects/natural-products",
      },
      {
        emoji: "🧩",
        title: "空欄がいくつもある穴埋め",
        text: "1問に空欄が2〜4個。全部うめて、全部合っていたら正解！",
      },
      {
        emoji: "📚",
        title: "横断まとめ",
        text: "4年分をまとめた「生合成経路別」「抗生物質」「お薬（抗生物質以外）」のまとめとクイズ。フォルダのいちばん上にあるよ。",
        href: "/subjects/natural-products",
      },
      {
        emoji: "📅",
        title: "過去問が4年分に",
        text: "天然物化学に 2022年度・2025年度 の中間試験を追加。2022〜2025年度がそろいました。",
      },
    ],
  },
];

export const LATEST_NEWS: News | null = NEWS[0] ?? null;
