"use client";
import { useState } from "react";
import { resetPassword } from "@/lib/client/api";

// 이메일 재설정 링크(/reset?token=...)의 착지 페이지. 토큰은 클라이언트에서 URL로 읽는다
// (useSearchParams의 Suspense 요구를 피하려 window.location 사용 — 이 페이지는 client 전용).
function readToken(): string {
  if (typeof window === "undefined") return "";
  return new URLSearchParams(window.location.search).get("token") || "";
}

export default function ResetPage() {
  const [token] = useState(readToken);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function submit() {
    if (pw.length < 6) return setError("비밀번호는 6자 이상이어야 합니다.");
    if (pw !== pw2) return setError("두 비밀번호가 일치하지 않습니다.");
    setBusy(true);
    setError(null);
    try {
      await resetPassword(token, pw);
      setDone(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-background flex items-center justify-center p-4">
      <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-1/4 w-96 h-96 rounded-full bg-tertiary-container/20 blur-3xl" />

      <div className="relative z-10 w-full max-w-[440px]">
        <div className="flex items-center gap-2 justify-center mb-6">
          <span className="material-symbols-outlined text-primary text-[24px]">auto_awesome</span>
          <span className="font-bold text-lg text-primary tracking-wide">언코</span>
        </div>
        <div className="rounded-[2rem] p-8 md:p-10 w-full bg-white/70 backdrop-blur-xl border border-white/60 shadow-pop">
          <h1 className="font-headline-lg text-headline-lg text-slate-dark mb-6">비밀번호 재설정</h1>

          {!token ? (
            <div className="flex flex-col gap-5">
              <div className="rounded-xl bg-error-container text-on-error-container px-4 py-3 text-sm">재설정 링크가 올바르지 않습니다. 메일의 링크로 다시 접속해주세요.</div>
              <a href="/" className="text-center text-sm text-primary hover:underline">로그인으로 돌아가기</a>
            </div>
          ) : done ? (
            <div className="flex flex-col gap-5">
              <div className="rounded-xl bg-tertiary-container/60 text-on-tertiary-container px-4 py-4 text-sm leading-relaxed">
                비밀번호가 변경되었어요. 새 비밀번호로 로그인해주세요. (기존에 로그인돼 있던 기기는 모두 로그아웃됩니다.)
              </div>
              <a href="/" className="w-full text-center bg-primary hover:bg-primary-container text-white rounded-xl py-4 font-bold text-lg transition-all shadow-pop">로그인하러 가기</a>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              <div className="relative">
                <input
                  value={pw}
                  onChange={(e) => setPw(e.target.value)}
                  className="w-full bg-surface-bright/50 border border-border-light rounded-xl px-4 py-4 pr-12 text-slate-dark placeholder-slate-muted focus:ring-2 focus:ring-primary/50 focus:outline-none transition-all"
                  placeholder="새 비밀번호 (6자 이상)"
                  type={showPw ? "text" : "password"}
                />
                <button onClick={() => setShowPw((v) => !v)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-muted hover:text-slate-dark transition-colors" type="button">
                  <span className="material-symbols-outlined text-[20px]">{showPw ? "visibility" : "visibility_off"}</span>
                </button>
              </div>
              <input
                value={pw2}
                onChange={(e) => setPw2(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submit()}
                className="w-full bg-surface-bright/50 border border-border-light rounded-xl px-4 py-4 text-slate-dark placeholder-slate-muted focus:ring-2 focus:ring-primary/50 focus:outline-none transition-all"
                placeholder="새 비밀번호 확인"
                type={showPw ? "text" : "password"}
              />
              {error && <div className="rounded-xl bg-error-container text-on-error-container px-4 py-2.5 text-sm">{error}</div>}
              <button onClick={submit} disabled={busy} className="w-full bg-primary hover:bg-primary-container text-white rounded-xl py-4 font-bold text-lg transition-all shadow-pop active:scale-[0.98] disabled:opacity-60" type="button">
                {busy ? "변경 중…" : "비밀번호 변경"}
              </button>
              <a href="/" className="text-center text-sm text-slate-muted hover:text-primary transition-colors">로그인으로 돌아가기</a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
