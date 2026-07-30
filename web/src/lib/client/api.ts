// 클라이언트 → 서버 API 헬퍼
import type { AppStateBlob, Attempt, Situation, ThreadItem, Profile, NewsPassage, SummaryResult, CaptureExtract } from "@/lib/domain/types";

export interface ScoreResult extends Attempt {
  total: number;
}

export async function fetchState(): Promise<{ state: AppStateBlob | null; persisted: boolean }> {
  try {
    const r = await fetch("/api/state", { cache: "no-store" });
    return await r.json();
  } catch {
    return { state: null, persisted: false };
  }
}

export async function putState(state: AppStateBlob): Promise<boolean> {
  try {
    const r = await fetch("/api/state", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ state }),
    });
    const j = await r.json();
    return !!j.persisted;
  } catch {
    return false;
  }
}

export async function scoreDraft(input: {
  situationId?: string;
  customSit?: Situation;
  draft: string;
  thread?: ThreadItem[];
  profile?: Profile | null;
  emailSubject?: string;
}): Promise<ScoreResult> {
  const r = await fetch("/api/score", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || "채점에 실패했습니다.");
  return j as ScoreResult;
}

/** 상황에 맞는 제안 답변 3개. 실패·쿼터 시 빈 배열(화면에서 칩 숨김). */
export async function fetchSuggestions(situation: Situation): Promise<{ label: string; draft: string }[]> {
  try {
    const r = await fetch("/api/suggest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ situation }),
    });
    const j = await r.json();
    return Array.isArray(j.suggestions) ? j.suggestions : [];
  } catch {
    return [];
  }
}

// ── 계정 ─────────────────────────────────────────────────────────────
export interface Me {
  user: { email: string } | null;
  authAvailable: boolean;
}

export async function fetchMe(): Promise<Me> {
  try {
    const r = await fetch("/api/auth/me", { cache: "no-store" });
    return await r.json();
  } catch {
    return { user: null, authAvailable: false };
  }
}

async function authPost(path: string, body?: unknown): Promise<{ email: string } | null> {
  const r = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || "요청에 실패했습니다.");
  return j.user ?? null;
}

export const login = (email: string, password: string) => authPost("/api/auth/login", { email, password });
export const signup = (email: string, password: string) => authPost("/api/auth/signup", { email, password });
export const logout = () => authPost("/api/auth/logout");

async function okPost(path: string, body: unknown): Promise<void> {
  const r = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "요청에 실패했습니다.");
}

/** 비밀번호 재설정 메일 발송 요청. 계정 존재 여부와 무관하게 성공 처리(열거 방지). */
export const forgotPassword = (email: string) => okPost("/api/auth/forgot", { email });
/** 재설정 링크의 토큰으로 새 비밀번호 설정. */
export const resetPassword = (token: string, password: string) => okPost("/api/auth/reset", { token, password });

/** 자유입력 직업('기타')을 가장 가까운 사전 직업군으로 매핑. 실패 시 "" (전체 상황). */
export async function classifyRole(job: string): Promise<string> {
  try {
    const r = await fetch("/api/classify-role", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ job }),
    });
    const j = await r.json();
    return typeof j.role === "string" ? j.role : "";
  } catch {
    return "";
  }
}

export async function generateSituation(input: {
  title: string;
  who?: string;
  goal?: string;
  tension?: string;
  medium?: "chat" | "email";
}): Promise<Situation> {
  const r = await fetch("/api/situation", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || "상황 생성에 실패했습니다.");
  return j.situation as Situation;
}

export async function fetchNewsPassage(category: string, exclude?: string): Promise<NewsPassage> {
  const r = await fetch("/api/context/news", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ category, exclude }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || "뉴스를 불러오지 못했어요.");
  return j.passage as NewsPassage;
}

export async function gradeSummary(
  passage: { text: string; keyPoints: string[] },
  draft: string,
): Promise<SummaryResult> {
  const r = await fetch("/api/context/summary", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ passage, draft }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || "채점에 실패했습니다.");
  return j as SummaryResult;
}

export async function extractCapture(imageBase64: string, mimeType: string): Promise<CaptureExtract> {
  const r = await fetch("/api/capture", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ imageBase64, mimeType }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || "캡쳐에서 상황을 읽지 못했어요.");
  return j as CaptureExtract;
}
