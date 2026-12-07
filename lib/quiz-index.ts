import { eventCode, type QuizItem } from "@/lib/data";
import { daysUntil } from "@/lib/date";

/**
 * `/quiz` 목록 위의 **번호순 빠른 인덱스**.
 *
 * 이벤트가 20건을 넘어가면서 "016번 상세"를 찾으려면 목록을 훑어야 했다.
 * 번호를 한 줄로 늘어놓고 누르면 상세 안내로 바로 가게 하면, 검색으로
 * 들어온 사람도 원하는 이벤트를 한 번에 열 수 있다.
 *
 * 화면(서버 컴포넌트)에서 계산하지 않고 순수 함수로 꺼내 두는 이유는
 * 필터(`lib/quiz-filter.ts`)와 같다 — 경계값(오늘 마감·D-3·D-7·마감)을
 * 유닛 테스트로 고정할 수 있다.
 */

/** 칩 색 단계: 오늘 마감 / 3일 이내 / 7일 이내 / 여유 / 마감 */
export type QuizIndexTone = "dday" | "soon" | "week" | "open" | "closed";

export type QuizIndexEntry = {
  eventNo: number;
  /** 화면 표기 `#018` */
  code: string;
  id: string;
  title: string;
  host: string;
  /** 상세 안내 경로 */
  href: string;
  /** 마감까지 남은 일수 (오늘이 마감일이면 0, 지났으면 음수) */
  daysLeft: number;
  tone: QuizIndexTone;
  /** 보조기기·툴팁용 한 줄 설명 ("D-3 · 주최") */
  label: string;
};

/** 남은 일수 → 칩 색 단계. `lib/date.ts` 의 dayLabel 과 같은 경계를 쓴다. */
export function quizIndexTone(daysLeft: number): QuizIndexTone {
  if (daysLeft < 0) return "closed";
  if (daysLeft === 0) return "dday";
  if (daysLeft <= 3) return "soon";
  if (daysLeft <= 7) return "week";
  return "open";
}

/** 남은 일수를 화면 문구로 (D-DAY / D-3 / 마감) */
export function quizIndexDayText(daysLeft: number): string {
  if (daysLeft < 0) return "마감";
  if (daysLeft === 0) return "D-DAY";
  return `D-${daysLeft}`;
}

export function quizIndexEntry(item: QuizItem, today: string): QuizIndexEntry {
  const daysLeft = daysUntil(item.endDate, today);
  return {
    eventNo: item.eventNo,
    code: eventCode(item.eventNo),
    id: item.id,
    title: item.title,
    host: item.host,
    href: `/quiz/${item.id}`,
    daysLeft,
    tone: quizIndexTone(daysLeft),
    label: `${quizIndexDayText(daysLeft)} · ${item.host}`,
  };
}

/**
 * 인덱스 전체 — 진행중과 마감을 나누되 각각 번호 오름차순으로 둔다.
 * (목록 카드의 정렬과 달리, 인덱스는 "번호로 찾기"가 목적이라 번호순이 맞다.)
 */
export function quizNumberIndex(
  items: readonly QuizItem[],
  today: string,
): { open: QuizIndexEntry[]; closed: QuizIndexEntry[] } {
  const entries = items
    .map((item) => quizIndexEntry(item, today))
    .sort((a, b) => a.eventNo - b.eventNo);
  return {
    open: entries.filter((entry) => entry.daysLeft >= 0),
    closed: entries.filter((entry) => entry.daysLeft < 0),
  };
}
