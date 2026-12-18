import type { QuizItem } from "@/lib/data";
import { hasConfirmedAnswers, isQuizOpen, sortQuizItems } from "@/lib/quiz-filter";

/**
 * `/quiz/answers` 정답 모음 페이지의 계산.
 *
 * 상세 페이지의 '확인된 정답' 카드를 한 곳에 모아, "○○ 퀴즈 정답"처럼 정답을
 * 찾는 검색으로 들어온 방문자가 바로 답을 확인하고 상세 안내로 이어지게 한다.
 * 정답이 확인되지 않은 이벤트는 넣지 않는다(추측 금지 — `answers`에 공식
 * 공지·응모 페이지에서 확인한 정답이 있는 이벤트만).
 */

/** 정답이 확인된 이벤트만 진행중(마감 가까운 순) → 마감(최근 마감 순) 순서로 돌려준다. */
export function answeredQuizList(
  items: readonly QuizItem[],
  today: string,
): QuizItem[] {
  return sortQuizItems(items.filter(hasConfirmedAnswers), today);
}

export type AnswerStats = {
  /** 정답을 확인해 둔 이벤트 수 */
  events: number;
  /** 확인된 정답 문항 수(이벤트별 합) */
  questions: number;
  /** 그중 아직 응모할 수 있는 이벤트 수 */
  open: number;
};

/** 정답 모음 머리에 보여 주는 집계. */
export function answerStats(
  items: readonly QuizItem[],
  today: string,
): AnswerStats {
  const answered = items.filter(hasConfirmedAnswers);
  return {
    events: answered.length,
    questions: answered.reduce(
      (sum, item) => sum + (item.answers?.length ?? 0),
      0,
    ),
    open: answered.filter((item) => isQuizOpen(item, today)).length,
  };
}

/** 카드에 붙는 짧은 문항 수 라벨: "정답 3문항". 정답이 없으면 빈 문자열. */
export function answerCountLabel(item: QuizItem): string {
  const count = item.answers?.length ?? 0;
  return count > 0 ? `정답 ${count}문항` : "";
}
