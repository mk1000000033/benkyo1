// テーマ（年度をまたいで問題を集めるためのタグ）
//   問題 JSON の各問題に "tags": ["pathway", ...] のように書くと、そのテーマに入ります。
//   タグは採点に関係しないので、公開後に付け直してもバージョンを上げる必要はありません。

export interface Theme {
  id: string;
  name: string;
  emoji: string;
  description: string;
}

export const THEMES: Record<string, Theme[]> = {
  "natural-products": [
    { id: "pathway", name: "生合成経路", emoji: "🛤️", description: "酢酸－マロン酸・シキミ酸・複合経路など" },
    { id: "mechanism", name: "作用機序・用途", emoji: "🎯", description: "何を阻害する？何の薬？" },
    { id: "origin", name: "生薬・植物・由来", emoji: "🌿", description: "どの植物・生物から？何科？" },
    { id: "antibiotic", name: "抗生物質・抗腫瘍", emoji: "🦠", description: "系統・産生菌・抗がん作用" },
    { id: "structure", name: "構造・分類", emoji: "🔍", description: "化合物群・骨格・構造の特徴" },
    { id: "stereo", name: "立体配置", emoji: "🧭", description: "R / S・E / Z の答え" },
    { id: "basics", name: "分離・糖・脂肪酸", emoji: "🧪", description: "液々分配・エピマー・DHA/EPA など" },
  ],
  immunology: [
    { id: "cells", name: "免疫細胞", emoji: "🧫", description: "食細胞・抗原提示細胞・リンパ球" },
    { id: "organs", name: "リンパ器官", emoji: "🏫", description: "一次・二次リンパ器官・脾臓" },
    { id: "innate", name: "自然免疫", emoji: "📡", description: "バリア・食細胞・PRR・TLR・食作用・抗菌物質" },
    { id: "adaptive", name: "獲得免疫", emoji: "🎯", description: "NK細胞・T細胞の分化・細胞傷害・免疫学的記憶" },
    { id: "antibody", name: "抗体の構造と抗原", emoji: "🧬", description: "IgGの構造・解離分解・抗原抗体反応・ハプテン" },
    { id: "class-complement", name: "抗体クラスと補体", emoji: "⚙️", description: "5つのクラス・生物機能・母子免疫・補体の経路と分解産物" },
  ],
  "analytical-chemistry-3": [
    { id: "prep", name: "役割・前処理", emoji: "🩸", description: "分析化学の役割・生体試料の前処理" },
    { id: "uv", name: "UV吸収", emoji: "🌈", description: "Trp・Tyr・Phe・ポストラベル法" },
    { id: "fluorescence", name: "蛍光", emoji: "✨", description: "OPA法・置換基・インターカレーション" },
    { id: "ir", name: "赤外・ラマン", emoji: "🔥", description: "振動の活性・特性吸収帯・指紋領域" },
    { id: "ms", name: "質量分析の基本", emoji: "⚖️", description: "ベースピーク・精密質量・質量の種類・窒素ルール" },
    { id: "dbe", name: "不飽和度", emoji: "🧮", description: "水素不足指数の計算" },
    { id: "msms", name: "MS/MS・開裂", emoji: "💥", description: "プレカーサー・プロダクト・衝突活性化・ECD/IRMPD" },
    { id: "ion", name: "イオン化法", emoji: "💦", description: "ESI・MALDI・多価イオン" },
  ],
  "preventive-nutrition": [
    { id: "energy", name: "利用エネルギー", emoji: "🔥", description: "アトウォーター係数・消化吸収率・物理的/生理的燃焼値" },
    { id: "rq", name: "呼吸商・窒素係数", emoji: "🫁", description: "直接法・間接法・RQ・尿中窒素量・非タンパク質呼吸商" },
    { id: "dit", name: "食事誘発性熱産生", emoji: "🍽️", description: "食後に熱になるエネルギーの割合" },
    { id: "bmr", name: "基礎代謝", emoji: "😴", description: "基礎代謝量・基礎代謝基準値・安静時代謝量" },
    { id: "activity", name: "活動とエネルギー必要量", emoji: "🏃", description: "身体活動レベル・推定エネルギー必要量・METs・エクササイズ" },
    { id: "bmi", name: "BMI", emoji: "📏", description: "体格の基準値" },
    { id: "carb-lipid", name: "糖質・脂質の種類", emoji: "🍬", description: "単糖・二糖・多糖・脂肪酸・コレステロール" },
    { id: "protein", name: "タンパク質・アミノ酸", emoji: "🍖", description: "必須アミノ酸・BCAA・ケト原性・栄養失調" },
    { id: "fat-vitamin", name: "脂溶性ビタミン", emoji: "🧈", description: "ビタミンA・D・E・K" },
    { id: "water-vitamin", name: "水溶性ビタミン", emoji: "💧", description: "ビタミンB群・C・欠乏症・補酵素" },
    { id: "water", name: "水", emoji: "🚰", description: "体内の水分・不可避水分摂取量" },
    { id: "macro-mineral", name: "マクロミネラル", emoji: "🦴", description: "Ca・P・Na・K・Mg" },
    { id: "micro-mineral", name: "ミクロミネラル", emoji: "🔩", description: "鉄・亜鉛・銅・ヨウ素・Mn・Se・Cr" },
    { id: "digestion", name: "糖質・タンパク質の消化吸収", emoji: "🍚", description: "消化酵素・トランスポーター・吸収機構" },
    { id: "lipid", name: "脂質の消化吸収・代謝", emoji: "🚚", description: "リポタンパク質・ケトン体・コレステロール" },
    { id: "nutritive-value", name: "栄養価", emoji: "⚖️", description: "アミノ酸価・生物価・正味タンパク質利用率・NPC/N比" },
    { id: "food-component", name: "五大栄養素以外の成分", emoji: "🍅", description: "食物繊維・カロテノイド" },
    { id: "dri", name: "食事摂取基準", emoji: "📊", description: "推奨量・目安量・耐容上限量などの指標と数値" },
    { id: "intake-status", name: "栄養素摂取の現況", emoji: "🗾", description: "摂取量の移り変わり・肥満とやせ" },
    { id: "food-law", name: "保健機能食品", emoji: "🏷️", description: "特別用途食品・トクホ・栄養機能食品・機能性表示食品" },
    { id: "labeling", name: "食品表示", emoji: "📦", description: "栄養成分表示・アレルギー・遺伝子組換え" },
    { id: "spoilage", name: "腐敗・褐変・油脂の変敗", emoji: "🍎", description: "腐敗アミン・水分活性・メイラード反応・自動酸化" },
    { id: "lifestyle", name: "生活習慣病", emoji: "🏥", description: "がん・循環器疾患・糖尿病・特定健診・喫煙" },
  ],
  "basic-pharmacology": [
    { id: "receptor", name: "受容体と薬の結合", emoji: "🔑", description: "Kd・アゴニスト/アンタゴニスト・内活性・逆アゴニスト" },
    { id: "dose-response", name: "用量反応曲線", emoji: "📈", description: "EC50・pD2・曲線の読み方" },
    { id: "antagonism", name: "拮抗作用", emoji: "🥊", description: "競合的・非競合的拮抗・pA2・pD'2・拮抗の種類" },
    { id: "safety", name: "LD50と安全域", emoji: "☠️", description: "ED50・LD50・安全域" },
    { id: "dependence", name: "依存性・耐性", emoji: "💊", description: "精神的依存・身体的依存・耐性・依存性薬物の分類" },
    { id: "sensitivity", name: "受容体の感受性", emoji: "🔁", description: "脱感受性・過感受性・除神経性感受性増大" },
    { id: "nervous", name: "末梢神経系", emoji: "🧭", description: "体性・自律神経の分類・脳神経・伝達物質・自律神経の特徴" },
    { id: "autonomic", name: "自律神経の臓器支配", emoji: "❤️", description: "心臓・瞳孔・臓器ごとの受容体と効果" },
    { id: "adrenaline", name: "アドレナリン", emoji: "🔥", description: "カテコールアミン・生合成・受容体ごとの作用・血管" },
    { id: "homeostasis", name: "ホメオスタシス", emoji: "🌡️", description: "ネガティブフィードバック・圧受容器反射・体温調節・反射" },
  ],
};

export function themesOf(subjectId: string): Theme[] {
  return THEMES[subjectId] ?? [];
}
