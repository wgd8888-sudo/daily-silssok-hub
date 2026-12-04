/**
 * 고향사랑기부제 세액공제·답례품 실속 계산 (2026년 기부분 기준).
 *
 * 근거
 * - 조세특례제한법 제58조 제1항(2026-01-01 시행): 10만원 이하 110분의 100,
 *   10만원 초과 20만원 이하 100분의 40, 20만원 초과 2,000만원 이하 100분의 15
 *   (특별재난지역 선포일부터 3개월 이내 기부는 20만원 초과분 100분의 30).
 * - 지방세특례제한법 제167조의2: 소득세에서 공제되는 금액의 10%를 개인지방소득세에서 공제.
 *   그래서 지방소득세를 합친 공제율은 100% · 44% · 16.5%(특별재난지역 33%)가 된다.
 * - 고향사랑 기부금에 관한 법률 시행령 제5조: 답례품은 기부금액의 100분의 30 한도.
 * - 고향사랑e음 안내: 개인당 연간 2,000만원, 답례품은 기부 포인트로 지급되며 유효기간 5년.
 *
 * 화면과 분리해 두어 vitest 로 그대로 검증한다. 입력이 비정상(NaN·음수)이어도
 * 예외를 던지지 않고 0으로 다룬다.
 */

export const HOMETOWN_LIMITS = {
  /** 개인 연간 기부 한도 (원) */
  annualMax: 20_000_000,
  /** 전액 공제 구간 상한 (원) */
  fullCreditMax: 100_000,
  /** 44% 공제 구간 상한 (원) */
  midCreditMax: 200_000,
  /** 답례품 한도 비율 (기부금의 30%) */
  giftRate: 0.3,
  /** 답례품 포인트 유효기간 (년) */
  giftPointYears: 5,
} as const;

/** 지방소득세를 합친 구간별 공제율 */
export const HOMETOWN_CREDIT_RATES = {
  base: 1,
  mid: 0.44,
  top: 0.165,
  disasterTop: 0.33,
} as const;

export type HometownBand = {
  label: string;
  /** 이 구간에 해당하는 기부금 (원) */
  amount: number;
  /** 지방소득세 포함 공제율 (0~1) */
  rate: number;
  /** 이 구간의 세액공제액 (원) */
  credit: number;
};

export type HometownInput = {
  /** 기부금 (원) */
  donation: number;
  /** 특별재난지역으로 선포된 지자체에 선포일부터 3개월 이내 기부했는지 */
  disasterArea?: boolean;
  /**
   * 실제로 받는 답례품 가치 (원). 생략하면 30% 한도를 꽉 채운 것으로 본다.
   * 한도를 넘는 값은 한도로 깎는다.
   */
  giftValue?: number;
  /**
   * 그해 공제받을 수 있는 종합소득산출세액 (원). 생략하면 한도 없음으로 본다.
   * 0을 넣으면 공제가 하나도 적용되지 않는다(낼 소득세가 없는 경우).
   */
  availableTax?: number | null;
};

export type HometownResult = {
  /** 실제 계산에 쓴 기부금 (연간 한도로 깎인 값) */
  donation: number;
  /** 연간 한도(2,000만원)를 넘겨 입력했는지 */
  exceedsAnnualLimit: boolean;
  /** 소득세 한도를 적용하기 전 세액공제액 */
  creditBeforeCap: number;
  /** 실제 적용되는 세액공제액 */
  credit: number;
  /** 소득세 한도 때문에 공제가 깎였는지 */
  cappedByTax: boolean;
  /** 답례품 한도 (기부금의 30%) */
  giftLimit: number;
  /** 실제 답례품 가치 */
  giftValue: number;
  /** 실질 부담액 = 기부금 - 세액공제 */
  netCost: number;
  /** 실속 순이익 = 답례품 가치 - 실질 부담액 */
  netBenefit: number;
  /** 기부금 대비 돌려받는 세금 비율 (%) */
  creditRatePct: number;
  /** 구간별 공제 내역 (해당 금액이 0인 구간은 뺀다) */
  bands: HometownBand[];
};

function safeNumber(value: number | null | undefined): number {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? value
    : 0;
}

/** 기부금의 30% 답례품 한도 (원 단위 버림) */
export function hometownGiftLimit(donation: number): number {
  return Math.floor(safeNumber(donation) * HOMETOWN_LIMITS.giftRate);
}

/** 소득세 한도를 적용하기 전 세액공제액 */
export function hometownTaxCredit(
  donation: number,
  disasterArea = false,
): { total: number; bands: HometownBand[] } {
  const amount = Math.min(
    safeNumber(donation),
    HOMETOWN_LIMITS.annualMax,
  );
  const topRate = disasterArea
    ? HOMETOWN_CREDIT_RATES.disasterTop
    : HOMETOWN_CREDIT_RATES.top;

  const base = Math.min(amount, HOMETOWN_LIMITS.fullCreditMax);
  const mid = Math.min(
    Math.max(amount - HOMETOWN_LIMITS.fullCreditMax, 0),
    HOMETOWN_LIMITS.midCreditMax - HOMETOWN_LIMITS.fullCreditMax,
  );
  const top = Math.max(amount - HOMETOWN_LIMITS.midCreditMax, 0);

  const allBands: HometownBand[] = [
    {
      label: "10만원 이하",
      amount: base,
      rate: HOMETOWN_CREDIT_RATES.base,
      credit: base * HOMETOWN_CREDIT_RATES.base,
    },
    {
      label: "10만원 초과 20만원 이하",
      amount: mid,
      rate: HOMETOWN_CREDIT_RATES.mid,
      credit: mid * HOMETOWN_CREDIT_RATES.mid,
    },
    {
      label: disasterArea ? "20만원 초과 (특별재난지역)" : "20만원 초과",
      amount: top,
      rate: topRate,
      credit: top * topRate,
    },
  ];

  const bands = allBands.filter((band) => band.amount > 0);
  const total = Math.round(
    allBands.reduce((sum, band) => sum + band.credit, 0),
  );

  return { total, bands };
}

/**
 * 기부금·답례품·소득세 한도로 "실질 부담액"과 "실속 순이익"을 계산한다.
 *
 * 세액공제는 그해 종합소득산출세액을 한도로 하므로, 낼 세금이 적으면
 * 공제가 깎이고 실질 부담이 커진다(이월공제 없음).
 */
export function calcHometownDonation(input: HometownInput): HometownResult {
  const rawDonation = safeNumber(input.donation);
  const donation = Math.min(rawDonation, HOMETOWN_LIMITS.annualMax);
  const { total: creditBeforeCap, bands } = hometownTaxCredit(
    donation,
    input.disasterArea ?? false,
  );

  const hasTaxCap =
    typeof input.availableTax === "number" &&
    Number.isFinite(input.availableTax);
  const taxCap = hasTaxCap ? Math.max(0, input.availableTax as number) : null;
  const credit =
    taxCap === null ? creditBeforeCap : Math.min(creditBeforeCap, taxCap);

  const giftLimit = hometownGiftLimit(donation);
  const giftValue =
    input.giftValue === undefined
      ? giftLimit
      : Math.min(safeNumber(input.giftValue), giftLimit);

  const netCost = donation - credit;

  return {
    donation,
    exceedsAnnualLimit: rawDonation > HOMETOWN_LIMITS.annualMax,
    creditBeforeCap,
    credit,
    cappedByTax: taxCap !== null && credit < creditBeforeCap,
    giftLimit,
    giftValue,
    netCost,
    netBenefit: giftValue - netCost,
    creditRatePct: donation > 0 ? (credit / donation) * 100 : 0,
    bands,
  };
}
