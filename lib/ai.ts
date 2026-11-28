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
  "이 사이트는 어떤 제공자와도 제휴 관계가 없으며, 링크로 수수료를 받지 않습니다.",
] as const;
