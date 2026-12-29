import { getActiveSet } from "@/lib/quiz-registry";

/** 公開中の問題セットを1つ返す（「苦手だけ再審議」で、必要なセットだけ読み込む） */
export async function GET(_req: Request, { params }: { params: Promise<{ setId: string }> }) {
  const set = getActiveSet((await params).setId);
  return set ? Response.json(set) : Response.json({ error: "not found" }, { status: 404 });
}
