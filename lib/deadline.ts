/**
 * 마감 시각(`endTime`) 계산 유틸.
 *
 * 공지에 "12월 15일 23:00 마감"처럼 시각이 적힌 이벤트는 그날 23:59가 아니라
 * 그 시각에 닫힌다. 시각이 없는 이벤트만 날짜의 끝(23:59:59)을 마감으로 본다.
 * 화면 표기·카운트다운·정렬이 모두 이 파일을 써서 서로 어긋나지 않게 한다.
 */
import { formatDotDate, formatKoreanDate } from "./date";

/** 24시간 표기 시각 (00:00 ~ 23:59) */
const CLOCK_TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** 공지에서 확인한 마감 시각이 있는지 */
export function hasEndTime(endTime?: string | null): endTime is string {
  return typeof endTime === "string" && CLOCK_TIME.test(endTime);
}

/**
 * 마감 시점의 epoch(ms). 시각이 있으면 그 시각, 없으면 그날 23:59:59(한국 시간).
 */
export function deadlineEpoch(endDate: string, endTime?: string | null): number {
  return Date.parse(
    hasEndTime(endTime)
      ? `${endDate}T${endTime}:00+09:00`
      : `${endDate}T23:59:59+09:00`,
  );
}

/** `12월 9일 (수) 18:00` — 시각이 없으면 `12월 9일 (수)` */
export function formatDeadline(
  endDate: string,
  endTime?: string | null,
): string {
  const day = formatKoreanDate(endDate);
  return hasEndTime(endTime) ? `${day} ${endTime}` : day;
}

/**
 * `2026.12.15 23:00` — OG 카드·공유 카드처럼 짧은 자리에 쓰는 표기.
 * 시각이 없으면 날짜만 남겨, 확인하지 않은 시각을 지어내지 않는다.
 */
export function formatDotDeadline(
  endDate: string,
  endTime?: string | null,
): string {
  const day = formatDotDate(endDate);
  return hasEndTime(endTime) ? `${day} ${endTime}` : day;
}

/** 목록 정렬용 키 — 시각이 없으면 그날의 끝으로 본다. */
export function deadlineSortKey(
  endDate: string,
  endTime?: string | null,
): string {
  return `${endDate}T${hasEndTime(endTime) ? endTime : "23:59"}`;
}
