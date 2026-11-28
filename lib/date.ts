/**
 * 날짜 계산 유틸.
 * 모든 기준일은 한국 시간(Asia/Seoul) 자정 기준으로 맞춘다.
 */

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** 'YYYY-MM-DD' 형식의 오늘 날짜 (한국 시간) */
export function todayInKorea(now: Date = new Date()): string {
  const shifted = new Date(now.getTime() + KST_OFFSET_MS);
  return shifted.toISOString().slice(0, 10);
}

/** 'YYYY-MM-DD' → 한국 시간 자정의 epoch(ms) */
export function koreaMidnight(isoDate: string): number {
  return Date.parse(`${isoDate}T00:00:00+09:00`);
}

/** 마감일까지 남은 일수 (오늘이 마감일이면 0, 지났으면 음수) */
export function daysUntil(endDate: string, today: string): number {
  return Math.round((koreaMidnight(endDate) - koreaMidnight(today)) / DAY_MS);
}

export type DayLabel = {
  /** 화면에 표시할 짧은 문구: D-3, D-DAY, 마감 */
  text: string;
  /** 색상 단계: urgent(3일 이내) | soon(7일 이내) | normal | closed */
  tone: "urgent" | "soon" | "normal" | "closed";
};

export function dayLabel(days: number): DayLabel {
  if (days < 0) return { text: "마감", tone: "closed" };
  if (days === 0) return { text: "D-DAY", tone: "urgent" };
  if (days <= 3) return { text: `D-${days}`, tone: "urgent" };
  if (days <= 7) return { text: `D-${days}`, tone: "soon" };
  return { text: `D-${days}`, tone: "normal" };
}

const WEEKDAY = ["일", "월", "화", "수", "목", "금", "토"];

/** 'YYYY-MM-DD' → '12월 4일 (금)' */
export function formatKoreanDate(isoDate: string): string {
  const d = new Date(koreaMidnight(isoDate) + 12 * 60 * 60 * 1000);
  return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 (${WEEKDAY[d.getUTCDay()]})`;
}

/** 'YYYY-MM-DD' → '2026.12.04' */
export function formatDotDate(isoDate: string): string {
  return isoDate.replaceAll("-", ".");
}

/** 'YYYY-MM-DD' → '2026-11-28T09:00:00+09:00' 같은 표기용 문자열 */
export function toKoreaIsoString(now: Date = new Date()): string {
  const shifted = new Date(now.getTime() + KST_OFFSET_MS);
  return shifted.toISOString().replace("Z", "+09:00");
}
