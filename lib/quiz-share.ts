import {
  eventCode,
  quizDetailPath,
  quizStatus,
  type QuizItem,
} from "@/lib/data";
import { dayLabel, daysUntil, formatDotDate } from "@/lib/date";
import { stripMarkup } from "@/lib/markup";

/**
 * `/quiz/[id]` 상세를 카카오톡·문자로 넘길 때 쓰는 문구.
 *
 * 그냥 주소만 보내면 받은 사람은 무엇을 받았는지 모른 채 열지 않는다. 그래서
 * **경품·마감일·정답 확인 여부**를 한 줄에 담는다. 링크 미리보기 카드는
 * `/quiz/og/[no]` 이미지가 이미 채우므로, 여기서는 텍스트만 짧게 만든다.
 *
 * 개인정보 0건 원칙에 따라 이름·연락처 같은 값은 만들지 않는다(데이터에도 없다).
 */

/** 카카오톡·문자 미리보기에서 잘리지 않도록 잡은 길이 */
export const SHARE_TEXT_LIMIT = 120;

/** `#039 동지 OX 퀴즈 이벤트` — 번호까지 넣어 목록에서 찾기 쉽게 한다. */
export function quizShareTitle(item: QuizItem): string {
  return `${eventCode(item.eventNo)} ${stripMarkup(item.title)}`;
}

/** `팥죽 모바일 교환권 · 2026.12.22 마감 D-5 · 정답 3문항 확인` */
export function quizShareText(item: QuizItem, today: string): string {
  const parts: string[] = [stripMarkup(item.prize)];
  const status = quizStatus(item, today);

  if (status === "closed") {
    parts.push("마감된 이벤트");
  } else if (status === "upcoming") {
    parts.push(`${formatDotDate(item.startDate)} 시작 예정`);
  } else {
    parts.push(`${formatDotDate(item.endDate)} 마감 ${dayLabel(daysUntil(item.endDate, today)).text}`);
  }

  const answers = item.answers?.length ?? 0;
  if (answers > 0) parts.push(`정답 ${answers}문항 확인`);

  return parts.join(" · ");
}

export type QuizShareData = {
  title: string;
  /** 공유 시트에 들어가는 본문(경품·마감·정답 여부) */
  text: string;
  /** 절대 주소 — 상대 경로를 공유하면 받은 쪽에서 열리지 않는다 */
  url: string;
};

export function quizShareData(
  item: QuizItem,
  today: string,
  siteUrl: string,
): QuizShareData {
  const base = siteUrl.replace(/\/+$/, "");
  return {
    title: quizShareTitle(item),
    text: quizShareText(item, today),
    url: `${base}${quizDetailPath(item)}`,
  };
}

/**
 * 공유 시트를 못 쓰는 브라우저에서 클립보드에 넣을 문자열.
 * 붙여 넣는 곳이 메신저라 주소를 마지막 줄에 따로 둔다.
 */
export function quizShareClipboardText(data: QuizShareData): string {
  return `${data.title}\n${data.text}\n${data.url}`;
}
