import { describe, expect, it } from "vitest";
import { aiPlansData } from "./ai";
import { dealsData, quizData } from "./data";
import { THREE_D_VERIFIED_AT } from "./three-d";
import {
  PAGE_LAST_MODIFIED,
  QUIZ_DETAIL_LAST_MODIFIED,
  QUIZ_SCREEN_UPDATED_AT,
  day,
  latestDay,
} from "./sitemap-dates";

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

describe("사이트맵 lastmod", () => {
  it("모든 URL 이 YYYY-MM-DD 날짜를 가진다", () => {
    for (const [path, value] of Object.entries(PAGE_LAST_MODIFIED)) {
      expect(value, path).toMatch(ISO_DAY);
      expect(Number.isNaN(Date.parse(value)), path).toBe(false);
    }
  });

  it("sitemap 에 넣는 10개 URL 이 모두 들어 있다", () => {
    expect(Object.keys(PAGE_LAST_MODIFIED).sort()).toEqual(
      [
        "/",
        "/3d",
        "/about",
        "/ai",
        "/benefits",
        "/calc",
        "/deals",
        "/privacy",
        "/quiz",
        "/quiz/answers",
      ].sort(),
    );
  });

  it("페이지마다 날짜가 같지 않고, 데이터 수정일을 그대로 쓴다", () => {
    const values = Object.values(PAGE_LAST_MODIFIED);
    expect(new Set(values).size).toBeGreaterThan(1);
    expect(PAGE_LAST_MODIFIED["/quiz"]).toBe(
      latestDay(day(quizData.updatedAt), QUIZ_SCREEN_UPDATED_AT),
    );
    expect(PAGE_LAST_MODIFIED["/quiz/answers"]).toBe(
      latestDay(day(quizData.updatedAt), QUIZ_SCREEN_UPDATED_AT),
    );
    expect(PAGE_LAST_MODIFIED["/deals"]).toBe(
      day(dealsData.curated.updatedAt),
    );
    expect(PAGE_LAST_MODIFIED["/3d"]).toBe(THREE_D_VERIFIED_AT);
    expect(PAGE_LAST_MODIFIED["/ai"] >= day(aiPlansData.updatedAt)).toBe(true);
  });

  it("미래 날짜가 없다 (한국 시간 오늘 기준)", () => {
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Seoul",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
    for (const [path, value] of Object.entries(PAGE_LAST_MODIFIED)) {
      expect(value <= today, path).toBe(true);
    }
  });

  it("latestDay 는 가장 늦은 날짜를 고른다", () => {
    expect(latestDay("2026-11-29", "2026-12-02", "2026-12-01")).toBe(
      "2026-12-02",
    );
    expect(day("2026-12-02T09:40:00+09:00")).toBe("2026-12-02");
  });

  it("퀴즈 상세 페이지 URL 이 모두 사이트맵 대상에 들어 있다", () => {
    expect(Object.keys(QUIZ_DETAIL_LAST_MODIFIED)).toHaveLength(
      quizData.items.length,
    );
    for (const item of quizData.items) {
      const path = `/quiz/${item.id}`;
      expect(QUIZ_DETAIL_LAST_MODIFIED[path], path).toBe(
        latestDay(day(quizData.updatedAt), QUIZ_SCREEN_UPDATED_AT),
      );
      expect(path).toMatch(/^\/quiz\/[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
  });
});
