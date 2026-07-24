import { describe, it, expect } from "vitest";
import { newsMetrics, newsScores, levelOf } from "./news-score";
import { modeOf, newsSid, totalOf } from "./situations";
import type { SummaryResult } from "./types";

const result = (verdict: SummaryResult["verdict"], captured: string[], missed: string[] = []): SummaryResult => ({
  verdict,
  captured,
  missed,
  coach: "코치 한 마디",
});

describe("newsMetrics", () => {
  it("판정이 정확성 점수를 정한다", () => {
    expect(newsMetrics(result("pass", []), "요약", 3).accuracy).toBe(9);
    expect(newsMetrics(result("partial", []), "요약", 3).accuracy).toBe(6);
    expect(newsMetrics(result("miss", []), "요약", 3).accuracy).toBe(3);
  });

  it("핵심 포착률이 핵심 정보 점수가 된다", () => {
    expect(newsMetrics(result("pass", ["a", "b", "c"]), "요약", 3).keyDetails).toBe(10);
    expect(newsMetrics(result("partial", ["a"]), "요약", 4).keyDetails).toBe(3);
    expect(newsMetrics(result("miss", []), "요약", 3).keyDetails).toBe(0);
  });

  it("핵심 포인트가 0개여도 0으로 나누지 않는다", () => {
    expect(newsMetrics(result("pass", []), "요약", 0).keyDetails).toBe(0);
  });

  it("짧게 압축할수록 간결성이 높다", () => {
    const m = (len: number) => newsMetrics(result("pass", []), "가".repeat(len), 3).conciseness;
    expect(m(0)).toBe(0);
    expect(m(50)).toBe(10);
    expect(m(90)).toBe(8);
    expect(m(140)).toBe(6);
  });
});

describe("newsScores", () => {
  it("/10 지표를 3축(1~3)으로 옮긴다", () => {
    expect(levelOf(8)).toBe(3);
    expect(levelOf(5)).toBe(2);
    expect(levelOf(4)).toBe(1);
  });

  it("완벽한 요약은 3축 만점 = 총점 100", () => {
    const m = newsMetrics(result("pass", ["a", "b"]), "가".repeat(50), 2);
    const s = newsScores(m);
    expect(s).toEqual({ context: 3, register: 3, strategy: 3 });
    expect(totalOf(s)).toBe(100);
  });

  it("핵심을 다 놓치면 맥락 축이 1점", () => {
    const s = newsScores(newsMetrics(result("miss", []), "가".repeat(50), 3));
    expect(s.context).toBe(1);
    expect(s.strategy).toBe(1);
  });
});

describe("newsSid", () => {
  it("카테고리 단위 sid라 같은 분야를 반복해도 같은 상황으로 잡힌다", () => {
    expect(newsSid("economy")).toBe("news:economy");
    expect(newsSid("economy")).toBe(newsSid("economy"));
  });

  it("뉴스 기록은 상황 목록에 없어도 뉴스 모드로 분류된다", () => {
    expect(modeOf(newsSid("tech"))).toBe("news");
    expect(modeOf("mail-delay", { medium: "email" } as never)).toBe("email");
    expect(modeOf("pq")).toBe("chat");
  });
});
