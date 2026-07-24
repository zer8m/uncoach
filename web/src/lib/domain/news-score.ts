// 뉴스 요약 훈련 채점 → 3축 루브릭 변환
//
// 뉴스 훈련은 대화·메일과 채점 축이 다르다(정확성·간결성·핵심정보 /10). 그런데 궤적·통계·레벨은
// 전부 3축(맥락 40 / 격식 30 / 전략 30)을 전제로 계산하므로, 기록으로 남기려면 여기서 한 번 옮긴다.
//
//   핵심 정보 → 맥락·의도   지문의 핵심을 짚었는가
//   간결성    → 관계·격식   요구된 형식(3문장·150자)을 지켰는가
//   정확성    → 전략·표현   골라낸 내용을 제대로 전달했는가
//
// ⚠️ 뉴스 훈련엔 '상대'가 없어서 관계·격식 축은 형식 준수로 대체한 근사치다.
// 궤적 그래프에서 뉴스 기록의 격식 점수를 대화·메일과 같은 의미로 읽으면 안 된다.

import type { Scores, SummaryResult } from './types';

/** 요약 가이드 기준: 3문장 이내 · 150자 이내 */
export const SUMMARY_MAX_LEN = 150;

export interface NewsMetrics {
  /** 판정(pass/partial/miss) 기반 정확성 0~10 */
  accuracy: number;
  /** 분량 기반 간결성 0~10 */
  conciseness: number;
  /** 핵심 포착률 기반 0~10 */
  keyDetails: number;
}

const VERDICT_ACCURACY: Record<SummaryResult['verdict'], number> = { pass: 9, partial: 6, miss: 3 };

export function newsMetrics(result: SummaryResult, summary: string, keyPointCount: number): NewsMetrics {
  const len = summary.trim().length;
  return {
    accuracy: VERDICT_ACCURACY[result.verdict],
    // 입력이 150자에서 잘리므로 그 안에서 얼마나 압축했는지로 가른다.
    // 짧게 쓰면 핵심 포착률(keyDetails)이 같이 떨어지므로 무작정 줄이는 게 유리하진 않다.
    conciseness: len === 0 ? 0 : len <= 60 ? 10 : len <= 100 ? 8 : len <= SUMMARY_MAX_LEN ? 6 : 4,
    keyDetails: Math.round((result.captured.length / Math.max(1, keyPointCount)) * 10),
  };
}

/** 0~10 지표를 3축 점수(1 위험 · 2 무난 · 3 적절)로 — 피드백 막대 색 기준(8/5)과 같은 경계 */
export function levelOf(value: number): number {
  return value >= 8 ? 3 : value >= 5 ? 2 : 1;
}

export function newsScores(m: NewsMetrics): Scores {
  return {
    context: levelOf(m.keyDetails),
    register: levelOf(m.conciseness),
    strategy: levelOf(m.accuracy),
  };
}
