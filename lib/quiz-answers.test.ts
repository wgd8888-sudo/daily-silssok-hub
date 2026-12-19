import { describe, expect, it } from "vitest";
import { quizData } from "@/lib/data";
import { daysUntil } from "@/lib/date";
import {
  DEFAULT_ANSWER_FILTER,
  answerCopyText,
  answerCountLabel,
  answerStats,
  answerStatusCounts,
  answeredQuizList,
  filterAnsweredQuiz,
  matchesAnswerQuery,
} from "@/lib/quiz-answers";
import { isQuizOpen } from "@/lib/quiz-filter";

const TODAY = "2026-12-19";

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

describe("정답 모음 검색·필터", () => {
  const list = answeredQuizList(quizData.items, TODAY);

  it("기본 필터는 검색어 없이 전체를 본다", () => {
    expect(DEFAULT_ANSWER_FILTER).toEqual({ query: "", status: "all" });
    expect(filterAnsweredQuiz(list, TODAY, DEFAULT_ANSWER_FILTER)).toHaveLength(
      list.length,
    );
  });

  it("빈 검색어는 모든 이벤트를 통과한다", () => {
    for (const item of list) {
      expect(matchesAnswerQuery(item, ""), item.id).toBe(true);
      expect(matchesAnswerQuery(item, "   "), item.id).toBe(true);
    }
  });

  it("제목·기관·정답 문장 어디에든 들어 있으면 찾는다", () => {
    const earthquake = list.find((item) => item.id === "mois-earthquake-quiz-2026-12")!;
    expect(earthquake).toBeDefined();

    // 제목
    expect(matchesAnswerQuery(earthquake, "지진안전")).toBe(true);
    // 기관
    expect(matchesAnswerQuery(earthquake, "행정안전부")).toBe(true);
    // 정답 문장에만 있는 낱말
    expect(matchesAnswerQuery(earthquake, "계단")).toBe(true);
    // 없는 낱말
    expect(matchesAnswerQuery(earthquake, "존재하지않는낱말")).toBe(false);
  });

  it("띄어 쓴 낱말은 모두 들어 있어야 맞는다(AND)", () => {
    const earthquake = list.find((item) => item.id === "mois-earthquake-quiz-2026-12")!;
    expect(matchesAnswerQuery(earthquake, "지진 계단")).toBe(true);
    expect(matchesAnswerQuery(earthquake, "지진 철도")).toBe(false);
  });

  it("영문은 대소문자를 가리지 않는다", () => {
    const ox = quizData.items.find(
      (item) => (item.answers?.length ?? 0) > 0 && /OX/i.test(item.title),
    )!;
    expect(ox).toBeDefined();
    expect(matchesAnswerQuery(ox, "ox")).toBe(true);
  });

  it("검색은 정답이 확인된 이벤트만 남긴다", () => {
    const noAnswers = quizData.items.find((item) => !item.answers?.length)!;
    expect(matchesAnswerQuery(noAnswers, noAnswers.title)).toBe(true);

    const result = filterAnsweredQuiz(quizData.items, TODAY, {
      query: noAnswers.title,
      status: "all",
    });
    expect(result.every((item) => (item.answers?.length ?? 0) > 0)).toBe(true);
    expect(result.some((item) => item.id === noAnswers.id)).toBe(false);
  });

  it("'응모 가능' 필터는 마감된 이벤트를 뺀다", () => {
    const open = filterAnsweredQuiz(list, TODAY, { query: "", status: "open" });
    expect(open.length).toBeGreaterThan(0);
    expect(open.length).toBeLessThan(list.length);
    expect(open.every((item) => isQuizOpen(item, TODAY))).toBe(true);
    expect(open.every((item) => (item.answers?.length ?? 0) > 0)).toBe(true);
  });

  it("상태 칩 건수는 칩을 눌렀을 때 보이는 개수와 같다", () => {
    const counts = answerStatusCounts(quizData.items, TODAY);
    expect(counts.all).toBe(list.length);
    expect(counts.open).toBe(
      filterAnsweredQuiz(list, TODAY, { query: "", status: "open" }).length,
    );
    expect(counts.open).toBeLessThanOrEqual(counts.all);
  });
});

describe("정답 복사 문구", () => {
  const item = quizData.items.find(
    (entry) => entry.id === "mois-earthquake-quiz-2026-12",
  )!;

  it("번호·제목·문항별 정답·근거·상세 주소를 담는다", () => {
    const text = answerCopyText(item);
    const lines = text.split("\n");
    expect(lines[0]).toBe("#040 2026 지진안전 누리집 12월 퀴즈 이벤트 — 정답");
    expect(lines[1]).toMatch(/^1\. .*엘리베이터.* → .*O/);
    expect(lines).toHaveLength(1 + item.answers!.length + 2);
    expect(text).toContain("근거: ");
    expect(text).toContain(
      `상세 안내: https://silssok.vercel.app/quiz/${item.id}`,
    );
  });

  it("기준 주소의 끝 슬래시는 정리한다", () => {
    const text = answerCopyText(item, "https://silssok.vercel.app///");
    expect(text).toContain(`https://silssok.vercel.app/quiz/${item.id}`);
    expect(text).not.toContain("app///quiz");
  });

  it("복사 문구에 개인정보 패턴이 없다", () => {
    for (const entry of quizData.items.filter((entry) => entry.answers?.length)) {
      const text = answerCopyText(entry);
      expect(text, entry.id).not.toMatch(/@/);
      expect(text, entry.id).not.toMatch(/01[016789][-.\s]?\d{3,4}[-.\s]?\d{4}/);
    }
  });
});
