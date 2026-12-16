/**
 * 마감일 캘린더 저장(`.ics`) 문안 생성기.
 *
 * 상세 페이지에서 "마감일 캘린더에 저장"을 누르면 이 파일이 만든 텍스트를
 * `.ics` 파일로 내려받아, 구글 캘린더·애플 캘린더·아웃룩이 그대로 읽는다.
 * 마감을 놓치지 않게 하는 것이 목적이라 일정은 **마감 30분 전부터 마감 시각까지**
 * 짧게 잡고, 알림은 일정 시작(마감 1시간 전)에 울리게 한다.
 *
 * 여기서 새 사실을 만들지 않는다 — 시간은 `data/quizzes.json` 의 `endDate`·
 * `endTime` 만 쓰고, 시각이 없으면 그날의 끝(23:59)을 마감으로 본다(`deadline.ts`).
 */
import { deadlineEpoch, formatDeadline } from "./deadline";

const CRLF = "\r\n";

/** 일정 길이(분) — 마감 직전에만 잡아 캘린더를 채우지 않게 한다. */
const BLOCK_MINUTES = 30;

/** 알림 시점(분) — 일정 시작과 동시에 울려 결과적으로 마감 1시간 전이 된다. */
const ALARM_MINUTES = 30;

/** ICS 한 줄의 최대 바이트 수(RFC 5545). */
const MAX_LINE_OCTETS = 75;

export type DeadlineIcsInput = {
  /** 화면 표기용 고유 번호 — `#036` */
  code: string;
  title: string;
  host: string;
  endDate: string;
  endTime?: string | null;
  /** 공식 응모 페이지 주소 */
  url: string;
  /** 경품 안내(있으면 설명에 넣는다) */
  prize?: string;
  /** DTSTAMP 에 넣는 현재 시각(epoch ms). 테스트에서 고정값을 넣는다. */
  now?: number;
};

/** ICS 텍스트 값 이스케이프 — 쉼표·세미콜론·역슬래시·줄바꿈. */
export function icsEscape(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r\n|\r|\n/g, "\\n");
}

const encoder = new TextEncoder();

function octets(value: string): number {
  return encoder.encode(value).length;
}

/**
 * 75바이트를 넘는 줄을 RFC 5545 방식으로 접는다(이어지는 줄은 공백으로 시작).
 * 한글은 글자당 3바이트라 글자 중간에서 자르면 깨지므로 문자 단위로 센다.
 */
export function foldIcsLine(line: string): string {
  if (octets(line) <= MAX_LINE_OCTETS) return line;
  const parts: string[] = [];
  let current = "";
  let currentOctets = 0;
  let limit = MAX_LINE_OCTETS;
  for (const char of line) {
    const size = octets(char);
    if (currentOctets + size > limit) {
      parts.push(current);
      current = char;
      currentOctets = size;
      // 이어지는 줄은 앞의 공백 1바이트를 포함해 75바이트를 넘지 않는다.
      limit = MAX_LINE_OCTETS - 1;
      continue;
    }
    current += char;
    currentOctets += size;
  }
  parts.push(current);
  return parts.join(`${CRLF} `);
}

/** epoch(ms) → `20261216T090000Z` */
export function utcStamp(epoch: number): string {
  const iso = new Date(epoch).toISOString();
  return `${iso.slice(0, 4)}${iso.slice(5, 7)}${iso.slice(8, 10)}T${iso.slice(11, 13)}${iso.slice(14, 16)}${iso.slice(17, 19)}Z`;
}

/** 내려받는 파일 이름 — `silssok-036-20261231.ics` */
export function deadlineIcsFileName(code: string, endDate: string): string {
  const number = code.replace(/[^0-9]/g, "");
  return `silssok-${number}-${endDate.replace(/-/g, "")}.ics`;
}

/** 캘린더에 넣을 일정 한 건(`.ics` 전체 텍스트). */
export function buildDeadlineIcs(input: DeadlineIcsInput): string {
  const deadline = deadlineEpoch(input.endDate, input.endTime);
  const start = deadline - BLOCK_MINUTES * 60_000;
  const stamp = utcStamp(input.now ?? Date.now());
  const summary = icsEscape(`[${input.code}] ${input.title} 마감`);
  const description = icsEscape(
    [
      `${input.host} 이벤트 마감일입니다.`,
      input.prize ? `경품: ${input.prize}` : null,
      `마감: ${formatDeadline(input.endDate, input.endTime)}`,
      `응모: ${input.url}`,
      "실속허브에서 정리한 일정입니다. 응모 전 공식 공지를 다시 확인하세요.",
    ]
      .filter((line): line is string => Boolean(line))
      .join("\n"),
  );

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//silssok-hub//quiz deadline//KO",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${deadlineIcsFileName(input.code, input.endDate).replace(/\.ics$/, "")}@silssok.vercel.app`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${utcStamp(start)}`,
    `DTEND:${utcStamp(deadline)}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    `URL:${input.url}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `TRIGGER:-PT${ALARM_MINUTES}M`,
    `DESCRIPTION:${summary}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return `${lines.map(foldIcsLine).join(CRLF)}${CRLF}`;
}
