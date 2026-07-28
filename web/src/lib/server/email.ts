// 이메일 발송 — Resend HTTP API(별도 의존성 없이 fetch). 미설정 시 emailConfigured()=false.
// 필요 환경변수: RESEND_API_KEY(발급 키), RESET_FROM_EMAIL(인증된 발신 주소, 예: "언코 <no-reply@yourdomain>").
const RESEND_ENDPOINT = "https://api.resend.com/emails";

export function emailConfigured(): boolean {
  return !!(process.env.RESEND_API_KEY && process.env.RESET_FROM_EMAIL);
}

/** 비밀번호 재설정 링크 메일 발송. 미설정/실패 시 throw. */
export async function sendResetEmail(to: string, link: string): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.RESET_FROM_EMAIL;
  if (!key || !from) throw new Error("EMAIL_NOT_CONFIGURED");

  const html = `<!doctype html><html><body style="margin:0;background:#f4f7fc;padding:32px 0;font-family:'Apple SD Gothic Neo','Malgun Gothic',sans-serif;">
    <div style="max-width:480px;margin:0 auto;background:#fff;border-radius:16px;padding:32px;">
      <div style="font-size:20px;font-weight:800;color:#2F55E0;margin-bottom:16px;">언코</div>
      <h1 style="font-size:20px;color:#16233B;margin:0 0 12px;">비밀번호 재설정</h1>
      <p style="font-size:14px;line-height:1.6;color:#48597a;margin:0 0 24px;">아래 버튼을 눌러 새 비밀번호를 설정하세요. 이 링크는 <b>30분간</b> 유효합니다. 본인이 요청하지 않았다면 이 메일을 무시하세요.</p>
      <a href="${link}" style="display:inline-block;background:#2F55E0;color:#fff;text-decoration:none;font-weight:700;font-size:15px;padding:12px 28px;border-radius:10px;">새 비밀번호 설정</a>
      <p style="font-size:12px;color:#8ea3c6;margin:24px 0 0;word-break:break-all;">버튼이 안 되면 이 주소를 복사해 여세요:<br>${link}</p>
    </div>
  </body></html>`;

  const res = await fetch(RESEND_ENDPOINT, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to,
      subject: "[언코] 비밀번호 재설정 링크",
      html,
      text: `언코 비밀번호 재설정: ${link} (30분간 유효). 본인이 요청하지 않았다면 무시하세요.`,
    }),
  });
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new Error(`이메일 발송 실패(${res.status}): ${t.slice(0, 200)}`);
  }
}
