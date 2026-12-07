import { describe, expect, it } from "vitest";
import type { QuizItem } from "@/lib/data";
import {
  quizIndexDayText,
  quizIndexEntry,
  quizIndexTone,
  quizNumberIndex,
} from "./quiz-index";

/**
 * `/quiz` 번호 인덱스 가드레일.
 *
 * 인덱스는 "번호를 누르면 그 이벤트 상세로 간다"는 약속 하나로 동작하므로,
 * ① 빠짐없이·번호순으로 들어가는지 ② 칩 색 경계(D-DAY·D-3·D-7·마감)가
 * 목록 필터와 같은지 ③ 링크가 상세 경로인지를 고정한다.
 */

function quiz(overrides: Partial<QuizItem> & Pick<QuizItem, "id" | "eventNo">): QuizItem {
  return {
    title: `${overrides.eventNo}번 이벤트`,
    host: "테스트기관",
    hostType: "공공기관",
    category: "퀴즈",
    prize: "커피 쿠폰",
    prizeType: "커피·기프티콘",
    entryType: "1문항 퀴즈",
    startDate: "2026-11-20",
    endDate: "2026-12-20",
    eligibility: "누구나",
    summary: "테스트용 이벤트 요약입니다.",
    howTo: ["공식 페이지에서 참여합니다."],
    link: "https://example.go.kr/event",
    linkLabel: "참여하기",
    ...overrides,
  };
}

const today = "2026-12-07";

describe("칩 색 경계", () => {
  it("마감·D-DAY·3일·7일 경계에서 색이 바뀐다", () => {
    expect(quizIndexTone(-1)).toBe("closed");
    expect(quizIndexTone(0)).toBe("dday");
    expect(quizIndexTone(1)).toBe("soon");
    expect(quizIndexTone(3)).toBe("soon");
    expect(quizIndexTone(4)).toBe("week");
    expect(quizIndexTone(7)).toBe("week");
    expect(quizIndexTone(8)).toBe("open");
  });

  it("남은 일수 문구가 D-DAY·D-n·마감으로 나온다", () => {
    expect(quizIndexDayText(-3)).toBe("마감");
    expect(quizIndexDayText(0)).toBe("D-DAY");
    expect(quizIndexDayText(1)).toBe("D-1");
    expect(quizIndexDayText(12)).toBe("D-12");
  });
});

describe("인덱스 항목", () => {
  it("고유 번호를 #001 형식과 상세 경로로 바꾼다", () => {
    const entry = quizIndexEntry(quiz({ id: "sample-event", eventNo: 7 }), today);
    expect(entry.code).toBe("#007");
    expect(entry.href).toBe("/quiz/sample-event");
    expect(entry.daysLeft).toBe(13);
    expect(entry.tone).toBe("open");
    expect(entry.label).toBe("D-13 · 테스트기관");
  });

  it("오늘이 마감일이면 D-DAY, 지났으면 마감으로 표시한다", () => {
    const today2 = quizIndexEntry(
      quiz({ id: "today-event", eventNo: 1, endDate: today }),
      today,
    );
    expect(today2.daysLeft).toBe(0);
    expect(today2.tone).toBe("dday");
    expect(today2.label.startsWith("D-DAY")).toBe(true);

    const past = quizIndexEntry(
      quiz({ id: "past-event", eventNo: 2, endDate: "2026-12-06" }),
      today,
    );
    expect(past.daysLeft).toBe(-1);
    expect(past.tone).toBe("closed");
    expect(past.label.startsWith("마감")).toBe(true);
  });
});

describe("인덱스 전체", () => {
  const items = [
    quiz({ id: "c", eventNo: 3, endDate: "2026-12-25" }),
    quiz({ id: "a", eventNo: 1, endDate: "2026-12-09" }),
    quiz({ id: "d", eventNo: 4, endDate: "2026-12-04" }),
    quiz({ id: "b", eventNo: 2, endDate: "2026-12-07" }),
  ];

  it("진행중과 마감을 나누고 각각 번호 오름차순으로 둔다", () => {
    const { open, closed } = quizNumberIndex(items, today);
    expect(open.map((entry) => entry.eventNo)).toEqual([1, 2, 3]);
    expect(closed.map((entry) => entry.eventNo)).toEqual([4]);
  });

  it("모든 이벤트가 빠짐없이 한 번씩 들어간다", () => {
    const { open, closed } = quizNumberIndex(items, today);
    const nos = [...open, ...closed].map((entry) => entry.eventNo).sort((a, b) => a - b);
    expect(nos).toEqual(items.map((item) => item.eventNo).sort((a, b) => a - b));
    expect(new Set(nos).size).toBe(items.length);
    expect([...open, ...closed].length).toBe(items.length);
  });

  it("원본 배열 순서를 바꾸지 않는다", () => {
    const before = items.map((item) => item.id);
    quizNumberIndex(items, today);
    expect(items.map((item) => item.id)).toEqual(before);
  });

  it("빈 목록은 양쪽 모두 비어 있다", () => {
    expect(quizNumberIndex([], today)).toEqual({ open: [], closed: [] });
  });
});
