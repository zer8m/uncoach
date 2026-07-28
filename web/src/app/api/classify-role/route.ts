import { NextRequest, NextResponse } from "next/server";
import { classifyRole } from "@/lib/scoring/classify-role";
import { sameOrigin, rateLimit, clientIp } from "@/lib/server/guard";

export const runtime = "nodejs";
export const maxDuration = 30;

/** 자유입력 직업('기타')을 사전 직업군으로 매핑. 실패해도 온보딩을 막지 않도록 항상 role 문자열을 반환(빈값 허용). */
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "허용되지 않은 요청입니다." }, { status: 403 });
  if (!rateLimit(`classify:${clientIp(req)}`, 12, 60_000))
    return NextResponse.json({ error: "요청이 너무 많습니다. 잠시 후 다시 시도해주세요." }, { status: 429 });

  let body: { job?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "잘못된 요청" }, { status: 400 });
  }
  const job = (body.job || "").trim();
  if (!job) return NextResponse.json({ role: "" });

  try {
    return NextResponse.json({ role: await classifyRole(job) });
  } catch (e) {
    // AI가 안 되든(쿼터·키) 뭐가 됐든 온보딩은 진행돼야 한다 → 매핑 없이 전체 상황.
    console.error("[api/classify-role]", e);
    return NextResponse.json({ role: "" });
  }
}
