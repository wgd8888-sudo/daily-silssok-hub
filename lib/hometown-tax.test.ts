import { describe, expect, it } from "vitest";
import {
  calcHometownDonation,
  HOMETOWN_CREDIT_RATES,
  HOMETOWN_LIMITS,
  hometownGiftLimit,
  hometownTaxCredit,
} from "./hometown-tax";

describe("고향사랑기부 세액공제 (2026년 기부분)", () => {
  it("10만원 이하는 낸 만큼 그대로 공제한다", () => {
    const result = calcHometownDonation({ donation: 100_000 });
    expect(result.credit).toBe(100_000);
    expect(result.netCost).toBe(0);
    expect(result.creditRatePct).toBeCloseTo(100, 6);
  });

  it("10만원 초과 20만원 이하는 44% 구간이 붙는다 (2026년 신설)", () => {
    // 행정안전부 예시: 20만원 기부 → 14만 4천원 공제
    const result = calcHometownDonation({ donation: 200_000 });
    expect(result.credit).toBe(144_000);
    expect(result.creditRatePct).toBeCloseTo(72, 6);
  });

  it("20만원 초과분은 16.5%로 계산한다", () => {
    // 고향사랑e음 예시: 100만원 기부 → 27만 6천원 공제
    expect(hometownTaxCredit(1_000_000).total).toBe(276_000);
    expect(hometownTaxCredit(300_000).total).toBe(160_500);
    expect(hometownTaxCredit(500_000).total).toBe(193_500);
  });

  it("특별재난지역은 20만원 초과분이 33%가 된다", () => {
    // 100만원 기부 → 10만 + 4.4만 + 80만×33% = 40만 8천원
    expect(hometownTaxCredit(1_000_000, true).total).toBe(408_000);
    // 20만원 이하 구간은 일반 지자체와 같다.
    expect(hometownTaxCredit(200_000, true).total).toBe(144_000);
  });

  it("연간 한도 2,000만원을 넘기면 한도까지만 계산하고 표시한다", () => {
    const result = calcHometownDonation({ donation: 30_000_000 });
    expect(result.donation).toBe(HOMETOWN_LIMITS.annualMax);
    expect(result.exceedsAnnualLimit).toBe(true);
    // 10만 + 4.4만 + (1,980만 × 16.5%) = 341만 1천원
    expect(result.credit).toBe(3_411_000);
    expect(result.giftLimit).toBe(6_000_000);
  });

  it("구간별 공제 내역을 금액이 있는 구간만 돌려준다", () => {
    const bands = hometownTaxCredit(250_000).bands;
    expect(bands.map((band) => band.label)).toEqual([
      "10만원 이하",
      "10만원 초과 20만원 이하",
      "20만원 초과",
    ]);
    expect(bands.map((band) => band.amount)).toEqual([100_000, 100_000, 50_000]);
    expect(bands.every((band) => band.rate > 0)).toBe(true);
    // 합계는 반올림한 총액과 1원 안에서 맞는다.
    const sum = bands.reduce((acc, band) => acc + band.credit, 0);
    expect(Math.abs(sum - hometownTaxCredit(250_000).total)).toBeLessThanOrEqual(1);

    expect(hometownTaxCredit(50_000).bands).toHaveLength(1);
    expect(hometownTaxCredit(0).bands).toHaveLength(0);
  });

  it("공제율 표가 법정 비율(지방소득세 포함)과 맞는다", () => {
    expect(HOMETOWN_CREDIT_RATES).toMatchObject({
      base: 1,
      mid: 0.44,
      top: 0.165,
      disasterTop: 0.33,
    });
  });
});

describe("고향사랑기부 답례품·실속 계산", () => {
  it("답례품 한도는 기부금의 30%를 원 단위로 버린다", () => {
    expect(hometownGiftLimit(100_000)).toBe(30_000);
    expect(hometownGiftLimit(123_456)).toBe(37_036);
    expect(hometownGiftLimit(-1)).toBe(0);
  });

  it("10만원 기부는 답례품이 그대로 이익으로 남는다", () => {
    const result = calcHometownDonation({ donation: 100_000 });
    expect(result.giftLimit).toBe(30_000);
    expect(result.giftValue).toBe(30_000);
    expect(result.netCost).toBe(0);
    expect(result.netBenefit).toBe(30_000);
  });

  it("2026년 규정에서는 20만원까지 손해가 나지 않는다", () => {
    const result = calcHometownDonation({ donation: 200_000 });
    expect(result.netCost).toBe(56_000);
    expect(result.netBenefit).toBe(4_000);
  });

  it("30만원부터는 내 돈이 나간다", () => {
    const result = calcHometownDonation({ donation: 300_000 });
    expect(result.netCost).toBe(139_500);
    expect(result.netBenefit).toBe(-49_500);
  });

  it("답례품을 한도보다 적게 받으면 그만큼 순이익이 줄어든다", () => {
    const result = calcHometownDonation({
      donation: 100_000,
      giftValue: 10_000,
    });
    expect(result.giftValue).toBe(10_000);
    expect(result.netBenefit).toBe(10_000);

    const tooMuch = calcHometownDonation({
      donation: 100_000,
      giftValue: 90_000,
    });
    expect(tooMuch.giftValue).toBe(30_000);
  });

  it("낼 소득세가 모자라면 공제가 깎여 실질 부담이 커진다", () => {
    const result = calcHometownDonation({
      donation: 200_000,
      availableTax: 50_000,
    });
    expect(result.creditBeforeCap).toBe(144_000);
    expect(result.credit).toBe(50_000);
    expect(result.cappedByTax).toBe(true);
    expect(result.netCost).toBe(150_000);
    expect(result.netBenefit).toBe(-90_000);
  });

  it("소득세가 0이면 공제 없이 답례품만 남는다", () => {
    const result = calcHometownDonation({ donation: 100_000, availableTax: 0 });
    expect(result.credit).toBe(0);
    expect(result.cappedByTax).toBe(true);
    expect(result.netCost).toBe(100_000);
    expect(result.netBenefit).toBe(-70_000);
  });

  it("소득세 한도를 넘지 않으면 그대로 공제한다", () => {
    const result = calcHometownDonation({
      donation: 100_000,
      availableTax: 500_000,
    });
    expect(result.credit).toBe(100_000);
    expect(result.cappedByTax).toBe(false);
  });

  it("비정상 입력은 0으로 다룬다", () => {
    for (const donation of [Number.NaN, -50_000, Number.POSITIVE_INFINITY]) {
      const result = calcHometownDonation({ donation });
      expect(result.credit).toBe(0);
      expect(result.giftLimit).toBe(0);
      expect(result.netCost).toBe(0);
      expect(result.netBenefit).toBe(0);
    }
    expect(calcHometownDonation({ donation: 100_000, giftValue: Number.NaN }).giftValue).toBe(0);
  });
});
