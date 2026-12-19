import { eventCode, quizDetailPath, type QuizItem } from "@/lib/data";
import { stripMarkup } from "@/lib/markup";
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

/* ------------------------------------------------------------------ */
/* 정답 모음 검색·필터                                                  */
/* ------------------------------------------------------------------ */

/** '전체'는 마감된 이벤트까지, '응모 가능'은 지금 응모할 수 있는 이벤트만 본다. */
export type AnswerStatusFilter = "all" | "open";

export type AnswerFilterState = {
  /** 제목·기관·경품·문항·정답·근거에서 찾을 말 (공백으로 여러 낱말 AND 검색) */
  query: string;
  status: AnswerStatusFilter;
};

export const DEFAULT_ANSWER_FILTER: AnswerFilterState = {
  query: "",
  status: "all",
};

/**
 * 검색어가 이벤트의 어디에든 들어 있는지 본다.
 * "지진 O"처럼 띄어 쓴 낱말은 모두 들어 있어야 맞는 것으로 본다(AND).
 * 정답 문장까지 검색 대상에 넣어, 답만 기억나는 방문자도 찾게 한다.
 */
export function matchesAnswerQuery(item: QuizItem, query: string): boolean {
  const tokens = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  if (tokens.length === 0) return true;

  const haystack = [
    item.title,
    item.host,
    item.prize,
    ...(item.tags ?? []),
    ...(item.answers ?? []).flatMap((entry) => [entry.question, entry.answer]),
    item.answerNote ?? "",
  ]
    .join(" ")
    .toLowerCase();

  return tokens.every((token) => haystack.includes(token));
}

/** 정답이 있는 이벤트 중 검색어·상태(전체/응모 가능)에 맞는 것만 남긴다. 순서는 그대로. */
export function filterAnsweredQuiz(
  items: readonly QuizItem[],
  today: string,
  state: AnswerFilterState,
): QuizItem[] {
  return items.filter((item) => {
    if (!hasConfirmedAnswers(item)) return false;
    if (state.status === "open" && !isQuizOpen(item, today)) return false;
    return matchesAnswerQuery(item, state.query);
  });
}

/** 상태 칩에 붙는 건수 — 칩을 눌렀을 때 실제로 보일 개수와 같다. */
export function answerStatusCounts(
  items: readonly QuizItem[],
  today: string,
): Record<AnswerStatusFilter, number> {
  const answered = items.filter(hasConfirmedAnswers);
  return {
    all: answered.length,
    open: answered.filter((item) => isQuizOpen(item, today)).length,
  };
}

/** 정답 복사 문구에 붙이는 기본 주소 */
export const ANSWER_COPY_BASE_URL = "https://silssok.vercel.app";

/**
 * 카드의 '정답 복사' 버튼이 클립보드에 넣는 글.
 * 번호·제목, 문항별 정답, 근거, 상세 안내 주소 순으로 담고 개인정보는 만들지 않는다.
 */
export function answerCopyText(
  item: QuizItem,
  baseUrl: string = ANSWER_COPY_BASE_URL,
): string {
  const base = baseUrl.replace(/\/+$/, "");
  const lines: string[] = [
    `${eventCode(item.eventNo)} ${stripMarkup(item.title)} — 정답`,
  ];
  (item.answers ?? []).forEach((entry, index) => {
    lines.push(
      `${index + 1}. ${stripMarkup(entry.question)} → ${stripMarkup(entry.answer)}`,
    );
  });
  if (item.answerNote) lines.push(`근거: ${stripMarkup(item.answerNote)}`);
  lines.push(`상세 안내: ${base}${quizDetailPath(item)}`);
  return lines.join("\n");
}
