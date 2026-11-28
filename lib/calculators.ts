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
