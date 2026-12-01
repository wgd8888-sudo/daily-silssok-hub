import { describe, expect, it } from "vitest";
import {
  breakEvenTokensMillions,
  calcPartTimePay,
  calcSalary,
  calcSavings,
  comparePlanVsApi,
  compareUnitPrices,
  currentMinimumWage,
  earnedIncomeDeduction,
  earnedIncomeTaxCredit,
  estimateApiCost,
  incomeTax,
  isSamePrice,
  MINIMUM_WAGES,
  minimumWageForDate,
  unitPrice,
  WEEKS_PER_MONTH,
  type UnitPriceInput,
} from "./calculators";

/** 원 단위 반올림 (테스트 가독성용) */
const round = (value: number) => Math.round(value);

describe("단위가격 비교", () => {
  it("g 단위는 100g당 가격으로 환산한다", () => {
    expect(unitPrice(4_900, 500, "g")).toBeCloseTo(980, 6);
    expect(unitPrice(8_900, 1_000, "g")).toBeCloseTo(890, 6);
    expect(unitPrice(12_900, 1_500, "g")).toBeCloseTo(860, 6);
  });

  it("ml 단위는 100ml당, 개 단위는 1개당으로 환산한다", () => {
    expect(unitPrice(3_600, 1_200, "ml")).toBeCloseTo(300, 6);
    expect(unitPrice(3_000, 12, "count")).toBeCloseTo(250, 6);
    // 개 단위는 100을 곱하지 않는다.
    expect(unitPrice(1_000, 4, "count")).toBeCloseTo(250, 6);
  });

  it.each([
    [0, 500, "g"],
    [-100, 500, "g"],
    [1_000, 0, "g"],
    [1_000, -5, "g"],
    [Number.NaN, 500, "g"],
    [1_000, Number.NaN, "ml"],
    [Number.POSITIVE_INFINITY, 500, "g"],
  ] as const)("계산할 수 없는 입력(%s원, %s, %s)은 null", (price, amount, unit) => {
    expect(unitPrice(price, amount, unit as UnitPriceInput["unit"])).toBeNull();
  });

  it("같은 단위끼리만 최저가를 뽑고 순위는 전체를 비교한다", () => {
    const items: UnitPriceInput[] = [
      { price: 4_900, amount: 500, unit: "g" }, // 980/100g
      { price: 8_900, amount: 1_000, unit: "g" }, // 890/100g
      { price: 12_900, amount: 1_500, unit: "g" }, // 860/100g
      { price: 1_800, amount: 1_000, unit: "ml" }, // 180/100ml
      { price: 3_000, amount: 12, unit: "count" }, // 250/개
    ];
    const result = compareUnitPrices(items);

    expect(result.bestByUnit.g).toBeCloseTo(860, 6);
    expect(result.bestByUnit.ml).toBeCloseTo(180, 6);
    expect(result.bestByUnit.count).toBeCloseTo(250, 6);
    // ml 상품이 전체 1위지만 g 최저가는 아니다.
    expect(result.ranked[0].item.unit).toBe("ml");
    expect(result.ranked).toHaveLength(5);
    expect(result.rows).toHaveLength(5);
  });

  it("값이 비어 있는 항목은 순위와 최저가에서 제외한다", () => {
    const result = compareUnitPrices<UnitPriceInput>([
      { price: 0, amount: 0, unit: "g" },
      { price: 5_000, amount: 500, unit: "g" },
    ]);
    expect(result.rows).toHaveLength(2);
    expect(result.ranked).toHaveLength(1);
    expect(result.bestByUnit.g).toBeCloseTo(1_000, 6);
  });

  it("단가가 같은 상품은 둘 다 최저가로 인식한다", () => {
    const result = compareUnitPrices<UnitPriceInput>([
      { price: 1_000, amount: 1_000, unit: "g" },
      { price: 2_000, amount: 2_000, unit: "g" },
    ]);
    const best = result.rows.filter(
      (row) => row.unitPrice !== null && isSamePrice(row.unitPrice, 100),
    );
    expect(best).toHaveLength(2);
  });
});

describe("예적금 세후 이자", () => {
  it("예금: 1,000만 원·연 3.5%·12개월·일반과세", () => {
    const result = calcSavings({
      mode: "deposit",
      amount: 10_000_000,
      months: 12,
      annualRatePct: 3.5,
      tax: "general",
    });

    expect(result.principalTotal).toBe(10_000_000);
    expect(round(result.grossInterest)).toBe(350_000);
    expect(round(result.taxAmount)).toBe(53_900);
    expect(round(result.netInterest)).toBe(296_100);
    expect(round(result.total)).toBe(10_296_100);
    expect(result.effectiveRatePct).toBeCloseTo(2.961, 3);
  });

  it("적금: 월 50만 원·연 3.5%·12개월은 단리로 113,750원 이자", () => {
    const result = calcSavings({
      mode: "installment",
      amount: 500_000,
      months: 12,
      annualRatePct: 3.5,
      tax: "general",
    });

    expect(result.principalTotal).toBe(6_000_000);
    expect(round(result.grossInterest)).toBe(113_750);
    expect(round(result.taxAmount)).toBe(17_518);
    expect(round(result.netInterest)).toBe(96_233);
    expect(round(result.total)).toBe(6_096_233);
  });

  it("적금 1개월은 한 달치 이자만 붙는다", () => {
    const result = calcSavings({
      mode: "installment",
      amount: 500_000,
      months: 1,
      annualRatePct: 3.5,
      tax: "none",
    });
    expect(result.grossInterest).toBeCloseTo(1_458.333, 3);
    expect(result.total).toBeCloseTo(501_458.333, 3);
  });

  it("세금우대 9.5%와 비과세를 구분한다", () => {
    const base = {
      mode: "deposit" as const,
      amount: 10_000_000,
      months: 12,
      annualRatePct: 3.5,
    };
    const low = calcSavings({ ...base, tax: "low" });
    const none = calcSavings({ ...base, tax: "none" });

    expect(round(low.taxAmount)).toBe(33_250);
    expect(none.taxAmount).toBe(0);
    expect(none.netInterest).toBe(none.grossInterest);
  });

  it("기간이 0이면 이자는 0이고 원금만 남는다", () => {
    const result = calcSavings({
      mode: "deposit",
      amount: 1_000_000,
      months: 0,
      annualRatePct: 4,
      tax: "general",
    });
    expect(result.grossInterest).toBe(0);
    expect(result.total).toBe(1_000_000);
    expect(result.effectiveRatePct).toBe(0);
  });

  it("음수·NaN 입력은 0으로 막고 예외를 던지지 않는다", () => {
    const result = calcSavings({
      mode: "installment",
      amount: Number.NaN,
      months: -3,
      annualRatePct: -1,
      tax: "general",
    });
    expect(result.principalTotal).toBe(0);
    expect(result.grossInterest).toBe(0);
    expect(result.total).toBe(0);
    expect(result.effectiveRatePct).toBe(0);
  });

  it("개월 수는 반올림해 정수로 계산한다", () => {
    const result = calcSavings({
      mode: "deposit",
      amount: 1_200_000,
      months: 12.4,
      annualRatePct: 1,
      tax: "none",
    });
    expect(result.months).toBe(12);
    expect(round(result.grossInterest)).toBe(12_000);
  });
});

describe("연봉 실수령액", () => {
  it("연봉 4,000만 원·부양가족 1명 계산이 알려진 값과 맞는다", () => {
    const result = calcSalary(40_000_000, 1);

    expect(round(result.monthly)).toBe(3_333_333);
    expect(round(result.monthlyPension)).toBe(150_000);
    expect(round(result.monthlyHealth)).toBe(118_167);
    expect(round(result.monthlyCare)).toBe(15_303);
    expect(round(result.monthlyEmployment)).toBe(30_000);
    expect(round(result.monthlyInsurance)).toBe(313_469);
    expect(result.earnedIncomeDeduction).toBe(13_250_000);
    expect(result.basicDeduction).toBe(1_500_000);
    expect(round(result.incomeTaxYear)).toBe(1_244_279);
    expect(round(result.localTaxYear)).toBe(124_428);
    expect(round(result.monthlyNet)).toBe(2_905_805);
    expect(result.deductionRate).toBeCloseTo(0.1283, 4);
  });

  it("부양가족이 늘면 실수령액이 늘어난다", () => {
    const one = calcSalary(60_000_000, 1);
    const four = calcSalary(60_000_000, 4);
    expect(four.monthlyNet).toBeGreaterThan(one.monthlyNet);
  });

  it("연봉이 오르면 실수령액도 오른다", () => {
    const low = calcSalary(30_000_000, 1);
    const high = calcSalary(80_000_000, 1);
    expect(high.monthlyNet).toBeGreaterThan(low.monthlyNet);
    expect(high.deductionRate).toBeGreaterThan(low.deductionRate);
  });

  it("연봉 0원·음수·NaN은 0으로 처리한다", () => {
    for (const gross of [0, -1_000, Number.NaN]) {
      const result = calcSalary(gross, 1);
      expect(result.gross).toBe(0);
      expect(result.yearlyNet).toBe(0);
      expect(result.monthlyNet).toBe(0);
      expect(result.deductionRate).toBe(0);
    }
  });

  it("부양가족 수가 0이나 소수여도 최소 1명으로 보정한다", () => {
    const zero = calcSalary(40_000_000, 0);
    const one = calcSalary(40_000_000, 1);
    const decimal = calcSalary(40_000_000, 2.6);
    expect(zero.monthlyNet).toBeCloseTo(one.monthlyNet, 6);
    expect(decimal.basicDeduction).toBe(4_500_000);
  });

  it("과세표준이 음수가 되지 않는다", () => {
    const result = calcSalary(2_000_000, 6);
    expect(result.taxBase).toBe(0);
    expect(result.incomeTaxYear).toBe(0);
  });

  it("근로소득공제 구간 경계가 끊기지 않는다", () => {
    const points = [
      5_000_000, 15_000_000, 45_000_000, 100_000_000,
    ];
    for (const point of points) {
      expect(earnedIncomeDeduction(point - 1)).toBeLessThanOrEqual(
        earnedIncomeDeduction(point),
      );
      expect(earnedIncomeDeduction(point + 1)).toBeGreaterThanOrEqual(
        earnedIncomeDeduction(point),
      );
    }
  });

  it("산출세액과 세액공제는 음수 구간에서 0을 돌려준다", () => {
    expect(incomeTax(-100)).toBe(0);
    expect(incomeTax(0)).toBe(0);
    expect(earnedIncomeTaxCredit(0, 100_000)).toBe(0);
    expect(earnedIncomeTaxCredit(30_000_000, 0)).toBe(0);
  });
});

describe("AI 구독 vs API 비용", () => {
  const fx = 1_336.5;

  it("월 2,000만 토큰을 100만 토큰당 $3로 쓰면 80,190원", () => {
    const cost = estimateApiCost({
      monthlyTokensMillions: 20,
      usdPerMillionTokens: 3,
      usdKrw: fx,
    });
    expect(cost.usd).toBeCloseTo(60, 6);
    expect(cost.krw).toBeCloseTo(80_190, 3);
  });

  it("손익분기 토큰은 구독료를 API 단가로 나눈 값", () => {
    const breakEven = breakEvenTokensMillions(29_403, 3, fx);
    expect(breakEven).not.toBeNull();
    expect(breakEven as number).toBeCloseTo(7.333, 2);
  });

  it("사용량이 많으면 구독이, 적으면 API가 유리하다", () => {
    const heavy = comparePlanVsApi(29_403, {
      monthlyTokensMillions: 20,
      usdPerMillionTokens: 3,
      usdKrw: fx,
    });
    expect(heavy.cheaper).toBe("plan");
    expect(round(heavy.savingKrw)).toBe(50_787);

    const light = comparePlanVsApi(29_403, {
      monthlyTokensMillions: 2,
      usdPerMillionTokens: 3,
      usdKrw: fx,
    });
    expect(light.cheaper).toBe("api");
    expect(round(light.savingKrw)).toBe(-21_384);
  });

  it("사용량 0이면 API 비용은 0이고 구독이 손해다", () => {
    const result = comparePlanVsApi(29_000, {
      monthlyTokensMillions: 0,
      usdPerMillionTokens: 3,
      usdKrw: fx,
    });
    expect(result.apiMonthlyKrw).toBe(0);
    expect(result.cheaper).toBe("api");
    expect(result.savingKrw).toBe(-29_000);
  });

  it("단가가 0이면 손익분기를 계산하지 않는다", () => {
    expect(breakEvenTokensMillions(29_000, 0, fx)).toBeNull();
    expect(
      comparePlanVsApi(29_000, {
        monthlyTokensMillions: 10,
        usdPerMillionTokens: 0,
        usdKrw: fx,
      }).breakEvenTokensMillions,
    ).toBeNull();
  });

  it("1원 미만 차이는 무승부로 본다", () => {
    const result = comparePlanVsApi(80_190, {
      monthlyTokensMillions: 20,
      usdPerMillionTokens: 3,
      usdKrw: fx,
    });
    expect(result.cheaper).toBe("tie");
  });

  it("비정상 입력은 0으로 막는다", () => {
    const cost = estimateApiCost({
      monthlyTokensMillions: -5,
      usdPerMillionTokens: Number.NaN,
      usdKrw: 0,
    });
    expect(cost.usd).toBe(0);
    expect(cost.krw).toBe(0);
    expect(breakEvenTokensMillions(0, 3, fx)).toBeNull();
  });
});

describe("최저임금 알바 급여·주휴수당", () => {
  const base = { hourlyWage: 10_320, weeklyHours: 20 };

  it("주 20시간이면 주휴 4시간이 붙는다", () => {
    const result = calcPartTimePay(base);
    expect(result.holidayEligible).toBe(true);
    expect(result.weeklyHolidayHours).toBeCloseTo(4, 6);
    expect(result.weeklyBasePay).toBeCloseTo(206_400, 6);
    expect(result.weeklyHolidayPay).toBeCloseTo(41_280, 6);
    expect(result.weeklyPay).toBeCloseTo(247_680, 6);
    expect(result.monthlyPay).toBeCloseTo(247_680 * WEEKS_PER_MONTH, 6);
  });

  it("주 15시간 미만이면 주휴수당이 없다", () => {
    const result = calcPartTimePay({ hourlyWage: 10_320, weeklyHours: 10 });
    expect(result.holidayEligible).toBe(false);
    expect(result.weeklyHolidayHours).toBe(0);
    expect(result.weeklyHolidayPay).toBe(0);
    expect(result.weeklyPay).toBeCloseTo(103_200, 6);
  });

  it("주 15시간 경계는 포함이다", () => {
    const result = calcPartTimePay({ hourlyWage: 10_000, weeklyHours: 15 });
    expect(result.holidayEligible).toBe(true);
    expect(result.weeklyHolidayHours).toBeCloseTo(3, 6);
  });

  it("주휴 시간은 8시간을 넘지 않는다", () => {
    expect(calcPartTimePay({ hourlyWage: 10_320, weeklyHours: 40 }).weeklyHolidayHours).toBe(8);
    // 소정근로가 40시간을 넘겨도 주휴 인정 시간은 8시간이 상한이다.
    expect(calcPartTimePay({ hourlyWage: 10_320, weeklyHours: 52 }).weeklyHolidayHours).toBe(8);
  });

  it("연장근로는 1.5배로 더하고 주휴 산정에는 넣지 않는다", () => {
    const result = calcPartTimePay({
      ...base,
      weeklyOvertimeHours: 5,
    });
    expect(result.weeklyHolidayHours).toBeCloseTo(4, 6);
    expect(result.weeklyOvertimePay).toBeCloseTo(5 * 10_320 * 1.5, 6);
    expect(result.weeklyPay).toBeCloseTo(247_680 + 77_400, 6);
  });

  it("주휴수당을 빼고 계산할 수도 있다", () => {
    const result = calcPartTimePay({ ...base, includeHolidayPay: false });
    expect(result.holidayEligible).toBe(false);
    expect(result.weeklyPay).toBeCloseTo(206_400, 6);
  });

  it("주 40시간 최저임금 월급은 고시된 2,156,880원과 1% 안에서 맞는다", () => {
    const result = calcPartTimePay({ hourlyWage: 10_320, weeklyHours: 40 });
    expect(result.monthlyPay).toBeGreaterThan(2_156_880 * 0.99);
    expect(result.monthlyPay).toBeLessThan(2_156_880 * 1.01);
  });

  it("최저임금보다 낮은 시급을 표시한다", () => {
    const low = calcPartTimePay({
      hourlyWage: 10_000,
      weeklyHours: 20,
      minimumWageHourly: 10_320,
    });
    expect(low.belowMinimumWage).toBe(true);
    expect(low.wageGapPct).toBeCloseTo((10_000 / 10_320 - 1) * 100, 6);

    const ok = calcPartTimePay({
      hourlyWage: 12_000,
      weeklyHours: 20,
      minimumWageHourly: 10_320,
    });
    expect(ok.belowMinimumWage).toBe(false);
    expect(ok.wageGapPct).toBeGreaterThan(0);
  });

  it("같은 근무시간을 최저임금으로 채운 월 급여를 함께 준다", () => {
    const result = calcPartTimePay({
      hourlyWage: 9_000,
      weeklyHours: 20,
      minimumWageHourly: 10_320,
    });
    expect(result.minimumMonthlyPay).toBeCloseTo(10_320 * 24 * WEEKS_PER_MONTH, 6);
  });

  it.each([
    { hourlyWage: Number.NaN, weeklyHours: 20 },
    { hourlyWage: -1_000, weeklyHours: 20 },
    { hourlyWage: 10_320, weeklyHours: 0 },
    { hourlyWage: 10_320, weeklyHours: -4 },
    { hourlyWage: Number.POSITIVE_INFINITY, weeklyHours: 20 },
  ])("잘못된 입력(%j)에도 예외 없이 0으로 계산한다", (input) => {
    const result = calcPartTimePay(input);
    expect(Number.isFinite(result.weeklyPay)).toBe(true);
    expect(result.weeklyPay).toBe(0);
    expect(result.monthlyPay).toBe(0);
    expect(result.belowMinimumWage).toBe(false);
  });
});

describe("연도별 최저임금", () => {
  it("2026년과 2027년 고시값을 시간급·일급·월급으로 함께 갖고 있다", () => {
    for (const wage of MINIMUM_WAGES) {
      expect(wage.daily8).toBe(wage.hourly * 8);
      expect(wage.monthly209).toBe(wage.hourly * 209);
    }
    expect(minimumWageForDate("2026-06-01")).toMatchObject({ year: 2026, hourly: 10_320 });
    expect(minimumWageForDate("2027-06-01")).toMatchObject({ year: 2027, hourly: 10_700 });
  });

  it("연도가 바뀌는 날에 새 고시가 적용된다", () => {
    expect(minimumWageForDate("2026-12-31")?.year).toBe(2026);
    expect(minimumWageForDate("2027-01-01")?.year).toBe(2027);
  });

  it("오늘 기준 최저임금은 날짜 기준 함수와 같은 값을 준다", () => {
    const today = new Date(Date.now() + 9 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    expect(currentMinimumWage()).toEqual(minimumWageForDate(today));
  });

  it("고시보다 이전 날짜이거나 형식이 틀리면 null", () => {
    expect(minimumWageForDate("2025-12-31")).toBeNull();
    expect(minimumWageForDate("2026-13-01")).toBeNull();
    expect(minimumWageForDate("")).toBeNull();
  });
});
