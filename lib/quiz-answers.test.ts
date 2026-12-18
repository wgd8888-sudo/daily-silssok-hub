import { describe, expect, it } from "vitest";
import { quizData } from "@/lib/data";
import { daysUntil } from "@/lib/date";
import {
  answerCountLabel,
  answerStats,
  answeredQuizList,
} from "@/lib/quiz-answers";

const TODAY = "2026-12-18";

describe("정답 모음 페이지 (/quiz/answers)", () => {
  it("정답이 확인된 이벤트만 담는다", () => {
    const list = answeredQuizList(quizData.items, TODAY);
    const expected = quizData.items.filter(
      (item) => (item.answers?.length ?? 0) > 0,
    );

    expect(list.length).toBeGreaterThan(0);
    expect(list.length).toBe(expected.length);
    for (const item of list) {
      expect((item.answers?.length ?? 0), item.id).toBeGreaterThan(0);
    }
  });

  it("진행중 이벤트가 먼저, 마감이 가까운 순으로 온다", () => {
    const list = answeredQuizList(quizData.items, TODAY);
    const open = list.filter((item) => daysUntil(item.endDate, TODAY) >= 0);
    const closed = list.filter((item) => daysUntil(item.endDate, TODAY) < 0);

    // 진행중 전부 → 마감 전부 순서
    expect(list.slice(0, open.length)).toEqual(open);
    expect(list.slice(open.length)).toEqual(closed);

    // 진행중은 마감일이 늦어지지 않는 순서
    const openDates = open.map((item) => item.endDate);
    expect(openDates).toEqual([...openDates].sort());

    // 마감된 이벤트는 최근에 끝난 순서
    const closedDates = closed.map((item) => item.endDate);
    expect(closedDates).toEqual([...closedDates].sort().reverse());
  });

  it("같은 마감일이면 고유 번호가 작은 이벤트가 먼저다", () => {
    const list = answeredQuizList(quizData.items, TODAY);
    for (let i = 1; i < list.length; i += 1) {
      const prev = list[i - 1];
      const curr = list[i];
      if (prev.endDate === curr.endDate) {
        expect(prev.eventNo, `${prev.id} → ${curr.id}`).toBeLessThan(
          curr.eventNo,
        );
      }
    }
  });

  it("집계는 이벤트·문항·진행중 수를 정확히 센다", () => {
    const answered = quizData.items.filter(
      (item) => (item.answers?.length ?? 0) > 0,
    );
    const stats = answerStats(quizData.items, TODAY);

    expect(stats.events).toBe(answered.length);
    expect(stats.questions).toBe(
      answered.reduce((sum, item) => sum + (item.answers?.length ?? 0), 0),
    );
    expect(stats.open).toBe(
      answered.filter((item) => daysUntil(item.endDate, TODAY) >= 0).length,
    );
    expect(stats.open).toBeGreaterThan(0);
    expect(stats.questions).toBeGreaterThan(stats.events);
  });

  it("문항 수 라벨은 정답이 있을 때만 만든다", () => {
    const withAnswers = quizData.items.find(
      (item) => (item.answers?.length ?? 0) > 0,
    )!;
    expect(answerCountLabel(withAnswers)).toBe(
      `정답 ${withAnswers.answers!.length}문항`,
    );

    const without = quizData.items.find((item) => !item.answers?.length)!;
    expect(answerCountLabel(without)).toBe("");
  });

  it("확인된 정답 문항과 정답이 비어 있지 않다", () => {
    for (const item of answeredQuizList(quizData.items, TODAY)) {
      for (const entry of item.answers ?? []) {
        expect(entry.question.trim().length, item.id).toBeGreaterThan(0);
        expect(entry.answer.trim().length, item.id).toBeGreaterThan(0);
      }
    }
  });

  it("원본 배열을 바꾸지 않는다", () => {
    const items = [...quizData.items];
    const before = items.map((item) => item.id);
    answeredQuizList(items, TODAY);
    expect(items.map((item) => item.id)).toEqual(before);
  });
});
