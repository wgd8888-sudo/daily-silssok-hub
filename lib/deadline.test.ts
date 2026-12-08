import { describe, expect, it } from "vitest";
import {
  deadlineEpoch,
  deadlineSortKey,
  formatDeadline,
  hasEndTime,
} from "./deadline";

describe("hasEndTime", () => {
  it("24시간 표기 시각만 통과시킨다", () => {
    expect(hasEndTime("18:00")).toBe(true);
    expect(hasEndTime("00:00")).toBe(true);
    expect(hasEndTime("23:30")).toBe(true);
    expect(hasEndTime("24:00")).toBe(false);
    expect(hasEndTime("9:00")).toBe(false);
    expect(hasEndTime("18:60")).toBe(false);
    expect(hasEndTime("18시")).toBe(false);
    expect(hasEndTime("")).toBe(false);
    expect(hasEndTime(null)).toBe(false);
    expect(hasEndTime(undefined)).toBe(false);
  });
});

describe("deadlineEpoch", () => {
  it("시각이 있으면 그 시각을 마감으로 본다", () => {
    expect(deadlineEpoch("2026-12-09", "18:00")).toBe(
      Date.parse("2026-12-09T18:00:00+09:00"),
    );
  });

  it("시각이 없으면 그날 23:59:59(한국 시간)을 마감으로 본다", () => {
    expect(deadlineEpoch("2026-12-09")).toBe(
      Date.parse("2026-12-09T23:59:59+09:00"),
    );
    expect(deadlineEpoch("2026-12-09", "24:00")).toBe(
      Date.parse("2026-12-09T23:59:59+09:00"),
    );
  });

  it("시각 표기가 있으면 같은 날짜의 시각 없음보다 이르다", () => {
    expect(deadlineEpoch("2026-12-15", "23:00")).toBeLessThan(
      deadlineEpoch("2026-12-15"),
    );
  });
});

describe("formatDeadline", () => {
  it("시각이 있으면 날짜 뒤에 붙인다", () => {
    expect(formatDeadline("2026-12-09", "18:00")).toBe("12월 9일 (수) 18:00");
    expect(formatDeadline("2026-12-15", "23:00")).toBe("12월 15일 (화) 23:00");
  });

  it("시각이 없으면 날짜만 보여 준다(23:59를 단정하지 않는다)", () => {
    expect(formatDeadline("2026-12-09")).toBe("12월 9일 (수)");
    expect(formatDeadline("2026-12-09", null)).toBe("12월 9일 (수)");
  });
});

describe("deadlineSortKey", () => {
  it("같은 날짜면 시각이 이른 쪽이 앞선다", () => {
    const keys = [
      deadlineSortKey("2026-12-09"),
      deadlineSortKey("2026-12-09", "18:00"),
      deadlineSortKey("2026-12-08", "23:30"),
    ].sort();
    expect(keys).toEqual([
      "2026-12-08T23:30",
      "2026-12-09T18:00",
      "2026-12-09T23:59",
    ]);
  });

  it("시각이 없으면 그날 23:59로 정렬한다", () => {
    expect(deadlineSortKey("2026-12-15")).toBe("2026-12-15T23:59");
  });
});
