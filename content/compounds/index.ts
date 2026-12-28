// 化合物いちらん（キーは URL /compounds/<キー>。subjectId で科目につながる）
import type { CompoundFile } from "@/lib/compound-types";
import naturalProducts from "./natural-products.json";
import naturalProductsFinal from "./natural-products-final.json";

export const COMPOUND_FILES: Record<string, CompoundFile> = {
  "natural-products": naturalProducts as CompoundFile,
  "natural-products-final": naturalProductsFinal as CompoundFile,
};
