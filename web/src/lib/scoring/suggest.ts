// 제안 답변 생성 — 주어진 상황에 맞는 '내가 보낼 적절한 답변' 3가지를 만든다.
// 화면의 "제안하는 답변 패턴" 칩에 쓴다. 쿼터 등 일시 불가면 호출부에서 빈 배열로 폴백해 칩을 숨긴다.
import { callGemini, extractText, parseLooseJson, GEMINI_MODEL } from "./gemini";
import type { Situation } from "../domain/types";

export interface Suggestion { label: string; draft: string }

const SUG_SCHEMA = {
  type: "OBJECT",
  required: ["suggestions"],
  properties: {
    suggestions: {
      type: "ARRAY",
      minItems: 3,
      maxItems: 3,
      items: {
        type: "OBJECT",
        required: ["label", "draft"],
        properties: { label: { type: "STRING" }, draft: { type: "STRING" } },
      },
    },
  },
} as const;

const SUG_SYSTEM = `당신은 한국어 화용(대화) 코치입니다. 사용자가 주어진 상황에서 상대에게 보낼 '적절한 답변'의 서로 다른 3가지 방향을 제안합니다.
각 제안:
- label: 그 답변의 접근을 나타내는 3~7자 짧은 이름 (예: "가볍게 인사", "일정 제안", "사정 배려")
- draft: 그대로 보낼 수 있는 1~2문장의 완성된 메시지. 상황의 관계·목적에 맞고, 격식은 높을수록 좋은 게 아니라 관계에 맞아야 함.
세 제안은 서로 다른 전략이어야 하고, 상대의 첫 메시지가 있으면 그것에 자연스럽게 이어져야 합니다. 지정한 JSON만 출력하세요.`;

export async function suggestReplies(sit: Situation): Promise<Suggestion[]> {
  const isEmail = sit.medium === "email";
  const user =
    `[상황] ${sit.title}\n` +
    `[상대(관계)] ${sit.rel} — ${sit.counterpart}\n` +
    `[목적] ${sit.goal}\n` +
    `[긴장 포인트] ${sit.tension}\n` +
    (sit.direction ? `[이 관계에서 '적절'의 방향] ${sit.direction}\n` : "") +
    (sit.opener && !isEmail ? `[상대의 첫 메시지] ${sit.opener}\n` : "") +
    `[매체] ${isEmail ? "이메일(문어체)" : "메신저 대화"}\n` +
    `이 상황에서 내가 보낼 적절한 답변 3가지를 제안하세요.`;

  const data = await callGemini(GEMINI_MODEL, {
    system_instruction: { parts: [{ text: SUG_SYSTEM }] },
    contents: [{ role: "user", parts: [{ text: user }] }],
    // 짧은 3개 초안이라 토큰·추론 최소화. thinkingBudget 0으로 지연도 줄인다.
    generationConfig: { maxOutputTokens: 1024, responseMimeType: "application/json", responseSchema: SUG_SCHEMA, thinkingConfig: { thinkingBudget: 0 } },
  });

  const raw = parseLooseJson(extractText(data)) as { suggestions?: Array<{ label?: string; draft?: string }> };
  const list = Array.isArray(raw.suggestions) ? raw.suggestions : [];
  return list
    .map((s) => ({ label: String(s.label || "").slice(0, 14), draft: String(s.draft || "").trim() }))
    .filter((s) => s.label && s.draft)
    .slice(0, 3);
}
