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
