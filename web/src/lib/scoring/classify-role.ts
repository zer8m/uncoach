// 자유입력 직업('기타')을 사전 정의된 직업군 중 가장 가까운 하나로 분류한다.
// 상황은 사전 직업군으로만 태그돼 있어, 분류된 roleKey로 훈련 상황을 걸러줄 수 있다.
import { ROLES, ROLE_KEYS } from "@/lib/domain/situations";
import { callGemini, GEMINI_MODEL, extractText, parseLooseJson } from "./gemini";

const ROLE_LABELS = ROLES.map(([label]) => label);

const SYSTEM = `너는 사용자가 입력한 직업을 아래 '직업군 목록' 중 의미가 가장 가까운 하나로 분류하는 분류기다.
직업군 목록: ${ROLE_LABELS.join(", ")}
규칙:
- 반드시 목록에 있는 값 하나를 그대로(글자 그대로) 고른다. 목록에 없는 새 값을 만들지 않는다.
- 애매하면 그 직업이 실제로 겪는 소통 상대·격식이 가장 비슷한 것을 고른다.
출력은 JSON 하나만: {"role":"<목록의 값 그대로>"}`;

/** 입력 직업 → 가장 가까운 사전 직업군 라벨. 매핑 실패 시 빈 문자열(→ 호출부에서 전체 상황). */
export async function classifyRole(job: string): Promise<string> {
  const data = await callGemini(GEMINI_MODEL, {
    system_instruction: { parts: [{ text: SYSTEM }] },
    contents: [{ role: "user", parts: [{ text: job.slice(0, 100) }] }],
    generationConfig: { temperature: 0, responseMimeType: "application/json" },
  });
  const parsed = parseLooseJson(extractText(data));
  const role = String(parsed.role || "").trim();
  return ROLE_KEYS.has(role) ? role : "";
}
