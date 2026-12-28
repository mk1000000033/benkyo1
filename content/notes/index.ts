// ============================================================================
// まとめ（学習ノート）の登録簿
//   ファイル名は <問題セットID>.json。追加したら import と配列に1行ずつ追加します。
//   まとめは得点に関係しないため、バージョン管理せずそのまま書き換えてOKです。
// ============================================================================

import natural_products_2024_q2 from "./natural-products-2024-q2.json";
import natural_products_2024_q3 from "./natural-products-2024-q3.json";
import natural_products_2024_q4 from "./natural-products-2024-q4.json";
import natural_products_2024_q5 from "./natural-products-2024-q5.json";
import natural_products_2024_q6 from "./natural-products-2024-q6.json";
import natural_products_2024_q7 from "./natural-products-2024-q7.json";
import natural_products_2023_q2 from "./natural-products-2023-q2.json";
import natural_products_2023_q3 from "./natural-products-2023-q3.json";
import natural_products_2023_q4 from "./natural-products-2023-q4.json";
import natural_products_2023_q5 from "./natural-products-2023-q5.json";
import natural_products_2023_q6 from "./natural-products-2023-q6.json";
import natural_products_2023_q7 from "./natural-products-2023-q7.json";
import natural_products_2023_q8 from "./natural-products-2023-q8.json";
import natural_products_2022_q3 from "./natural-products-2022-q3.json";
import natural_products_2022_q4 from "./natural-products-2022-q4.json";
import natural_products_2022_q5 from "./natural-products-2022-q5.json";
import natural_products_2022_q6 from "./natural-products-2022-q6.json";
import natural_products_2022_q7 from "./natural-products-2022-q7.json";
import natural_products_2022_q8 from "./natural-products-2022-q8.json";
import natural_products_2022_q9 from "./natural-products-2022-q9.json";
import natural_products_2025_q2 from "./natural-products-2025-q2.json";
import natural_products_2025_q3 from "./natural-products-2025-q3.json";
import natural_products_2025_q4 from "./natural-products-2025-q4.json";
import natural_products_2025_q5 from "./natural-products-2025-q5.json";
import natural_products_2025_q6 from "./natural-products-2025-q6.json";
import natural_products_2025_q7 from "./natural-products-2025-q7.json";
import natural_products_cross_pathway from "./natural-products-cross-pathway.json";
import natural_products_cross_antibiotics from "./natural-products-cross-antibiotics.json";
import natural_products_cross_drugs from "./natural-products-cross-drugs.json";

import natural_products_2022_structure from "./natural-products-2022-structure.json";
import natural_products_2023_structure from "./natural-products-2023-structure.json";
import natural_products_2024_structure from "./natural-products-2024-structure.json";
import natural_products_2025_structure from "./natural-products-2025-structure.json";
import immunology_01a from "./immunology-01a.json";
import immunology_01b from "./immunology-01b.json";
import immunology_02a from "./immunology-02a.json";
import immunology_02b from "./immunology-02b.json";
import analytical_chemistry_3_mid_1 from "./analytical-chemistry-3-mid-1.json";
import analytical_chemistry_3_mid_2 from "./analytical-chemistry-3-mid-2.json";
import analytical_chemistry_3_mid_3 from "./analytical-chemistry-3-mid-3.json";
import analytical_chemistry_3_mid_4 from "./analytical-chemistry-3-mid-4.json";
import preventive_nutrition_09a from "./preventive-nutrition-09a.json";
import preventive_nutrition_09b from "./preventive-nutrition-09b.json";
import basic_pharmacology_02a from "./basic-pharmacology-02a.json";
import basic_pharmacology_02b from "./basic-pharmacology-02b.json";
import basic_pharmacology_02c from "./basic-pharmacology-02c.json";
import basic_pharmacology_03a from "./basic-pharmacology-03a.json";
import basic_pharmacology_03b from "./basic-pharmacology-03b.json";
import basic_pharmacology_03c from "./basic-pharmacology-03c.json";
import natural_products_2025_final_q2 from "./natural-products-2025-final-q2.json";
import natural_products_2025_final_q3 from "./natural-products-2025-final-q3.json";
import natural_products_2025_final_q4 from "./natural-products-2025-final-q4.json";
import natural_products_2025_final_q5 from "./natural-products-2025-final-q5.json";
import natural_products_2025_final_q6 from "./natural-products-2025-final-q6.json";
import natural_products_2025_final_q7 from "./natural-products-2025-final-q7.json";
import natural_products_2025_final_q8 from "./natural-products-2025-final-q8.json";
import natural_products_2025_final_structure from "./natural-products-2025-final-structure.json";
import natural_products_2024_final_q2 from "./natural-products-2024-final-q2.json";
import natural_products_2024_final_q3 from "./natural-products-2024-final-q3.json";
import natural_products_2024_final_q4 from "./natural-products-2024-final-q4.json";
import natural_products_2024_final_q5 from "./natural-products-2024-final-q5.json";
import natural_products_2024_final_q6 from "./natural-products-2024-final-q6.json";
import natural_products_2024_final_q7 from "./natural-products-2024-final-q7.json";
import natural_products_2024_final_structure from "./natural-products-2024-final-structure.json";
import natural_products_2023_final_q2 from "./natural-products-2023-final-q2.json";
import natural_products_2023_final_q3 from "./natural-products-2023-final-q3.json";
import natural_products_2023_final_q4 from "./natural-products-2023-final-q4.json";
import natural_products_2023_final_q5 from "./natural-products-2023-final-q5.json";
import natural_products_2023_final_q6 from "./natural-products-2023-final-q6.json";
import natural_products_2023_final_q7 from "./natural-products-2023-final-q7.json";
import natural_products_2023_final_structure from "./natural-products-2023-final-structure.json";
import preventive_nutrition_2025_1002 from "./preventive-nutrition-2025-1002.json";
import preventive_nutrition_2025_1009 from "./preventive-nutrition-2025-1009.json";
import preventive_nutrition_2025_1016 from "./preventive-nutrition-2025-1016.json";
import preventive_nutrition_2025_1030 from "./preventive-nutrition-2025-1030.json";
import preventive_nutrition_2025_1106 from "./preventive-nutrition-2025-1106.json";
import preventive_nutrition_2025_1113 from "./preventive-nutrition-2025-1113.json";
import preventive_nutrition_2025_1120 from "./preventive-nutrition-2025-1120.json";
import natural_products_2022_final_q2 from "./natural-products-2022-final-q2.json";
import natural_products_2022_final_q3 from "./natural-products-2022-final-q3.json";
import natural_products_2022_final_q4 from "./natural-products-2022-final-q4.json";
import natural_products_2022_final_q5 from "./natural-products-2022-final-q5.json";
import natural_products_2022_final_q6 from "./natural-products-2022-final-q6.json";
import natural_products_2022_final_q7 from "./natural-products-2022-final-q7.json";
import natural_products_2022_final_structure from "./natural-products-2022-final-structure.json";
import preventive_nutrition_2025_1127 from "./preventive-nutrition-2025-1127.json";
import preventive_nutrition_2025_1204 from "./preventive-nutrition-2025-1204.json";
import preventive_nutrition_2025_1211 from "./preventive-nutrition-2025-1211.json";
import preventive_nutrition_2025_1218 from "./preventive-nutrition-2025-1218.json";
import preventive_nutrition_2025_0108 from "./preventive-nutrition-2025-0108.json";
import preventive_nutrition_2025_0115 from "./preventive-nutrition-2025-0115.json";
import preventive_nutrition_2025_0122 from "./preventive-nutrition-2025-0122.json";
import natural_products_2021_final_q2 from "./natural-products-2021-final-q2.json";
import natural_products_2021_final_q3 from "./natural-products-2021-final-q3.json";
import natural_products_2021_final_q4 from "./natural-products-2021-final-q4.json";
import natural_products_2021_final_q5 from "./natural-products-2021-final-q5.json";
import natural_products_2021_final_q6 from "./natural-products-2021-final-q6.json";
import natural_products_2021_final_q7 from "./natural-products-2021-final-q7.json";
import natural_products_2021_final_structure from "./natural-products-2021-final-structure.json";
import preventive_nutrition_2026_0924 from "./preventive-nutrition-2026-0924.json";
import natural_products_final_cross_pathway from "./natural-products-final-cross-pathway.json";
import natural_products_final_cross_errors from "./natural-products-final-cross-errors.json";
import natural_products_final_cross_drugs from "./natural-products-final-cross-drugs.json";
export const NOTE_FILES: unknown[] = [
  natural_products_2024_q2,
  natural_products_2024_q3,
  natural_products_2024_q4,
  natural_products_2024_q5,
  natural_products_2024_q6,
  natural_products_2024_q7,
  natural_products_2023_q2,
  natural_products_2023_q3,
  natural_products_2023_q4,
  natural_products_2023_q5,
  natural_products_2023_q6,
  natural_products_2023_q7,
  natural_products_2023_q8,
  natural_products_2022_q3,
  natural_products_2022_q4,
  natural_products_2022_q5,
  natural_products_2022_q6,
  natural_products_2022_q7,
  natural_products_2022_q8,
  natural_products_2022_q9,
  natural_products_2025_q2,
  natural_products_2025_q3,
  natural_products_2025_q4,
  natural_products_2025_q5,
  natural_products_2025_q6,
  natural_products_2025_q7,
  natural_products_cross_pathway,
  natural_products_cross_antibiotics,
  natural_products_cross_drugs,
  natural_products_2022_structure,
  natural_products_2023_structure,
  natural_products_2024_structure,
  natural_products_2025_structure,
  immunology_01a,
  immunology_01b,
  immunology_02a,
  immunology_02b,
  analytical_chemistry_3_mid_1,
  analytical_chemistry_3_mid_2,
  analytical_chemistry_3_mid_3,
  analytical_chemistry_3_mid_4,
  preventive_nutrition_09a,
  preventive_nutrition_09b,
  basic_pharmacology_02a,
  basic_pharmacology_02b,
  basic_pharmacology_02c,
  basic_pharmacology_03a,
  basic_pharmacology_03b,
  basic_pharmacology_03c,
  natural_products_2025_final_q2,
  natural_products_2025_final_q3,
  natural_products_2025_final_q4,
  natural_products_2025_final_q5,
  natural_products_2025_final_q6,
  natural_products_2025_final_q7,
  natural_products_2025_final_q8,
  natural_products_2025_final_structure,
  natural_products_2024_final_q2,
  natural_products_2024_final_q3,
  natural_products_2024_final_q4,
  natural_products_2024_final_q5,
  natural_products_2024_final_q6,
  natural_products_2024_final_q7,
  natural_products_2024_final_structure,
  natural_products_2023_final_q2,
  natural_products_2023_final_q3,
  natural_products_2023_final_q4,
  natural_products_2023_final_q5,
  natural_products_2023_final_q6,
  natural_products_2023_final_q7,
  natural_products_2023_final_structure,
  preventive_nutrition_2025_1002,
  preventive_nutrition_2025_1009,
  preventive_nutrition_2025_1016,
  preventive_nutrition_2025_1030,
  preventive_nutrition_2025_1106,
  preventive_nutrition_2025_1113,
  preventive_nutrition_2025_1120,
  natural_products_2022_final_q2,
  natural_products_2022_final_q3,
  natural_products_2022_final_q4,
  natural_products_2022_final_q5,
  natural_products_2022_final_q6,
  natural_products_2022_final_q7,
  natural_products_2022_final_structure,
  preventive_nutrition_2025_1127,
  preventive_nutrition_2025_1204,
  preventive_nutrition_2025_1211,
  preventive_nutrition_2025_1218,
  preventive_nutrition_2025_0108,
  preventive_nutrition_2025_0115,
  preventive_nutrition_2025_0122,
  natural_products_2021_final_q2,
  natural_products_2021_final_q3,
  natural_products_2021_final_q4,
  natural_products_2021_final_q5,
  natural_products_2021_final_q6,
  natural_products_2021_final_q7,
  natural_products_2021_final_structure,
  preventive_nutrition_2026_0924,
  natural_products_final_cross_pathway,
  natural_products_final_cross_errors,
  natural_products_final_cross_drugs,
  // ↑ ここに新しいまとめを追加
];
