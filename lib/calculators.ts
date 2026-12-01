/**
 * 생활 계산기 순수 함수 모음.
 *
 * 화면(React 컴포넌트)과 분리해 두어 vitest 로 그대로 검증한다.
 * 입력값이 비정상(NaN, 음수, 0)이어도 예외를 던지지 않고 안전한 값을 돌려준다.
 */

/* ------------------------------------------------------------------ */
/* 1. 단위가격 비교                                                     */
/* ------------------------------------------------------------------ */

/** 무게(g)·부피(ml)·개수(개) */
export type UnitKind = "g" | "ml" | "count";

/** 단위별 비교 기준량 */
export const UNIT_BASE: Record<
  UnitKind,
  { factor: number; label: string; short: string }
> = {
  g: { factor: 100, label: "100g당", short: "/100g" },
  ml: { factor: 100, label: "100ml당", short: "/100ml" },
  count: { factor: 1, label: "1개당", short: "/1개" },
};

export type UnitPriceInput = {
  price: number;
  amount: number;
  unit: UnitKind;
};

export type UnitPriceRow<T> = {
  item: T;
  unitPrice: number | null;
};

export type UnitPriceComparison<T> = {
  rows: UnitPriceRow<T>[];
  /** 단위별 최저 단위가격. 값이 없으면 해당 단위는 빠진다. */
  bestByUnit: Partial<Record<UnitKind, number>>;
  /** 단위가격이 계산된 항목만 낮은 순으로 정렬 */
  ranked: (UnitPriceRow<T> & { unitPrice: number })[];
};

/** 가격·용량으로 단위가격(100g/100ml/1개당)을 구한다. 계산할 수 없으면 null. */
export function unitPrice(
  price: number,
  amount: number,
  unit: UnitKind,
): number | null {
  if (!Number.isFinite(price) || !Number.isFinite(amount)) return null;
  if (price <= 0 || amount <= 0) return null;
  return (price / amount) * UNIT_BASE[unit].factor;
}

/** 같은 단위끼리 비교해 최저 단위가격과 순위를 만든다. */
export function compareUnitPrices<T extends UnitPriceInput>(
  items: T[],
): UnitPriceComparison<T> {
  const rows: UnitPriceRow<T>[] = items.map((item) => ({
    item,
    unitPrice: unitPrice(item.price, item.amount, item.unit),
  }));

  const bestByUnit: Partial<Record<UnitKind, number>> = {};
  for (const row of rows) {
    if (row.unitPrice === null) continue;
    const current = bestByUnit[row.item.unit];
    if (current === undefined || row.unitPrice < current) {
      bestByUnit[row.item.unit] = row.unitPrice;
    }
  }

  const ranked = rows
    .filter(
      (row): row is UnitPriceRow<T> & { unitPrice: number } =>
        row.unitPrice !== null,
    )
    .sort((a, b) => a.unitPrice - b.unitPrice);

  return { rows, bestByUnit, ranked };
}

/** 두 단위가격이 같은 최저가인지(부동소수 오차 허용) */
export function isSamePrice(a: number, b: number): boolean {
  return Math.abs(a - b) < 1e-9;
}

/* ------------------------------------------------------------------ */
/* 2. 예적금 세후 이자                                                  */
/* ------------------------------------------------------------------ */

export type SavingsMode = "deposit" | "installment";
export type SavingsTaxType = "general" | "low" | "none";

/** 이자 과세율 (이자소득세 + 지방소득세) */
export const SAVINGS_TAX_RATES: Record<SavingsTaxType, number> = {
  general: 0.154,
  low: 0.095,
  none: 0,
};

export type SavingsInput = {
  mode: SavingsMode;
  /** 예금은 예치 원금, 적금은 매월 납입액 */
  amount: number;
  months: number;
  /** 연이율 (%) */
  annualRatePct: number;
  tax: SavingsTaxType;
};

export type SavingsResult = {
  mode: SavingsMode;
  amount: number;
  months: number;
  annualRatePct: number;
  tax: SavingsTaxType;
  /** 예금 원금 / 적금 총 납입액 */
  principalTotal: number;
  grossInterest: number;
  taxAmount: number;
  netInterest: number;
  /** 만기 수령액 */
  total: number;
  /** 납입 원금 대비 세후 이자 비율 (%) */
  effectiveRatePct: number;
};

/**
 * 단리 기준 간이 계산.
 * - 예금: 원금 × 연이율 × (개월/12)
 * - 적금: 매월 같은 금액을 납입하고, 납입 월수만큼 이자가 붙는다고 보고
 *   월납입액 × (연이율/12) × (개월 × (개월+1) / 2) 로 계산한다.
 */
export function calcSavings(input: SavingsInput): SavingsResult {
  const amount =
    Number.isFinite(input.amount) && input.amount > 0 ? input.amount : 0;
  const months =
    Number.isFinite(input.months) && input.months > 0
      ? Math.round(input.months)
      : 0;
  const annualRatePct =
    Number.isFinite(input.annualRatePct) && input.annualRatePct > 0
      ? input.annualRatePct
      : 0;
  const annualRate = annualRatePct / 100;
  const taxRate = SAVINGS_TAX_RATES[input.tax] ?? SAVINGS_TAX_RATES.general;

  const grossInterest =
    input.mode === "deposit"
      ? amount * annualRate * (months / 12)
      : amount * (annualRate / 12) * ((months * (months + 1)) / 2);

  const principalTotal =
    input.mode === "deposit" ? amount : amount * months;
  const taxAmount = grossInterest * taxRate;
  const netInterest = grossInterest - taxAmount;
  const total = principalTotal + netInterest;

  return {
    mode: input.mode,
    amount,
    months,
    annualRatePct,
    tax: input.tax,
    principalTotal,
    grossInterest,
    taxAmount,
    netInterest,
    total,
    effectiveRatePct:
      principalTotal > 0 ? (netInterest / principalTotal) * 100 : 0,
  };
}

/* ------------------------------------------------------------------ */
/* 3. 연봉 실수령액                                                     */
/* ------------------------------------------------------------------ */

/** 근로소득공제 (총급여 기준, 소득세법 제47조) */
export function earnedIncomeDeduction(gross: number): number {
  if (!Number.isFinite(gross) || gross <= 0) return 0;
  if (gross <= 5_000_000) return Math.min(gross * 0.7, 3_500_000);
  if (gross <= 15_000_000)
    return Math.min(3_500_000 + (gross - 5_000_000) * 0.4, 9_500_000);
  if (gross <= 45_000_000)
    return Math.min(9_500_000 + (gross - 15_000_000) * 0.15, 14_000_000);
  if (gross <= 100_000_000)
    return Math.min(14_000_000 + (gross - 45_000_000) * 0.05, 20_000_000);
  return 20_000_000 + (gross - 100_000_000) * 0.02;
}

/** 과세표준에 따른 산출세액 (소득세법 제55조) */
export function incomeTax(base: number): number {
  if (!Number.isFinite(base) || base <= 0) return 0;
  if (base <= 14_000_000) return base * 0.06;
  if (base <= 50_000_000) return base * 0.15 - 1_260_000;
  if (base <= 88_000_000) return base * 0.24 - 5_760_000;
  if (base <= 150_000_000) return base * 0.35 - 15_440_000;
  if (base <= 300_000_000) return base * 0.38 - 19_940_000;
  if (base <= 500_000_000) return base * 0.4 - 25_940_000;
  if (base <= 1_000_000_000) return base * 0.42 - 35_940_000;
  return base * 0.45 - 65_940_000;
}

/** 근로소득세액공제 (개략) */
export function earnedIncomeTaxCredit(
  gross: number,
  calculated: number,
): number {
  if (!Number.isFinite(gross) || gross <= 0) return 0;
  if (!Number.isFinite(calculated) || calculated <= 0) return 0;
  if (gross <= 33_000_000) return Math.min(calculated * 0.55, 740_000);
  if (gross <= 70_000_000) return Math.min(calculated * 0.3, 660_000);
  return Math.min(calculated * 0.2, 500_000);
}

/** 근로자 부담 4대보험 요율(2026년 기준 간이) */
export const SALARY_RATES = {
  pension: 0.045,
  health: 0.03545,
  longTermCareOfHealth: 0.1295,
  employment: 0.009,
} as const;

/** 표준세액공제 (연) */
const STANDARD_TAX_CREDIT = 130_000;

export type SalaryResult = {
  /** 연 총급여 */
  gross: number;
  /** 월 급여(세전) */
  monthly: number;
  monthlyPension: number;
  monthlyHealth: number;
  monthlyCare: number;
  monthlyEmployment: number;
  monthlyInsurance: number;
  yearlyInsurance: number;
  earnedIncomeDeduction: number;
  basicDeduction: number;
  taxBase: number;
  incomeTaxYear: number;
  localTaxYear: number;
  monthlyIncomeTax: number;
  monthlyLocalTax: number;
  monthlyTax: number;
  monthlyNet: number;
  yearlyNet: number;
  /** 총급여 대비 공제 비율 (0~1) */
  deductionRate: number;
};

/**
 * 연봉과 부양가족 수(본인 포함)로 월 실수령액을 개략 계산한다.
 * 비과세·상여·연말정산은 반영하지 않은 간이 추정이다.
 */
export function calcSalary(
  grossAnnual: number,
  dependents = 1,
): SalaryResult {
  const gross =
    Number.isFinite(grossAnnual) && grossAnnual > 0 ? grossAnnual : 0;
  const people =
    Number.isFinite(dependents) && dependents >= 1
      ? Math.round(dependents)
      : 1;
  const monthly = gross / 12;

  const monthlyPension = monthly * SALARY_RATES.pension;
  const monthlyHealth = monthly * SALARY_RATES.health;
  const monthlyCare = monthlyHealth * SALARY_RATES.longTermCareOfHealth;
  const monthlyEmployment = monthly * SALARY_RATES.employment;
  const monthlyInsurance =
    monthlyPension + monthlyHealth + monthlyCare + monthlyEmployment;
  const yearlyInsurance = monthlyInsurance * 12;

  const deduction = earnedIncomeDeduction(gross);
  const basicDeduction = 1_500_000 * people;
  const taxBase = Math.max(
    0,
    gross - deduction - basicDeduction - yearlyInsurance,
  );
  const calculated = incomeTax(taxBase);
  const credit = earnedIncomeTaxCredit(gross, calculated);
  const incomeTaxYear = Math.max(
    0,
    calculated - credit - STANDARD_TAX_CREDIT,
  );
  const localTaxYear = incomeTaxYear * 0.1;

  const yearlyNet = gross - yearlyInsurance - incomeTaxYear - localTaxYear;

  return {
    gross,
    monthly,
    monthlyPension,
    monthlyHealth,
    monthlyCare,
    monthlyEmployment,
    monthlyInsurance,
    yearlyInsurance,
    earnedIncomeDeduction: deduction,
    basicDeduction,
    taxBase,
    incomeTaxYear,
    localTaxYear,
    monthlyIncomeTax: incomeTaxYear / 12,
    monthlyLocalTax: localTaxYear / 12,
    monthlyTax: (incomeTaxYear + localTaxYear) / 12,
    monthlyNet: yearlyNet / 12,
    yearlyNet,
    deductionRate: gross > 0 ? 1 - yearlyNet / gross : 0,
  };
}

/* ------------------------------------------------------------------ */
/* 4. AI 구독 vs API 비용                                               */
/* ------------------------------------------------------------------ */

export type ApiCostInput = {
  /** 월 사용량 (백만 토큰) */
  monthlyTokensMillions: number;
  /** API 혼합 단가 (1백만 토큰당 달러) */
  usdPerMillionTokens: number;
  /** 적용 환율 (원/달러) */
  usdKrw: number;
};

/** 순수 토큰 사용량을 종량제 API로 쓸 때의 월 비용 */
export function estimateApiCost(input: ApiCostInput): {
  usd: number;
  krw: number;
} {
  const tokens =
    Number.isFinite(input.monthlyTokensMillions) &&
    input.monthlyTokensMillions > 0
      ? input.monthlyTokensMillions
      : 0;
  const price =
    Number.isFinite(input.usdPerMillionTokens) &&
    input.usdPerMillionTokens > 0
      ? input.usdPerMillionTokens
      : 0;
  const fx =
    Number.isFinite(input.usdKrw) && input.usdKrw > 0 ? input.usdKrw : 0;
  const usd = tokens * price;
  return { usd, krw: usd * fx };
}

/**
 * 구독료와 같은 금액을 API로 쓰려면 몇 백만 토큰을 쓸 수 있는지.
 * 단가가 0이면 비교할 수 없으므로 null.
 */
export function breakEvenTokensMillions(
  planMonthlyKrw: number,
  usdPerMillionTokens: number,
  usdKrw: number,
): number | null {
  if (
    !Number.isFinite(planMonthlyKrw) ||
    planMonthlyKrw <= 0 ||
    !Number.isFinite(usdPerMillionTokens) ||
    usdPerMillionTokens <= 0 ||
    !Number.isFinite(usdKrw) ||
    usdKrw <= 0
  ) {
    return null;
  }
  const planUsd = planMonthlyKrw / usdKrw;
  return planUsd / usdPerMillionTokens;
}

export type PlanVsApiResult = {
  planMonthlyKrw: number;
  apiMonthlyKrw: number;
  /** 플랜이 더 싸면 양수, API가 더 싸면 음수 */
  savingKrw: number;
  cheaper: "plan" | "api" | "tie";
  breakEvenTokensMillions: number | null;
};

/** 같은 사용량에서 구독과 API 중 무엇이 싼지 판단한다. */
export function comparePlanVsApi(
  planMonthlyKrw: number,
  input: ApiCostInput,
): PlanVsApiResult {
  const plan =
    Number.isFinite(planMonthlyKrw) && planMonthlyKrw > 0
      ? planMonthlyKrw
      : 0;
  const api = estimateApiCost(input).krw;
  const savingKrw = api - plan;
  const sameWithinWon = Math.abs(savingKrw) < 1;

  return {
    planMonthlyKrw: plan,
    apiMonthlyKrw: api,
    savingKrw,
    cheaper: sameWithinWon ? "tie" : savingKrw > 0 ? "plan" : "api",
    breakEvenTokensMillions: breakEvenTokensMillions(
      plan,
      input.usdPerMillionTokens,
      input.usdKrw,
    ),
  };
}

/* ------------------------------------------------------------------ */
/* 5. 최저임금 알바 급여·주휴수당                                        */
/* ------------------------------------------------------------------ */

/**
 * 연도별 최저임금 (고용노동부 고시).
 *
 * 2026년: 시간급 10,320원 · 일급 82,560원(8시간) · 월 2,156,880원(209시간)
 *    — 고용노동부 보도자료 2025-08-05, 고시 제2025-47호
 * 2027년: 시간급 10,700원 · 일급 85,600원(8시간) · 월 2,236,300원(209시간)
 *    — 고용노동부 보도자료 2026-08-05, 고시 제2026-60호
 */
export type MinimumWage = {
  year: number;
  hourly: number;
  daily8: number;
  monthly209: number;
  effectiveFrom: string;
};

export const MINIMUM_WAGES: readonly MinimumWage[] = [
  {
    year: 2027,
    hourly: 10_700,
    daily8: 85_600,
    monthly209: 2_236_300,
    effectiveFrom: "2027-01-01",
  },
  {
    year: 2026,
    hourly: 10_320,
    daily8: 82_560,
    monthly209: 2_156_880,
    effectiveFrom: "2026-01-01",
  },
];

/** 1년을 12개월로 나눈 주 수 (365 / 7 / 12 ≈ 4.345). 최저임금 월 환산의 209시간과 같은 기준. */
export const WEEKS_PER_MONTH = 365 / 7 / 12;

/** 주휴수당을 받으려면 필요한 최소 주 소정근로시간 (근로기준법 제55조·시행령 제30조) */
export const HOLIDAY_MIN_WEEKLY_HOURS = 15;

/** 주휴 인정 시간의 상한 (주 40시간 근무자의 유급주휴 8시간) */
const HOLIDAY_MAX_HOURS = 8;

/**
 * 기준 날짜(YYYY-MM-DD)에 적용되는 최저임금.
 * 그 해 고시가 아직 없으면 null (예: 2027-01 이전 데이터만 있을 때 2025년 날짜).
 */
export function minimumWageForDate(dateIso: string): MinimumWage | null {
  const target = dateIso.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(target)) return null;
  // 2026-13-01 같은 값은 문자열 비교로는 통과해 버리므로 실제 날짜인지 확인한다.
  const parsed = new Date(`${target}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return null;
  if (parsed.toISOString().slice(0, 10) !== target) return null;
  const applicable = MINIMUM_WAGES.filter(
    (wage) => wage.effectiveFrom.slice(0, 10) <= target,
  );
  if (applicable.length === 0) return null;
  return applicable.reduce((latest, wage) =>
    wage.year > latest.year ? wage : latest,
  );
}

/** 오늘(한국 시간)에 적용되는 최저임금. 아직 고시 이전이면 null. */
export function currentMinimumWage(): MinimumWage | null {
  const todayIso = new Date(Date.now() + 9 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
  return minimumWageForDate(todayIso);
}

/** 오늘(한국 시간)에 적용되는 최저임금 시급. 고시가 없으면 가장 최근 값. */
function defaultMinimumWageHourly(): number {
  return currentMinimumWage()?.hourly ?? MINIMUM_WAGES[0]?.hourly ?? 0;
}

export type PartTimeInput = {
  /** 시급(원) */
  hourlyWage: number;
  /** 주 소정근로시간 (연장 제외) */
  weeklyHours: number;
  /** 주 연장근로시간 (1.5배 가산) */
  weeklyOvertimeHours?: number;
  /** 주휴수당 포함 여부. 생략하면 주 15시간 이상일 때 자동 포함 */
  includeHolidayPay?: boolean;
  /**
   * 최저임금 비교 기준 시급. 생략하면 오늘(한국 시간)에 적용되는 고시 시급.
   * 계산기에서는 사용자가 고른 연도의 최저임금을 넘긴다.
   */
  minimumWageHourly?: number;
};

export type PartTimeResult = {
  hourlyWage: number;
  weeklyHours: number;
  weeklyOvertimeHours: number;
  /** 주 15시간 이상이라 주휴수당 대상인지 */
  holidayEligible: boolean;
  /** 주휴 인정 시간 (최대 8시간) */
  weeklyHolidayHours: number;
  /** 주 단위 소정근로 급여 */
  weeklyBasePay: number;
  /** 주 단위 연장근로 수당 (1.5배) */
  weeklyOvertimePay: number;
  /** 주 단위 주휴수당 */
  weeklyHolidayPay: number;
  /** 주 단위 합계 */
  weeklyPay: number;
  /** 월 환산 급여(세전) */
  monthlyPay: number;
  /** 연 환산 급여(세전) */
  yearlyPay: number;
  /** 월 환산 근로시간 (주휴·연장 가산 포함) */
  monthlyHours: number;
  /** 같은 근무시간을 최저임금으로 채웠을 때의 월 급여 */
  minimumMonthlyPay: number;
  /** 입력한 시급이 기준 최저임금보다 낮은지 */
  belowMinimumWage: boolean;
  /** 기준 최저임금 대비 시급 차이(%) — 0 이면 동일 */
  wageGapPct: number;
};

/**
 * 시급·주 근무시간으로 주급·월급·주휴수당을 계산한다.
 *
 * - 주휴수당: 주 15시간 이상이면 `주 소정근로시간 / 5` (최대 8시간) × 시급.
 *   연장근로시간은 주휴 산정에서 뺀다.
 * - 연장근로: 1.5배 가산(근로기준법 제56조).
 * - 월 환산: 365/7/12 ≈ 4.345주 — 최저임금 월 209시간과 같은 기준.
 * 4대보험·소득세는 여기서 빼지 않는다(계산기를 쓰는 쪽에서 calcSalary 로 간이 추정).
 */
export function calcPartTimePay(input: PartTimeInput): PartTimeResult {
  const positive = (value: number | undefined) =>
    Number.isFinite(value) && (value as number) > 0 ? (value as number) : 0;

  const hourlyWage = positive(input.hourlyWage);
  const weeklyHours = positive(input.weeklyHours);
  const weeklyOvertimeHours = positive(input.weeklyOvertimeHours);

  const holidayEligible =
    (input.includeHolidayPay ?? true) && weeklyHours >= HOLIDAY_MIN_WEEKLY_HOURS;
  const weeklyHolidayHours = holidayEligible
    ? Math.min(HOLIDAY_MAX_HOURS, weeklyHours / 5)
    : 0;

  const weeklyBasePay = weeklyHours * hourlyWage;
  const weeklyOvertimePay = weeklyOvertimeHours * hourlyWage * 1.5;
  const weeklyHolidayPay = weeklyHolidayHours * hourlyWage;
  const weeklyPay = weeklyBasePay + weeklyOvertimePay + weeklyHolidayPay;

  const monthlyPay = weeklyPay * WEEKS_PER_MONTH;
  const monthlyHours =
    (weeklyHours + weeklyHolidayHours + weeklyOvertimeHours * 1.5) *
    WEEKS_PER_MONTH;

  // 비교 기준은 호출한 쪽이 넘긴 최저임금(사용자가 고른 연도), 없으면 오늘 기준.
  const minimumHourly = positive(input.minimumWageHourly) || defaultMinimumWageHourly();

  return {
    hourlyWage,
    weeklyHours,
    weeklyOvertimeHours,
    holidayEligible,
    weeklyHolidayHours,
    weeklyBasePay,
    weeklyOvertimePay,
    weeklyHolidayPay,
    weeklyPay,
    monthlyPay,
    yearlyPay: monthlyPay * 12,
    monthlyHours,
    minimumMonthlyPay:
      minimumHourly * (weeklyHours + weeklyHolidayHours) * WEEKS_PER_MONTH,
    belowMinimumWage:
      minimumHourly > 0 &&
      hourlyWage > 0 &&
      weeklyHours > 0 &&
      hourlyWage < minimumHourly,
    wageGapPct:
      minimumHourly > 0 && hourlyWage > 0
        ? (hourlyWage / minimumHourly - 1) * 100
        : 0,
  };
}
