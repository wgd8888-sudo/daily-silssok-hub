import quizzesRaw from "@/data/quizzes.json";
import benefitsRaw from "@/data/benefits.json";
import dealsRaw from "@/data/deals.json";
import { daysUntil } from "@/lib/date";
import { deadlineSortKey } from "@/lib/deadline";
import type { CuratedDeal } from "@/lib/deals";

export type PrizeType = "네이버페이" | "모바일 상품권" | "커피·기프티콘" | string;

export type QuizItem = {
  id: string;
  /** 이벤트 고유 번호 — 화면에는 `#001` 로 보인다. */
  eventNo: number;
  title: string;
  host: string;
  hostType: string;
  category: string;
  prize: string;
  prizeType: PrizeType;
  prizeAmount?: number;
  winners?: number | null;
  entryType: string;
  estimatedMinutes?: number | null;
  startDate: string;
  endDate: string;
  /** 공지에 적힌 마감 시각(HH:MM). 없으면 날짜의 끝을 마감으로 본다. */
  endTime?: string;
  announceDate?: string | null;
  eligibility: string;
  summary: string;
  howTo: string[];
  link: string;
  linkLabel: string;
  sourceLink?: string;
  tags?: string[];
  /**
   * 공식 공지·응모 페이지에서 직접 확인한 정답.
   * 확인하지 못한 문항은 넣지 않는다(상세 페이지가 "직접 확인" 안내로 돌아간다).
   */
  answers?: QuizAnswer[];
  /** 정답의 근거·확인 시점 메모 */
  answerNote?: string;
};

export type QuizAnswer = {
  question: string;
  answer: string;
};

export type QuizFile = {
  updatedAt: string;
  note?: string;
  items: QuizItem[];
};

export type BenefitItem = {
  id: string;
  title: string;
  category: string;
  target: string;
  summary: string;
  steps: string[];
  checkpoints: string[];
  link: string;
  linkLabel: string;
};

export type DealChecklistGroup = {
  id: string;
  title: string;
  description: string;
  items: string[];
};

export const quizData = quizzesRaw as QuizFile;

/**
 * 이벤트 고유 번호를 화면 표기(`#001`)로 바꾼다.
 * 목록 카드·상세 페이지·요약 카드가 모두 이 함수를 써서 표기가 어긋나지 않게 한다.
 */
export function eventCode(eventNo: number): string {
  return `#${String(eventNo).padStart(3, "0")}`;
}

/** 상세 페이지 주소(`/quiz/<id>`) */
export function quizDetailPath(item: Pick<QuizItem, "id">): string {
  return `/quiz/${item.id}`;
}

/** 주소의 id 로 이벤트를 찾는다. 없으면 null. */
export function quizBySlug(slug: string): QuizItem | null {
  return quizData.items.find((item) => item.id === slug) ?? null;
}

/** 고유 번호로 이벤트를 찾는다. 없으면 null. */
export function quizByNo(eventNo: number): QuizItem | null {
  return quizData.items.find((item) => item.eventNo === eventNo) ?? null;
}
export const benefitsData = benefitsRaw as { updatedAt: string; items: BenefitItem[] };
export const dealsData = dealsRaw as {
  updatedAt: string;
  intro: string;
  curated: {
    updatedAt: string;
    note?: string;
    /** 제휴 카드 영역의 대가성 문구 — 화면에서 그대로 보여 준다. */
    disclosure: string;
    items: CuratedDeal[];
  };
  groups: DealChecklistGroup[];
  examples: { label: string; price: number; amount: number; unit: string }[];
};

export type QuizStatus = "open" | "upcoming" | "closed";

export function quizStatus(item: QuizItem, today: string): QuizStatus {
  if (today < item.startDate) return "upcoming";
  const days = daysUntil(item.endDate, today);
  return days < 0 ? "closed" : "open";
}

/** 마감 임박 순으로 정렬한 진행중 항목 (같은 날짜면 마감 시각이 이른 순) */
export function openQuizzes(items: QuizItem[], today: string): QuizItem[] {
  return items
    .filter((item) => quizStatus(item, today) === "open")
    .sort((a, b) =>
      deadlineSortKey(a.endDate, a.endTime).localeCompare(
        deadlineSortKey(b.endDate, b.endTime),
      ),
    );
}

/** 카드에 표시할 짧은 경품 문구 */
export function shortPrize(item: QuizItem): string {
  if (item.winners && item.winners > 0) {
    return `${item.prize} · ${item.winners.toLocaleString("ko-KR")}명`;
  }
  return item.prize;
}
