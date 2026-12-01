import quizzesRaw from "@/data/quizzes.json";
import benefitsRaw from "@/data/benefits.json";
import dealsRaw from "@/data/deals.json";
import { daysUntil } from "@/lib/date";
import type { CuratedDeal } from "@/lib/deals";

export type PrizeType = "네이버페이" | "모바일 상품권" | "커피·기프티콘" | string;

export type QuizItem = {
  id: string;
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
  announceDate?: string | null;
  eligibility: string;
  summary: string;
  howTo: string[];
  link: string;
  linkLabel: string;
  sourceLink?: string;
  tags?: string[];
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

/** 마감 임박 순으로 정렬한 진행중 항목 */
export function openQuizzes(items: QuizItem[], today: string): QuizItem[] {
  return items
    .filter((item) => quizStatus(item, today) === "open")
    .sort((a, b) => a.endDate.localeCompare(b.endDate));
}

/** 카드에 표시할 짧은 경품 문구 */
export function shortPrize(item: QuizItem): string {
  if (item.winners && item.winners > 0) {
    return `${item.prize} · ${item.winners.toLocaleString("ko-KR")}명`;
  }
  return item.prize;
}
