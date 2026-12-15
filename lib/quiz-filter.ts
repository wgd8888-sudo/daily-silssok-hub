import type { QuizItem } from "@/lib/data";
import { daysUntil } from "@/lib/date";
import { deadlineSortKey } from "@/lib/deadline";

/**
 * `/quiz` 목록의 필터·정렬 규칙.
 *
 * 화면(QuizBoard)에서 직접 계산하던 조건을 순수 함수로 꺼내 두면, 유닛 테스트로
 * 경계값(오늘 마감·D-3·마감 지난 항목)을 확인할 수 있다.
 */

export type QuizStatusFilter = "open" | "closed" | "all";

/**
 * 마감이 얼마나 임박한 이벤트만 볼지.
 * `d0` 은 오늘이 마지막 날인 이벤트(D-DAY)만 모은다 — 오늘 안에 제출해야 하는
 * 건을 먼저 보려는 방문자가 가장 많이 누르는 칩이다.
 */
export type DeadlineFilter = "all" | "d0" | "d3" | "d7";

export type QuizFilterState = {
  status: QuizStatusFilter;
  host: string;
  prizeType: string;
  query: string;
  deadline: DeadlineFilter;
  /** 공식 페이지에서 정답을 확인해 둔 이벤트만 볼지 (기본: 전체) */
  answerOnly: boolean;
};

export const DEFAULT_QUIZ_FILTER: QuizFilterState = {
  status: "open",
  host: "all",
  prizeType: "all",
  query: "",
  deadline: "all",
  answerOnly: false,
};

/**
 * 상세 페이지에 '확인된 정답' 카드를 그릴 수 있는 이벤트인지.
 * 데이터(`answers`)에 공식 페이지에서 직접 확인한 정답이 한 건이라도 있으면 참이다.
 */
export function hasConfirmedAnswers(item: QuizItem): boolean {
  return (item.answers?.length ?? 0) > 0;
}

/** 마감 임박 칩의 남은 일수 (전체는 null, 오늘 마감은 0) */
export function deadlineWindow(filter: DeadlineFilter): number | null {
  if (filter === "d0") return 0;
  if (filter === "d3") return 3;
  if (filter === "d7") return 7;
  return null;
}

/** 마감일이 지나지 않았으면 진행중 */
export function isQuizOpen(item: QuizItem, today: string): boolean {
  return daysUntil(item.endDate, today) >= 0;
}

/**
 * 마감 임박 필터. 마감이 지난 항목은 어떤 칩에서도 보여 주지 않는다.
 * (오늘이 마감일이면 D-DAY 로 포함)
 */
export function matchesDeadline(
  item: QuizItem,
  today: string,
  deadline: DeadlineFilter,
): boolean {
  const window = deadlineWindow(deadline);
  if (window === null) return true;
  const days = daysUntil(item.endDate, today);
  return days >= 0 && days <= window;
}

/** 진행 상태·주최·경품 종류·검색어·마감 임박을 모두 적용한 목록 */
export function filterQuizItems(
  items: readonly QuizItem[],
  today: string,
  state: QuizFilterState,
): QuizItem[] {
  const needle = state.query.trim().toLowerCase();
  return items.filter((item) => {
    const open = isQuizOpen(item, today);
    if (state.status === "open" && !open) return false;
    if (state.status === "closed" && open) return false;
    if (state.host !== "all" && item.host !== state.host) return false;
    if (state.prizeType !== "all" && item.prizeType !== state.prizeType) return false;
    if (state.answerOnly && !hasConfirmedAnswers(item)) return false;
    if (!matchesDeadline(item, today, state.deadline)) return false;
    if (!needle) return true;
    const haystack = [item.title, item.host, item.prize, ...(item.tags ?? [])]
      .join(" ")
      .toLowerCase();
    return haystack.includes(needle);
  });
}

/**
 * 진행중은 마감이 가까운 순(같은 날짜면 마감 시각이 이른 순), 마감된 이벤트는
 * 최근에 끝난 순으로 뒤에 붙인다.
 * 같은 마감일이면 고유 번호가 작은(먼저 등록한) 이벤트를 먼저 보여 준다.
 */
export function sortQuizItems(
  items: readonly QuizItem[],
  today: string,
): QuizItem[] {
  return [...items].sort((a, b) => {
    const aOpen = isQuizOpen(a, today);
    const bOpen = isQuizOpen(b, today);
    if (aOpen !== bOpen) return aOpen ? -1 : 1;
    const byDate = aOpen
      ? deadlineSortKey(a.endDate, a.endTime).localeCompare(
          deadlineSortKey(b.endDate, b.endTime),
        )
      : deadlineSortKey(b.endDate, b.endTime).localeCompare(
          deadlineSortKey(a.endDate, a.endTime),
        );
    return byDate !== 0 ? byDate : a.eventNo - b.eventNo;
  });
}

/**
 * '정답 확인됨' 칩에 표시할 건수 — 칩을 눌렀을 때 실제로 보일 개수와 같아야 한다.
 * (호출하는 쪽이 정답 조건만 뺀 목록을 넘긴다)
 */
export function answerCounts(items: readonly QuizItem[]): {
  all: number;
  confirmed: number;
} {
  return {
    all: items.length,
    confirmed: items.filter(hasConfirmedAnswers).length,
  };
}

/** 마감 임박 칩에 표시할 건수 — 칩을 눌렀을 때 실제로 보일 개수와 같아야 한다 */
export function deadlineCounts(
  items: readonly QuizItem[],
  today: string,
): Record<DeadlineFilter, number> {
  return {
    all: items.length,
    d0: items.filter((item) => matchesDeadline(item, today, "d0")).length,
    d3: items.filter((item) => matchesDeadline(item, today, "d3")).length,
    d7: items.filter((item) => matchesDeadline(item, today, "d7")).length,
  };
}
