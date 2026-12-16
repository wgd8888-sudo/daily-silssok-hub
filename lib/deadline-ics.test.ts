import { describe, expect, it } from "vitest";
import {
  buildDeadlineIcs,
  deadlineIcsFileName,
  foldIcsLine,
  icsEscape,
  utcStamp,
} from "./deadline-ics";

const base = {
  code: "#036",
  title: "2026년 12월 재정 퀴즈(유보통합 완성 시점)",
  host: "국회예산정책처",
  endDate: "2026-12-31",
  endTime: "18:00",
  url: "https://www.nabo.go.kr/ko/fiscalQuiz/quiz.do?key=2507040020",
  prize: "모바일 커피쿠폰(정답자 추첨, 인원 미공지)",
  now: Date.parse("2026-12-16T00:40:00Z"),
};

/** 접힌 줄을 원래 한 줄로 되돌린다(이어지는 줄은 공백으로 시작). */
function unfold(ics: string): string {
  return ics.replace(/\r\n[ \t]/g, "");
}

describe("마감일 캘린더 파일(.ics)", () => {
  it("마감 시각을 UTC로 바꿔 일정을 마감 30분 전부터 잡는다", () => {
    const ics = buildDeadlineIcs(base);
    // 2026-12-31 18:00 KST = 2026-12-31 09:00 UTC
    expect(ics).toContain("DTEND:20261231T090000Z");
    expect(ics).toContain("DTSTART:20261231T083000Z");
    expect(ics).toContain("DTSTAMP:20261216T004000Z");
  });

  it("공지에 마감 시각이 없으면 그날 23:59를 마감으로 본다", () => {
    const ics = buildDeadlineIcs({ ...base, endTime: undefined });
    // 2026-12-31 23:59:59 KST = 2026-12-31 14:59:59 UTC
    expect(ics).toContain("DTEND:20261231T145959Z");
    expect(ics).toContain("DTSTART:20261231T142959Z");
  });

  it("마감 1시간 전 알림과 공식 링크, 경품을 함께 담는다", () => {
    const ics = buildDeadlineIcs(base);
    const flat = unfold(ics);
    expect(flat).toContain("TRIGGER:-PT30M");
    expect(flat).toContain(`URL:${base.url}`);
    expect(flat).toContain("경품: 모바일 커피쿠폰");
    expect(flat).toContain("[#036] 2026년 12월 재정 퀴즈");
    expect(flat).toContain("BEGIN:VALARM");
    expect(flat.trimEnd().endsWith("END:VCALENDAR")).toBe(true);
  });

  it("쉼표·세미콜론·줄바꿈은 ICS 규칙대로 이스케이프한다", () => {
    expect(icsEscape("경품: 커피, 상품권; 1명\n둘째 줄")).toBe(
      "경품: 커피\\, 상품권\\; 1명\\n둘째 줄",
    );
    const ics = unfold(
      buildDeadlineIcs({ ...base, title: "마감, 확인; 필수" }),
    );
    expect(ics).toContain("마감\\, 확인\\; 필수");
    // 줄바꿈이 그대로 남아 일정이 두 줄로 깨지지 않는다.
    expect(ics.split("\r\n").some((line) => line === "DESCRIPTION:")).toBe(false);
  });

  it("모든 줄이 75바이트 이하이고, 이어 붙이면 원래 값이 된다", () => {
    const ics = buildDeadlineIcs({
      ...base,
      title: "아주 긴 제목 ".repeat(12) + "끝",
    });
    const encoder = new TextEncoder();
    for (const line of ics.split("\r\n")) {
      expect(encoder.encode(line).length, line).toBeLessThanOrEqual(75);
    }
    expect(unfold(ics)).toContain("아주 긴 제목 ".repeat(12) + "끝 마감");
  });

  it("파일 이름은 고유 번호와 마감일로 만든다", () => {
    expect(deadlineIcsFileName("#036", "2026-12-31")).toBe(
      "silssok-036-20261231.ics",
    );
    expect(deadlineIcsFileName("#037", "2026-12-20")).toBe(
      "silssok-037-20261220.ics",
    );
  });

  it("UTC 표기는 초 단위 Z 표기다", () => {
    expect(utcStamp(Date.parse("2026-12-16T09:00:00Z"))).toBe("20261216T090000Z");
  });

  it("접기는 글자 중간을 자르지 않는다(한글 3바이트)", () => {
    const line = "SUMMARY:" + "가".repeat(60);
    const folded = foldIcsLine(line);
    expect(folded).toContain("\r\n ");
    expect(folded.replace(/\r\n /g, "")).toBe(line);
  });
});
