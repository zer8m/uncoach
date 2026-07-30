import { NextRequest, NextResponse } from "next/server";
import { suggestReplies } from "@/lib/scoring/suggest";
import { sameOrigin, rateLimit, clientIp } from "@/lib/server/guard";
import type { Situation } from "@/lib/domain/types";

export const runtime = "nodejs";
export const maxDuration = 60;

// 제안 답변 3개 생성. 제안은 부가기능이라, 어떤 실패든(쿼터·오류) 빈 배열로 응답해
// 화면이 칩을 숨기게 한다 — 상황과 안 맞는 엉뚱한 텍스트를 절대 내보내지 않는다.
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return NextResponse.json({ suggestions: [] }, { status: 403 });
  if (!rateLimit(`suggest:${clientIp(req)}`, 20, 60_000)) return NextResponse.json({ suggestions: [] }, { status: 429 });

  let body: { situation?: Situation };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ suggestions: [] }, { status: 400 });
  }
  const sit = body.situation;
  if (!sit || !sit.rubric) return NextResponse.json({ suggestions: [] });

  try {
    const suggestions = await suggestReplies(sit);
    return NextResponse.json({ suggestions });
  } catch (e) {
    console.error("[api/suggest]", e);
    return NextResponse.json({ suggestions: [] });
  }
}
