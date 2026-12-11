import aiPlansRaw from "@/data/ai-plans.json";
import type { AiPlan, AiPlanFile, AiUse } from "@/lib/schemas";

/**
 * AI 구독·API 요금 데이터의 단일 진입점.
 *
 * 화면은 이 파일의 헬퍼만 쓰고, 값은 data/ai-plans.json 에서만 고친다.
 * 자동 루틴이 JSON 을 갱신하면 /ai 페이지가 그대로 따라온다.
 */
export const aiPlansData = aiPlansRaw as unknown as AiPlanFile;
export const aiPlans = aiPlansData.plans;
export const aiFx = aiPlansData.fx;

export type AiUseFilter = AiUse | "all";

export const AI_USE_TABS: {
  value: AiUseFilter;
  label: string;
  shortLabel: string;
}[] = [
  { value: "all", label: "전체", shortLabel: "전체" },
  { value: "chat", label: "일반 대화", shortLabel: "대화" },
  { value: "cli", label: "CLI·코딩 에이전트", shortLabel: "CLI" },
  { value: "api", label: "API 키 발급", shortLabel: "API" },
  { value: "share", label: "가족·팀 공유", shortLabel: "공유" },
];

const useLabel: Record<AiUse, string> = {
  chat: "일반 대화",
  cli: "CLI·코딩",
  api: "API 키",
  share: "가족·팀 공유",
};

export function planUseLabels(plan: AiPlan): string {
  return plan.uses.map((use) => useLabel[use]).join(" · ");
}

/** 원화 기준 월 비용. 달러 상품은 데이터의 기준 환율로만 환산한다. */
export function planMonthlyKrw(
  plan: AiPlan,
  usdKrw: number = aiFx.usdKrw,
): number {
  const { amount, currency, period } = plan.price;
  const monthly = period === "year" ? amount / 12 : amount;
  return currency === "KRW" ? monthly : monthly * usdKrw;
}

export function formatMoney(
  amount: number,
  currency: "KRW" | "USD",
): string {
  if (currency === "KRW") {
    return `${Math.round(amount).toLocaleString("ko-KR")}원`;
  }
  return `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

/** 화면 대표 가격: "월 29,000원" / "월 $10" */
export function formatMonthlyPrice(plan: AiPlan): string {
  return `월 ${formatMoney(plan.price.amount, plan.price.currency)}`;
}

/** 달러 상품을 원화로 참고 환산한 문구 */
export function approxMonthlyKrw(
  plan: AiPlan,
  usdKrw: number = aiFx.usdKrw,
): string | null {
  if (plan.price.currency !== "USD") return null;
  return `약 ${Math.round(planMonthlyKrw(plan, usdKrw)).toLocaleString("ko-KR")}원`;
}

/** 연간 결제가 있는 플랜의 연 비용 문구 */
export function formatAnnualPrice(plan: AiPlan): string | null {
  if (!plan.annualPrice) return null;
  return `연 ${formatMoney(plan.annualPrice.amount, plan.annualPrice.currency)}`;
}

export function countPlansByUse(
  plans: AiPlan[],
  use: AiUseFilter,
): number {
  if (use === "all") return plans.length;
  return plans.filter((plan) => plan.uses.includes(use)).length;
}

function normalize(value: string): string {
  return value.toLowerCase().replaceAll(/\s+/g, " ").trim();
}

/** 검색어가 이름·제공자·모델·강점·용도 중 어디에든 걸리면 남긴다. */
export function filterAiPlans(
  plans: AiPlan[],
  { use = "all", query = "" }: { use?: AiUseFilter; query?: string } = {},
): AiPlan[] {
  const needle = normalize(query);
  return plans.filter((plan) => {
    if (use !== "all" && !plan.uses.includes(use)) return false;
    if (needle === "") return true;

    const haystack = normalize(
      [
        plan.name,
        plan.providerName,
        plan.tier,
        plan.tagline,
        plan.bestFor,
        plan.included,
        plan.familyShareNote,
        ...plan.models,
        ...plan.cliTools,
        ...plan.strengths,
        ...plan.limits,
        ...plan.uses.map((item) => useLabel[item]),
      ].join(" "),
    );
    return haystack.includes(needle);
  });
}

export type AiSort = "cost-asc" | "cost-desc";

/**
 * 월 비용순 정렬. 판매가 끝난 플랜은 가격이 낮아도 항상 뒤로 보낸다.
 * 같은 가격이면 이름순으로 안정적으로 정렬한다.
 */
export function sortAiPlans(
  plans: AiPlan[],
  sort: AiSort = "cost-asc",
  usdKrw: number = aiFx.usdKrw,
): AiPlan[] {
  const direction = sort === "cost-asc" ? 1 : -1;
  return [...plans].sort((a, b) => {
    const aEnded = a.status === "ended" ? 1 : 0;
    const bEnded = b.status === "ended" ? 1 : 0;
    if (aEnded !== bEnded) return aEnded - bEnded;

    const diff = planMonthlyKrw(a, usdKrw) - planMonthlyKrw(b, usdKrw);
    if (Math.abs(diff) > 0.5) return diff * direction;
    return a.name.localeCompare(b.name, "ko-KR");
  });
}

export const AI_METHOD_NOTES = [
  "가격은 각 제공자의 공식 요금 페이지에서 확인한 값만 적었습니다.",
  "한국 결제 화면이 원화이거나 부가세를 포함하면 그대로 적고, 달러 상품은 통화를 바꾸지 않았습니다.",
  "달러 상품의 원화 환산은 한국은행 매매기준율(2026-11-28, 1달러 1,336.5원)로 계산한 참고값이며 카드 수수료는 넣지 않았습니다.",
  "사용량 한도·프로모션은 제공자가 예고 없이 바꿀 수 있습니다. 결제 전 공식 페이지에서 다시 확인하세요.",
  "AI 요금제 카드의 링크에는 제휴·추천 수수료가 없습니다. 제휴 링크가 생기면 해당 카드에 대가성 고지를 함께 표시합니다.",
  "무료 AI 개인 비서 피클 초대 링크는 추천 링크입니다. 가입이 이루어지면 초대한 사람과 가입한 사람 모두에게 한도 초기화 티켓이 지급되며, 현금 수수료는 없습니다.",
  "키링(Keyring) 추천인 링크도 운영자가 받은 추천 링크입니다. 링크를 눌러도 결제는 일어나지 않으며, 가입·이용 조건과 혜택은 키링 앱 안내를 따릅니다.",
  "뮤즈(Muse) 초대 코드도 운영자가 받은 초대 코드입니다. 코드를 넣어 가입해도 결제는 일어나지 않으며, 요금제·무료 한도·가입 조건은 확인하지 않아 적지 않았습니다.",
] as const;

/* ------------------------------------------------------------------ */
/* 제휴·전환 슬롯                                                       */
/* ------------------------------------------------------------------ */

/**
 * 제휴 링크 슬롯.
 *
 * 실제 링크(affiliateUrl)가 있고 대가성 고지(disclosureRequired)가 필요할 때만
 * 열린다. 둘 중 하나라도 비어 있으면 null 이라 화면에는 아무것도 붙지 않는다.
 */
export type AffiliateSlot = {
  url: string;
  disclosureRequired: true;
};

export function affiliateSlot(plan: AiPlan): AffiliateSlot | null {
  if (!plan.affiliateUrl) return null;
  if (plan.disclosureRequired !== true) return null;
  return { url: plan.affiliateUrl, disclosureRequired: true };
}

/** 카드의 요금제 버튼이 향할 곳. 제휴 슬롯이 열려 있으면 제휴 링크를 쓴다. */
export function planCtaUrl(plan: AiPlan): string {
  return affiliateSlot(plan)?.url ?? plan.officialUrl;
}

/** 한 플랜이라도 제휴 링크가 붙어 있는지 (안내 문구를 바꿀 때 쓴다) */
export function hasAnyAffiliate(plans: AiPlan[]): boolean {
  return plans.some((plan) => affiliateSlot(plan) !== null);
}

/* ------------------------------------------------------------------ */
/* 구독 vs API 계산기 — 사용량 프리셋과 URL 공유                        */
/* ------------------------------------------------------------------ */

/** 계산기 입력 범위. 화면 슬라이더와 URL 검증이 같은 값을 쓴다. */
export const AI_CALC_LIMITS = {
  tokensMin: 0,
  tokensMax: 300,
  rateMin: 0,
  rateMax: 15,
} as const;

export type AiCalcPreset = {
  id: string;
  label: string;
  /** 월 사용량 (백만 토큰) */
  tokens: number;
  description: string;
};

/** 계산기 위에 놓는 대표 사용량 프리셋 */
export const AI_CALC_PRESETS: readonly AiCalcPreset[] = [
  {
    id: "light",
    label: "라이트 대화",
    tokens: 5,
    description: "하루 30분 안팎 채팅·요약",
  },
  {
    id: "developer",
    label: "일반 개발자",
    tokens: 20,
    description: "매일 코드·문서 작업",
  },
  {
    id: "agent",
    label: "헤비 코딩 에이전트",
    tokens: 80,
    description: "CLI 에이전트를 하루 종일",
  },
];

export type AiCalcValues = { tokens: string; rate: string };

/** 숫자 문자열을 범위 안으로 자르고 소수 자리만 남긴다. 잘못된 값은 null. */
function clampNumber(
  value: string | null | undefined,
  min: number,
  max: number,
  decimals: number,
): number | null {
  if (value === null || value === undefined) return null;
  const cleaned = value.replaceAll(",", "").trim();
  if (cleaned === "") return null;
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed)) return null;
  const clamped = Math.min(max, Math.max(min, parsed));
  return Number(clamped.toFixed(decimals));
}

/**
 * `?tokens=20&rate=3` 같은 쿼리를 계산기 입력값으로 바꾼다.
 * 범위를 벗어난 값은 자르고, 읽을 수 없는 값은 버린다(기본값 유지).
 */
export function parseAiCalcQuery(
  search: string,
): Partial<AiCalcValues> {
  const params = new URLSearchParams(
    search.startsWith("?") ? search.slice(1) : search,
  );
  const result: Partial<AiCalcValues> = {};

  const tokens = clampNumber(
    params.get("tokens"),
    AI_CALC_LIMITS.tokensMin,
    AI_CALC_LIMITS.tokensMax,
    1,
  );
  if (tokens !== null) result.tokens = String(tokens);

  const rate = clampNumber(
    params.get("rate"),
    AI_CALC_LIMITS.rateMin,
    AI_CALC_LIMITS.rateMax,
    2,
  );
  if (rate !== null) result.rate = String(rate);

  return result;
}

/**
 * 계산기 입력값을 공유용 쿼리 문자열로 만든다.
 * 둘 다 읽을 수 없으면 빈 문자열(=파라미터 없음)을 돌려준다.
 */
export function buildAiCalcQuery(values: {
  tokens: string | number;
  rate: string | number;
}): string {
  const parts: string[] = [];
  const tokens = clampNumber(
    String(values.tokens),
    AI_CALC_LIMITS.tokensMin,
    AI_CALC_LIMITS.tokensMax,
    1,
  );
  if (tokens !== null) parts.push(`tokens=${tokens}`);

  const rate = clampNumber(
    String(values.rate),
    AI_CALC_LIMITS.rateMin,
    AI_CALC_LIMITS.rateMax,
    2,
  );
  if (rate !== null) parts.push(`rate=${rate}`);

  return parts.length > 0 ? `?${parts.join("&")}` : "";
}
