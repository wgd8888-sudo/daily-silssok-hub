import { describe, expect, it } from "vitest";
import type { QuizItem } from "./data";
import {
  DEFAULT_QUIZ_FILTER,
  answerCounts,
  deadlineCounts,
  deadlineWindow,
  filterQuizItems,
  hasConfirmedAnswers,
  isQuizOpen,
  matchesDeadline,
  sortQuizItems,
} from "./quiz-filter";

const TODAY = "2026-12-06";

function makeQuiz(overrides: Partial<QuizItem> & { id: string; eventNo: number }): QuizItem {
  return {
    title: "테스트 이벤트",
    host: "테스트 기관",
    hostType: "공공기관",
    category: "퀴즈",
    prize: "모바일 상품권 5천 원권",
    prizeType: "모바일 상품권",
    entryType: "온라인 폼",
    startDate: "2026-11-20",
    endDate: "2026-12-10",
    eligibility: "누구나",
    summary: "테스트용 요약입니다.",
    howTo: ["참여합니다."],
    link: "https://example.com/form",
    linkLabel: "참여하기",
    ...overrides,
  };
}

const items: QuizItem[] = [
  makeQuiz({ id: "today", eventNo: 1, endDate: "2026-12-06", title: "오늘 마감", tags: ["커피"] }),
  makeQuiz({ id: "d3", eventNo: 2, endDate: "2026-12-09", title: "3일 뒤 마감" }),
  makeQuiz({ id: "d7", eventNo: 3, endDate: "2026-12-13", title: "7일 뒤 마감", prizeType: "커피·기프티콘" }),
  makeQuiz({ id: "far", eventNo: 4, endDate: "2026-12-20", title: "여유 있는 이벤트", host: "다른 기관" }),
  makeQuiz({ id: "closed", eventNo: 5, endDate: "2026-12-05", title: "어제 마감", host: "다른 기관" }),
];

const state = (overrides: Partial<typeof DEFAULT_QUIZ_FILTER> = {}) => ({
  ...DEFAULT_QUIZ_FILTER,
  ...overrides,
});

describe("/quiz 목록 마감 필터", () => {
  it("마감일이 오늘이면 아직 진행중이고, 지나면 마감이다", () => {
    expect(isQuizOpen(items[0]!, TODAY)).toBe(true);
    expect(isQuizOpen(items[4]!, TODAY)).toBe(false);
  });

  it("칩별 남은 일수는 전체=null, 오늘 마감=0, D-3=3, D-7=7", () => {
    expect(deadlineWindow("all")).toBeNull();
    expect(deadlineWindow("d0")).toBe(0);
    expect(deadlineWindow("d3")).toBe(3);
    expect(deadlineWindow("d7")).toBe(7);
  });

  it("오늘 마감 칩은 D-DAY 이벤트만 남기고 마감이 지난 항목은 뺀다", () => {
    const ids = items
      .filter((item) => matchesDeadline(item, TODAY, "d0"))
      .map((item) => item.id);
    expect(ids).toEqual(["today"]);
    expect(ids).not.toContain("closed");
  });

  it("D-3 칩은 오늘 마감(D-DAY)과 3일 뒤 마감을 함께 보여 준다", () => {
    const ids = items
      .filter((item) => matchesDeadline(item, TODAY, "d3"))
      .map((item) => item.id);
    expect(ids).toEqual(["today", "d3"]);
  });

  it("D-7 칩은 4~7일 남은 이벤트까지 포함하고 마감 지난 항목은 뺀다", () => {
    const ids = items
      .filter((item) => matchesDeadline(item, TODAY, "d7"))
      .map((item) => item.id);
    expect(ids).toEqual(["today", "d3", "d7"]);
    expect(ids).not.toContain("closed");
  });

  it("전체 칩은 마감 여부와 상관없이 모두 통과시킨다", () => {
    expect(items.every((item) => matchesDeadline(item, TODAY, "all"))).toBe(true);
  });

  it("칩 건수는 칩을 눌렀을 때 실제로 보이는 개수와 같다", () => {
    const counts = deadlineCounts(items, TODAY);
    expect(counts).toEqual({ all: 5, d0: 1, d3: 2, d7: 3 });

    for (const deadline of ["d0", "d3", "d7"] as const) {
      const shown = filterQuizItems(items, TODAY, state({ deadline }));
      expect(shown).toHaveLength(counts[deadline]);
    }
  });
});

describe("/quiz 목록 필터 조합", () => {
  it("기본값은 진행중·전체 주최·전체 경품·검색어 없음·전체 정답", () => {
    expect(DEFAULT_QUIZ_FILTER).toEqual({
      status: "open",
      host: "all",
      prizeType: "all",
      query: "",
      deadline: "all",
      answerOnly: false,
    });
    expect(filterQuizItems(items, TODAY, state()).map((item) => item.id)).toEqual([
      "today",
      "d3",
      "d7",
      "far",
    ]);
  });

  it("진행 상태를 마감·전체로 바꾸면 그에 맞게 걸러진다", () => {
    expect(
      filterQuizItems(items, TODAY, state({ status: "closed" })).map((item) => item.id),
    ).toEqual(["closed"]);
    expect(
      filterQuizItems(items, TODAY, state({ status: "all" })),
    ).toHaveLength(items.length);
  });

  it("주최 기관과 경품 종류를 함께 좁힌다", () => {
    // 기본 진행중 조건이 남아 있으므로 "다른 기관"의 마감 항목(closed)은 빠진다.
    expect(
      filterQuizItems(items, TODAY, state({ host: "다른 기관" })).map((item) => item.id),
    ).toEqual(["far"]);
    expect(
      filterQuizItems(items, TODAY, state({ host: "다른 기관", status: "all" })).map(
        (item) => item.id,
      ),
    ).toEqual(["far", "closed"]);
    expect(
      filterQuizItems(items, TODAY, state({ prizeType: "커피·기프티콘" })).map(
        (item) => item.id,
      ),
    ).toEqual(["d7"]);
  });

  it("검색어는 제목·기관·경품·태그를 대소문자 구분 없이 훑고 앞뒤 공백을 무시한다", () => {
    // 검색어는 경품 문구가 아니라 제목·기관·경품·태그를 훑는다(today 의 태그가 "커피").
    expect(
      filterQuizItems(items, TODAY, state({ query: "  커피 " })).map((item) => item.id),
    ).toEqual(["today"]);
    expect(
      filterQuizItems(items, TODAY, state({ query: "상품권 5천" })).map((item) => item.id),
    ).toEqual(["today", "d3", "d7", "far"]);
    expect(
      filterQuizItems(items, TODAY, state({ query: "다른 기관" })).map((item) => item.id),
    ).toEqual(["far"]);
    expect(filterQuizItems(items, TODAY, state({ query: "없는말" }))).toEqual([]);
  });

  it("마감 임박 필터와 검색어를 같이 쓰면 두 조건을 모두 만족해야 남는다", () => {
    expect(
      filterQuizItems(items, TODAY, state({ deadline: "d3", query: "오늘" })).map(
        (item) => item.id,
      ),
    ).toEqual(["today"]);
    expect(filterQuizItems(items, TODAY, state({ deadline: "d3", query: "여유" }))).toEqual(
      [],
    );
  });
});

describe("/quiz 정답 확인됨 필터", () => {
  const withAnswers: QuizItem[] = [
    makeQuiz({
      id: "answer-open",
      eventNo: 11,
      endDate: "2026-12-15",
      answers: [{ question: "테스트 문항", answer: "② 정답" }],
    }),
    makeQuiz({ id: "no-answer", eventNo: 12, endDate: "2026-12-16" }),
    makeQuiz({
      id: "answer-closed",
      eventNo: 13,
      endDate: "2026-12-01",
      answers: [{ question: "테스트 문항", answer: "O" }],
    }),
  ];

  it("정답이 한 건이라도 있으면 확인된 정답으로 본다", () => {
    expect(hasConfirmedAnswers(withAnswers[0]!)).toBe(true);
    expect(hasConfirmedAnswers(withAnswers[1]!)).toBe(false);
  });

  it("칩을 켜면 정답이 있는 이벤트만 남고, 기본값(전체)은 모두 보여 준다", () => {
    expect(
      filterQuizItems(withAnswers, TODAY, state()).map((item) => item.id),
    ).toEqual(["answer-open", "no-answer"]);
    expect(
      filterQuizItems(withAnswers, TODAY, state({ answerOnly: true })).map(
        (item) => item.id,
      ),
    ).toEqual(["answer-open"]);
  });

  it("상태를 전체로 두면 마감된 이벤트의 정답도 함께 볼 수 있다", () => {
    expect(
      filterQuizItems(withAnswers, TODAY, state({ answerOnly: true, status: "all" })).map(
        (item) => item.id,
      ),
    ).toEqual(["answer-open", "answer-closed"]);
  });

  it("칩 건수는 칩을 눌렀을 때 실제로 보이는 개수와 같다", () => {
    const counts = answerCounts(withAnswers);
    expect(counts).toEqual({ all: 3, confirmed: 2 });
    const openAndAnswered = filterQuizItems(withAnswers, TODAY, state({ answerOnly: true }));
    expect(openAndAnswered).toHaveLength(1);
    expect(
      answerCounts(withAnswers.filter((item) => isQuizOpen(item, TODAY))).confirmed,
    ).toBe(openAndAnswered.length);
  });

  it("정답 칩은 다른 조건(주최·경품·검색어)과 함께 적용된다", () => {
    expect(
      filterQuizItems(
        withAnswers,
        TODAY,
        state({ answerOnly: true, host: "다른 기관" }),
      ),
    ).toEqual([]);
    expect(
      filterQuizItems(
        withAnswers,
        TODAY,
        state({ answerOnly: true, query: "테스트 이벤트" }),
      ).map((item) => item.id),
    ).toEqual(["answer-open"]);
  });
});

describe("/quiz 목록 정렬", () => {
  it("진행중은 마감이 가까운 순, 마감분은 최근 종료 순으로 뒤에 붙인다", () => {
    const order = sortQuizItems(items, TODAY).map((item) => item.id);
    expect(order).toEqual(["today", "d3", "d7", "far", "closed"]);
  });

  it("마감일이 같으면 고유 번호가 작은 이벤트를 먼저 둔다", () => {
    const sameDay = [
      makeQuiz({ id: "b", eventNo: 9, endDate: "2026-12-11" }),
      makeQuiz({ id: "a", eventNo: 7, endDate: "2026-12-11" }),
    ];
    expect(sortQuizItems(sameDay, TODAY).map((item) => item.eventNo)).toEqual([7, 9]);
  });

  it("원본 배열의 순서는 바꾸지 않는다", () => {
    const before = items.map((item) => item.id);
    sortQuizItems(items, TODAY);
    expect(items.map((item) => item.id)).toEqual(before);
  });
});
