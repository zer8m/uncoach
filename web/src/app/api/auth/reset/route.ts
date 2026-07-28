import { NextRequest, NextResponse } from "next/server";
import { dbConfigured } from "@/lib/db/client";
import { findValidReset, markResetUsed, updateUserPassword } from "@/lib/db/auth-repo";
import { hashPassword } from "@/lib/server/auth";
import { sameOrigin, rateLimit, clientIp } from "@/lib/server/guard";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "허용되지 않은 요청입니다." }, { status: 403 });
  if (!rateLimit(`reset:${clientIp(req)}`, 10, 60_000))
    return NextResponse.json({ error: "요청이 너무 많습니다. 잠시 후 다시 시도해주세요." }, { status: 429 });
  if (!dbConfigured())
    return NextResponse.json({ error: "계정 기능은 서버 DB 연결이 필요합니다." }, { status: 503 });

  let body: { token?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "잘못된 요청" }, { status: 400 });
  }
  const token = (body.token || "").trim();
  const password = body.password || "";
  if (!token) return NextResponse.json({ error: "재설정 링크가 올바르지 않습니다." }, { status: 400 });
  if (password.length < 6) return NextResponse.json({ error: "비밀번호는 6자 이상이어야 합니다." }, { status: 400 });

  try {
    const userId = await findValidReset(token);
    if (!userId)
      return NextResponse.json({ error: "링크가 만료되었거나 이미 사용되었습니다. 다시 요청해주세요." }, { status: 400 });
    await updateUserPassword(userId, await hashPassword(password));
    await markResetUsed(token);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[api/auth/reset]", e);
    return NextResponse.json({ error: "비밀번호 재설정 중 문제가 발생했습니다." }, { status: 500 });
  }
}
