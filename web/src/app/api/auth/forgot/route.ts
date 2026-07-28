import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { dbConfigured } from "@/lib/db/client";
import { findUserByEmail, createPasswordReset } from "@/lib/db/auth-repo";
import { emailConfigured, sendResetEmail } from "@/lib/server/email";
import { sameOrigin, rateLimit, clientIp } from "@/lib/server/guard";

export const runtime = "nodejs";

const RESET_TTL_MIN = 30;

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "허용되지 않은 요청입니다." }, { status: 403 });
  if (!rateLimit(`forgot:${clientIp(req)}`, 5, 60_000))
    return NextResponse.json({ error: "요청이 너무 많습니다. 잠시 후 다시 시도해주세요." }, { status: 429 });
  if (!dbConfigured())
    return NextResponse.json({ error: "계정 기능은 서버 DB 연결이 필요합니다." }, { status: 503 });
  if (!emailConfigured())
    return NextResponse.json({ error: "이메일 발송이 아직 설정되지 않았습니다. 관리자에게 문의해주세요." }, { status: 503 });

  let body: { email?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "잘못된 요청" }, { status: 400 });
  }
  const email = (body.email || "").trim().toLowerCase();
  if (!email) return NextResponse.json({ error: "이메일을 입력해주세요." }, { status: 400 });

  try {
    const user = await findUserByEmail(email);
    // 계정 존재 여부를 노출하지 않는다 — 있든 없든 동일한 성공 응답(이메일 열거 방지).
    if (user) {
      const token = randomBytes(32).toString("hex");
      const expires = new Date(Date.now() + RESET_TTL_MIN * 60_000);
      await createPasswordReset(token, user.id, expires);
      const link = `${req.nextUrl.origin}/reset?token=${token}`;
      await sendResetEmail(user.email, link);
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[api/auth/forgot]", e);
    return NextResponse.json({ error: "메일 발송 중 문제가 발생했습니다." }, { status: 500 });
  }
}
