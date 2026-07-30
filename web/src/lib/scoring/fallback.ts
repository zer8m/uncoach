// Gemini 사용량 소진(429)·키 없음·5xx 등으로 실제 호출이 막혔을 때 쓰는 폴백.
//
// 두 종류로 나눈다:
//  - 채점(점수·피드백)은 '판단'이라 가짜를 진짜로 착각하면 안 된다 → demo:true를 달아 화면에 라벨을 띄운다.
//  - 콘텐츠(뉴스 지문)는 '재료'라 큐레이션 목업으로 조용히 대체해도 훈련 경험이 유지된다.
//
// 캡처(이미지 OCR)는 폴백하지 않는다 — 가짜 추출은 오히려 오해를 부르고 데모 가치가 낮다.

import { totalOf } from "../domain/situations";
import { toScores, isCopied, type NewsScores } from "../domain/news-score";
import { DEMO_REPLIES } from "../domain/demo-replies";
import type { Attempt, Scores, Situation, NewsPassage, SummaryResult, AxisKey } from "../domain/types";
import type { ScoreInput } from "./score";
import type { GenerateInput } from "./generate";

const DEMO_COACH =
  "지금은 예시(데모) 채점이에요. AI 사용량이 회복되면 실제 채점이 다시 동작합니다.";

/** 채점 폴백 — 실제 판단이 아니라 중립 예시. demo:true로 화면에 '데모' 라벨을 띄운다. */
export function demoScore(input: ScoreInput): Attempt & { total: number; demo: true } {
  const scores: Scores = { context: 2, register: 2, strategy: 2 };
  const reason = "예시 채점이라 실제 근거가 아닙니다.";
  const reasons: Partial<Record<AxisKey, string>> = { context: reason, register: reason, strategy: reason };
  const isEmail = input.situation.medium === "email";
  return {
    text: input.draft,
    scores,
    reasons,
    deductions: [],
    coach: DEMO_COACH,
    fix: "",
    best: null,
    // 상황에 맞는 상대 답장(데모). 없거나 커스텀 상황(c…)이면 중립 응답으로.
    counterpartReply: isEmail ? "" : (DEMO_REPLIES[input.situation.id] || "(예시 응답) 네, 확인했어요. 이어서 이야기해요."),
    total: totalOf(scores),
    demo: true,
  };
}

/** 요약 채점 폴백 — 복붙 탐지(isCopied)는 순수 함수라 오프라인에서도 그대로 살린다. */
export function demoSummary(passage: { text: string; keyPoints: string[] }, draft: string): SummaryResult & { demo: true } {
  if (isCopied(draft, passage.text)) {
    const scores: NewsScores = { grasp: 1, accuracy: 2, concision: 1 };
    return {
      captured: [],
      missed: passage.keyPoints.slice(0, 2),
      verdict: totalOf(toScores(scores)) >= 50 ? "partial" : "miss",
      coach: "지문을 거의 그대로 옮겼어요. 요약은 핵심 하나를 골라 내 말로 압축하는 연습이에요. " + DEMO_COACH,
      scores,
      reasons: {
        grasp: "지문에서 직접 골라내지 않고 문장을 그대로 옮겼습니다.",
        concision: "내 말로 압축하지 않고 지문을 그대로 베꼈습니다.",
      },
      demo: true,
    };
  }
  const scores: NewsScores = { grasp: 2, accuracy: 2, concision: 2 };
  return {
    captured: [],
    missed: [],
    verdict: "partial",
    coach: DEMO_COACH,
    scores,
    reasons: { grasp: "예시 채점입니다.", accuracy: "예시 채점입니다.", concision: "예시 채점입니다." },
    demo: true,
  };
}

/** 콘텐츠 폴백 — 카테고리별 큐레이션 지문(시점에 안 걸리는 설명형). '새 기사'가 바뀌도록 카테고리마다 여러 개 둔다. */
const SH = "예시 지문 (오프라인 데모)";
const CURATED: Record<string, NewsPassage[]> = {
  market: [
    {
      id: "demo_market", work: "경제·시장", scene: "기준금리와 물가, 그리고 내 지갑",
      text: "중앙은행은 물가가 너무 빠르게 오르면 기준금리를 올려 시중에 도는 돈을 줄인다. 금리가 오르면 대출 이자 부담이 커지고 소비와 투자가 줄어, 시간이 지나며 물가 상승 속도가 둔화된다. 반대로 경기가 가라앉으면 금리를 낮춰 돈이 더 돌게 한다. 그래서 금리 결정은 대출·예금·집값·주가까지 폭넓게 영향을 준다.",
      keyPoints: ["중앙은행은 물가를 잡으려 금리를 올리고, 경기를 살리려 금리를 내린다", "금리가 오르면 대출 이자가 늘어 소비·투자가 위축된다", "금리 한 번의 결정이 예금·집값·주가까지 넓게 파급된다"],
      sourceHint: SH, sourceUrl: "", sourceTitle: "",
    },
    {
      id: "demo_market2", work: "경제·시장", scene: "환율이 오르면 내 지갑은 어떻게 될까",
      text: "환율이 오른다는 건 같은 물건을 사는 데 더 많은 원화가 든다는 뜻이다. 수입에 의존하는 기름·식자재 값이 오르면 물가 전반이 밀려 올라간다. 해외여행이나 유학 비용도 부담이 커진다. 반대로 해외에 파는 수출 기업은 같은 값을 받아도 원화로는 더 벌어 유리해진다. 그래서 환율은 물가와 산업에 동시에 영향을 준다.",
      keyPoints: ["환율이 오르면 수입품·기름값이 올라 물가를 밀어올린다", "해외여행·유학 등 외화 지출 부담이 커진다", "수출 기업은 같은 값도 원화로 더 벌어 유리해진다"],
      sourceHint: SH, sourceUrl: "", sourceTitle: "",
    },
    {
      id: "demo_market3", work: "경제·시장", scene: "주식 가격은 왜 오르내릴까",
      text: "주가는 그 회사를 사려는 사람과 팔려는 사람의 힘겨루기로 정해진다. 실적이 좋아지거나 좋은 소식이 기대를 키우면 사려는 힘이 세져 오른다. 반대로 불안이 커지면 팔려는 힘이 세져 내린다. 단기엔 심리와 소문이, 장기엔 실제 실적이 더 크게 좌우한다.",
      keyPoints: ["주가는 사려는 힘과 팔려는 힘의 균형으로 움직인다", "기대·실적·금리 변화가 그 균형을 바꾼다", "단기는 심리, 장기는 실적이 더 크게 좌우한다"],
      sourceHint: SH, sourceUrl: "", sourceTitle: "",
    },
    {
      id: "demo_market4", work: "경제·시장", scene: "월급이 그대로인데 왜 더 팍팍할까",
      text: "물가가 오르면 같은 돈으로 살 수 있는 게 줄어든다. 이것이 인플레이션이다. 통장에 찍히는 월급(명목 소득)이 같아도 실제 구매력(실질 소득)은 떨어진다. 그래서 임금이 물가만큼 오르지 않으면 체감상 점점 가난해진다.",
      keyPoints: ["인플레이션은 돈의 구매력이 줄어드는 것", "명목 소득이 같아도 물가가 오르면 실질 소득은 감소", "임금이 물가를 못 따라가면 실질적으로 손해다"],
      sourceHint: SH, sourceUrl: "", sourceTitle: "",
    },
  ],
  tech: [
    {
      id: "demo_tech", work: "IT·기술", scene: "AI가 부른 반도체 수요, 왜 계속 커지나",
      text: "생성형 AI 모델을 학습·구동하려면 막대한 연산이 필요하고, 그 연산을 담당하는 것이 고성능 반도체다. 특히 대량의 데이터를 빠르게 주고받는 고대역폭 메모리(HBM) 수요가 급증했다. 데이터센터를 짓는 기업이 늘면서 전력·냉각 같은 인프라 부담도 함께 커지고 있다. 반도체 공급이 AI 서비스 확장의 속도를 좌우하는 병목이 된 셈이다.",
      keyPoints: ["AI 학습·구동에는 대량 연산이 필요해 고성능 반도체 수요가 늘었다", "특히 고대역폭 메모리(HBM)가 핵심 부품으로 떠올랐다", "반도체 공급이 AI 서비스 확장 속도의 병목이 되고 있다"],
      sourceHint: SH, sourceUrl: "", sourceTitle: "",
    },
    {
      id: "demo_tech2", work: "IT·기술", scene: "클라우드는 왜 빌려 쓰는 게 쌀까",
      text: "예전엔 서비스를 만들려면 서버 컴퓨터를 직접 사서 두어야 했다. 클라우드는 그 서버를 빌려 쓰고 쓴 만큼만 돈을 내는 방식이다. 초기 구축 비용 없이 시작할 수 있고, 사용자가 몰리면 자원을 빠르게 늘렸다가 한가하면 줄일 수 있다. 관리·보안도 제공업체가 상당 부분 맡는다. 그래서 스타트업부터 대기업까지 클라우드로 옮겨간다.",
      keyPoints: ["클라우드는 서버를 빌려 쓴 만큼만 지불하는 방식이다", "초기 구축비 없이 시작하고 수요에 따라 자원을 늘렸다 줄인다", "관리·보안 부담을 제공업체가 상당 부분 맡는다"],
      sourceHint: SH, sourceUrl: "", sourceTitle: "",
    },
    {
      id: "demo_tech3", work: "IT·기술", scene: "비밀번호는 어떻게 안전하게 보관될까",
      text: "제대로 만든 서비스는 비밀번호를 그대로 저장하지 않는다. 되돌리기 어려운 '해시' 값으로 바꿔 저장해, 설령 유출돼도 원래 비번을 알기 어렵게 한다. 여기에 사용자마다 다른 소금(salt)을 섞어, 같은 비번이라도 저장된 값은 서로 다르게 만든다. 그래서 한 명이 뚫려도 다른 계정은 지켜진다.",
      keyPoints: ["서비스는 비번을 원문이 아니라 해시로 저장한다", "해시는 되돌리기 어려워 유출 피해를 줄인다", "salt를 섞어 같은 비번도 다르게 저장한다"],
      sourceHint: SH, sourceUrl: "", sourceTitle: "",
    },
    {
      id: "demo_tech4", work: "IT·기술", scene: "오픈소스는 왜 공짜로 공개할까",
      text: "코드를 공개하면 전 세계 개발자가 함께 검증하고 고쳐, 품질과 신뢰가 올라간다. 기업은 그 생태계를 키워 표준을 선점하거나 인재와 평판을 얻는다. 무료처럼 보여도 유지보수·클라우드·기업용 기능 같은 수익 모델이 뒤에 있다. 그래서 오픈소스는 선의이자 전략이다.",
      keyPoints: ["코드 공개로 여럿이 검증·개선해 품질이 오른다", "기업은 생태계·표준·평판이라는 이익을 얻는다", "무료 뒤에 유지보수·기업용 기능 등 수익 모델이 있다"],
      sourceHint: SH, sourceUrl: "", sourceTitle: "",
    },
  ],
  sports: [
    {
      id: "demo_sports", work: "스포츠", scene: "홈 어드밴티지는 정말 존재할까",
      text: "많은 종목에서 홈 팀이 원정 팀보다 승률이 조금 높은 경향이 관찰된다. 익숙한 경기장, 이동 피로가 없는 점, 응원의 힘 등이 원인으로 꼽힌다. 다만 관중 없는 경기가 늘었던 시기에는 그 효과가 줄었다는 분석도 있어, 응원의 비중이 생각보다 크다는 해석이 나온다. 홈 어드밴티지는 절대적이지 않고 종목과 상황에 따라 달라진다.",
      keyPoints: ["여러 종목에서 홈 팀 승률이 다소 높은 경향이 있다", "익숙한 환경·이동 피로·응원 등이 원인으로 꼽힌다", "무관중 시기 효과가 줄어 응원의 비중이 크다는 해석이 있다"],
      sourceHint: SH, sourceUrl: "", sourceTitle: "",
    },
    {
      id: "demo_sports2", work: "스포츠", scene: "왜 시즌 막판에 부상이 늘까",
      text: "긴 시즌 동안 선수의 몸에는 피로가 쌓인다. 막판으로 갈수록 회복할 시간은 부족한데 경기 강도는 오히려 높아져 부상 위험이 커진다. 그래서 팀들은 선수를 돌아가며 기용하는 로테이션으로 체력을 관리한다. 잘 쉬게 하는 것도 전략인 셈이다. 승부처에서 주전을 온전히 쓰려면 평소의 관리가 중요하다.",
      keyPoints: ["긴 시즌의 누적 피로로 막판에 부상 위험이 커진다", "회복 시간이 줄고 경기 강도는 높아지는 게 원인이다", "로테이션으로 체력을 관리하는 것도 전략이다"],
      sourceHint: SH, sourceUrl: "", sourceTitle: "",
    },
    {
      id: "demo_sports3", work: "스포츠", scene: "왜 어떤 팀은 후반에 강할까",
      text: "후반에 강한 팀은 대개 체력 안배와 교체 카드를 잘 쓴다. 초반에 무리하지 않고 상대가 지칠 때를 노려 몰아친다. 벤치 자원이 두꺼우면 후반에 새 힘을 투입할 수 있다. 그래서 '뒷심'은 우연이 아니라 운영과 준비의 결과다.",
      keyPoints: ["체력 안배와 교체 카드가 후반 경기력을 가른다", "초반을 아꼈다 상대가 지칠 때 몰아친다", "두꺼운 벤치 자원이 후반 힘을 만든다"],
      sourceHint: SH, sourceUrl: "", sourceTitle: "",
    },
    {
      id: "demo_sports4", work: "스포츠", scene: "기록은 왜 계속 깨질까",
      text: "훈련 과학과 영양, 장비가 발전하면서 선수 기량이 꾸준히 향상된다. 데이터 분석으로 약점을 정밀하게 보완하고, 회복 관리로 부상도 줄인다. 그래서 한계처럼 보이던 기록도 방법이 좋아지면 다시 갱신된다. 기록 경신은 재능만이 아니라 시스템의 산물이다.",
      keyPoints: ["훈련 과학·영양·장비 발전으로 기량이 오른다", "데이터 분석으로 약점을 정밀 보완한다", "방법이 개선되면 한계 기록도 다시 깨진다"],
      sourceHint: SH, sourceUrl: "", sourceTitle: "",
    },
  ],
  culture: [
    {
      id: "demo_culture", work: "문화·연예", scene: "스트리밍 시대, 음악은 어떻게 소비되나",
      text: "음악을 소장하기보다 필요할 때 흘려 듣는 스트리밍이 주류가 되면서, 곡의 도입부가 짧아지고 후렴이 빨리 나오는 경향이 생겼다. 재생 몇 초 안에 청취자를 붙잡아야 알고리즘 추천에 유리하기 때문이다. 앨범 단위보다 플레이리스트·개별 곡 중심으로 듣는 습관도 자리 잡았다. 창작 방식 자체가 소비 플랫폼의 구조에 맞춰 변하고 있는 것이다.",
      keyPoints: ["스트리밍이 주류가 되며 곡 도입부가 짧아지는 경향이 생겼다", "초반 몇 초에 청취자를 붙잡아야 추천에 유리하기 때문이다", "앨범보다 플레이리스트·개별 곡 중심 소비가 자리 잡았다"],
      sourceHint: SH, sourceUrl: "", sourceTitle: "",
    },
    {
      id: "demo_culture2", work: "문화·연예", scene: "숏폼은 왜 이렇게 끊기 어려울까",
      text: "짧은 영상은 몇 초 만에 재미를 주고 곧바로 다음 영상으로 이어진다. 기대와 보상이 빠르게 반복되면서 뇌가 '조금만 더'를 계속 원하게 된다. 여기에 내 취향을 학습한 추천 알고리즘이 멈추기 어려운 흐름을 만든다. 그래서 잠깐 보려던 게 한 시간이 되곤 한다. 스스로 볼 시간을 미리 정해두는 것이 도움이 된다.",
      keyPoints: ["짧은 보상이 빠르게 반복돼 '조금만 더'를 부른다", "취향을 학습한 추천이 멈추기 어려운 흐름을 만든다", "시청 시간을 미리 정해두는 습관이 도움이 된다"],
      sourceHint: SH, sourceUrl: "", sourceTitle: "",
    },
    {
      id: "demo_culture3", work: "문화·연예", scene: "리메이크·리부트는 왜 이렇게 많을까",
      text: "이미 흥행한 이야기는 실패 위험이 낮다. 익숙한 제목은 향수를 자극하고 기존 팬층을 곧바로 불러 모은다. 제작사 입장에선 새 이야기를 발굴하는 것보다 안전한 선택이다. 다만 새로움이 없으면 '또 우려먹기'라는 피로감을 부른다.",
      keyPoints: ["검증된 원작은 흥행 위험이 낮아 자주 재활용된다", "향수와 기존 팬층 확보가 강점이다", "새로움이 없으면 피로감을 부른다"],
      sourceHint: SH, sourceUrl: "", sourceTitle: "",
    },
    {
      id: "demo_culture4", work: "문화·연예", scene: "팬덤은 어떻게 하나의 산업이 됐나",
      text: "좋아하는 대상을 향한 소비가 자기 표현이 되면서 굿즈·응원·구독이 큰 시장으로 자랐다. 플랫폼은 팬의 참여를 손쉽게 수익으로 연결한다. 팬은 단순 소비자가 아니라 콘텐츠를 퍼뜨리는 홍보자이자 창작자이기도 하다. 그래서 팬덤은 문화이자 경제가 됐다.",
      keyPoints: ["팬 소비가 자기 표현이 되며 산업으로 커졌다", "플랫폼이 팬 참여를 수익으로 연결한다", "팬은 소비자이자 홍보자·창작자 역할을 한다"],
      sourceHint: SH, sourceUrl: "", sourceTitle: "",
    },
  ],
  society: [
    {
      id: "demo_society", work: "사회·생활", scene: "1인 가구 증가가 바꾸는 도시의 모습",
      text: "혼자 사는 가구가 꾸준히 늘면서 소형 주택 수요와 소포장 상품, 배달·구독 서비스가 함께 성장했다. 생활 방식이 달라지자 도시의 상권과 주거 형태도 그에 맞춰 재편되고 있다. 한편으로는 사회적 고립이나 돌봄 공백 같은 과제도 함께 커져, 공동체와 복지의 역할이 다시 주목받는다. 인구 구조의 변화가 일상 곳곳으로 번지는 셈이다.",
      keyPoints: ["1인 가구 증가로 소형 주택·소포장·구독 서비스가 성장했다", "생활 방식 변화에 맞춰 상권과 주거 형태가 재편되고 있다", "사회적 고립·돌봄 공백 같은 과제도 함께 커지고 있다"],
      sourceHint: SH, sourceUrl: "", sourceTitle: "",
    },
    {
      id: "demo_society2", work: "사회·생활", scene: "고령화가 바꾸는 우리의 일상",
      text: "나이 든 인구의 비중이 늘면 의료·돌봄·연금 같은 수요가 함께 커진다. 일할 사람은 상대적으로 줄어 사회가 부담을 나누는 방식도 달라진다. 동네에는 병원·요양·건강 관련 서비스가 늘고, 기술은 돌봄을 돕는 방향으로 발전한다. 오래 사는 만큼 은퇴 이후의 삶을 어떻게 설계할지가 모두의 과제가 된다.",
      keyPoints: ["고령 인구 증가로 의료·돌봄·연금 수요가 커진다", "일하는 인구가 줄어 부담을 나누는 방식이 달라진다", "은퇴 이후 삶의 설계가 모두의 과제가 된다"],
      sourceHint: SH, sourceUrl: "", sourceTitle: "",
    },
    {
      id: "demo_society3", work: "사회·생활", scene: "기후 변화는 왜 내 일상 문제일까",
      text: "폭염·폭우 같은 이상기후가 잦아지면 농사가 흔들려 채솟값·과일값이 오른다. 냉난방 수요가 늘어 전기요금도 오르고, 온열·감염 질환 같은 건강 위험도 커진다. 먼 나라 이야기가 아니라 장바구니와 냉난방비, 건강의 문제다. 그래서 기후는 이제 생활비 이슈가 됐다.",
      keyPoints: ["이상기후가 잦아져 일상에 직접 영향을 준다", "농산물값·전기요금·건강 문제로 이어진다", "먼 이야기가 아니라 생활비의 문제다"],
      sourceHint: SH, sourceUrl: "", sourceTitle: "",
    },
    {
      id: "demo_society4", work: "사회·생활", scene: "가짜뉴스는 왜 이렇게 빨리 퍼질까",
      text: "자극적이고 감정을 건드리는 내용일수록 사람들이 더 많이 공유한다. 추천 알고리즘은 반응이 큰 게시물을 더 밀어주기 때문에 확산이 가속된다. 그래서 차분한 사실 확인보다 자극적인 오정보가 먼저 퍼질 수 있다. 출처를 한 번 더 확인하는 습관이 방어막이 된다.",
      keyPoints: ["자극적·감정적 내용이 더 많이 공유된다", "알고리즘이 반응 큰 콘텐츠를 밀어준다", "출처 확인 습관이 오정보 확산의 방어막이 된다"],
      sourceHint: SH, sourceUrl: "", sourceTitle: "",
    },
  ],
};

/** 폴백 지문 하나. 직전 지문(scene)과 다른 것을 우선 골라 '새 기사'가 실제로 바뀌게 한다. */
export function curatedNews(category: string, exclude?: string): NewsPassage {
  const list = CURATED[category] || CURATED.market;
  const pool = list.filter((p) => p.scene !== exclude);
  const from = pool.length ? pool : list;
  const pick = from[Math.floor(Math.random() * from.length)];
  // id를 매번 다르게 — 클라이언트가 새 지문으로 인식. (뉴스 sid는 news:{category} 고정이라 XP 파밍 무관)
  return { ...pick, id: pick.id + "_" + Date.now() };
}

const GENERIC_RUBRIC: [string, string, string] = [
  "상대·상황을 고려하지 않아 오해나 마찰을 부른다",
  "무난하지만 특별히 배려가 드러나지는 않는다",
  "상대와 목적에 맞아 자연스럽고 적절하다",
];

/** 상황 생성 폴백 — AI 없이 사용자가 쓴 입력만으로 최소 상황 카드를 구성한다. */
export function situationFromInput(input: GenerateInput): Situation {
  const medium = input.medium === "email" ? "email" : "chat";
  const title = input.title.length > 24 ? input.title.slice(0, 24) + "…" : input.title;
  return {
    id: "c" + Date.now(),
    roles: [],
    title,
    rel: input.who || "상대",
    counterpart: input.who || "",
    goal: input.goal || "",
    tension: input.tension || "",
    direction: "격식은 높을수록 좋은 게 아니라 상대·상황에 맞아야 합니다.",
    axis: "① 맥락",
    sample: "",
    opener: medium === "email" ? null : "안녕하세요, 잠깐 이야기 나눌 수 있을까요?",
    medium,
    rubric: { context: GENERIC_RUBRIC, register: GENERIC_RUBRIC, strategy: GENERIC_RUBRIC },
  };
}
