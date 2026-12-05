import { describe, expect, it } from "vitest";
import {
  donationNeededForGift,
  HOMETOWN_GIFTS_VERIFIED_AT,
  HOMETOWN_GIFT_EXAMPLES,
  HOMETOWN_OFFICIAL_LINKS,
  HOMETOWN_SITE,
  HOMETOWN_TIPS,
} from "./hometown-links";
import { HOMETOWN_LIMITS } from "./hometown-tax";

describe("고향사랑기부 공식 링크", () => {
  it("모든 링크가 공식 누리집(ilovegohyang.go.kr) https 주소다", () => {
    for (const link of HOMETOWN_OFFICIAL_LINKS) {
      expect(link.href.startsWith("https://")).toBe(true);
      expect(link.href.startsWith(HOMETOWN_SITE)).toBe(true);
      expect(new URL(link.href).hostname).toBe("www.ilovegohyang.go.kr");
    }
  });

  it("기부·답례품·제도 안내 3개를 서로 다른 주소로 안내한다", () => {
    expect(HOMETOWN_OFFICIAL_LINKS).toHaveLength(3);
    expect(HOMETOWN_OFFICIAL_LINKS.map((link) => link.label)).toEqual([
      "기부하기",
      "답례품몰",
      "제도 안내",
    ]);
    const hrefs = new Set(HOMETOWN_OFFICIAL_LINKS.map((link) => link.href));
    expect(hrefs.size).toBe(HOMETOWN_OFFICIAL_LINKS.length);
    for (const link of HOMETOWN_OFFICIAL_LINKS) {
      expect(link.description.length).toBeGreaterThanOrEqual(5);
      expect(link.description.length).toBeLessThanOrEqual(40);
    }
  });

  it("공식 안내 문구는 3개이고 모두 마침표로 끝난다", () => {
    expect(HOMETOWN_TIPS).toHaveLength(3);
    for (const tip of HOMETOWN_TIPS) {
      expect(tip.endsWith(".")).toBe(true);
      expect(tip.length).toBeLessThanOrEqual(90);
    }
  });
});

describe("답례품 예시", () => {
  it("확인일이 실제 날짜다", () => {
    expect(HOMETOWN_GIFTS_VERIFIED_AT).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Number.isNaN(new Date(`${HOMETOWN_GIFTS_VERIFIED_AT}T00:00:00Z`).getTime())).toBe(false);
  });

  it("예시 품목은 4개이고 이름·지역이 겹치지 않는다", () => {
    expect(HOMETOWN_GIFT_EXAMPLES).toHaveLength(4);
    const names = new Set(HOMETOWN_GIFT_EXAMPLES.map((gift) => gift.name));
    expect(names.size).toBe(HOMETOWN_GIFT_EXAMPLES.length);
    for (const gift of HOMETOWN_GIFT_EXAMPLES) {
      expect(gift.name.trim().length).toBeGreaterThanOrEqual(2);
      expect(gift.region.trim().length).toBeGreaterThanOrEqual(2);
    }
  });

  it("포인트는 1,000원 단위 양수이고 연간 한도 안에서 고를 수 있다", () => {
    for (const gift of HOMETOWN_GIFT_EXAMPLES) {
      expect(gift.points).toBeGreaterThan(0);
      expect(gift.points % 1_000).toBe(0);
      expect(gift.points).toBeLessThanOrEqual(
        HOMETOWN_LIMITS.annualMax * HOMETOWN_LIMITS.giftRate,
      );
    }
  });
});

describe("donationNeededForGift", () => {
  it("30,000P는 기부 10만원과 같다(30% 한도)", () => {
    expect(donationNeededForGift(30_000)).toBe(100_000);
  });

  it("한도에 닿도록 1,000원 올림한다", () => {
    // 10,000 / 0.3 = 33,333.3... → 34,000
    expect(donationNeededForGift(10_000)).toBe(34_000);
    // 40,000 / 0.3 = 133,333.3... → 134,000
    expect(donationNeededForGift(40_000)).toBe(134_000);
    // 70,000 / 0.3 = 233,333.3... → 234,000
    expect(donationNeededForGift(70_000)).toBe(234_000);
  });

  it("모든 예시가 그 기부금의 답례품 한도 안에 들어온다", () => {
    for (const gift of HOMETOWN_GIFT_EXAMPLES) {
      const donation = donationNeededForGift(gift.points);
      expect(Math.floor(donation * HOMETOWN_LIMITS.giftRate)).toBeGreaterThanOrEqual(
        gift.points,
      );
    }
  });

  it("0·음수·NaN은 0원으로 다룬다", () => {
    expect(donationNeededForGift(0)).toBe(0);
    expect(donationNeededForGift(-5_000)).toBe(0);
    expect(donationNeededForGift(Number.NaN)).toBe(0);
  });
});
