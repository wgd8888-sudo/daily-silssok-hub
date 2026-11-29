import { describe, expect, it } from "vitest";
import type { AiPlan } from "./schemas";
import { aiPlanFileSchema } from "./schemas";
import {
  AI_CALC_LIMITS,
  AI_CALC_PRESETS,
  affiliateSlot,
  aiPlans,
  aiPlansData,
  buildAiCalcQuery,
  countPlansByUse,
  filterAiPlans,
  formatMonthlyPrice,
  hasAnyAffiliate,
  parseAiCalcQuery,
  planCtaUrl,
  planMonthlyKrw,
  sortAiPlans,
} from "./ai";

/** 제휴 슬롯만 확인하면 되는 최소 플랜 객체 */
function planWithSlot(slot: {
  affiliateUrl?: string | null;
  disclosureRequired?: boolean;
}): AiPlan {
  return {
    officialUrl: "https://example.com/pricing",
    affiliateUrl: slot.affiliateUrl,
    disclosureRequired: slot.disclosureRequired,
  } as unknown as AiPlan;
}

describe("AI 데이터", () => {
  it("data/ai-plans.json 이 스키마(제휴 슬롯 포함)를 통과한다", () => {
    const result = aiPlanFileSchema.safeParse(aiPlansData);
    expect(result.success).toBe(true);
    expect(aiPlans.length).toBeGreaterThan(0);
  });

  it("현재 데이터에는 제휴 링크가 없어 안내 배지가 뜨지 않는다", () => {
    for (const plan of aiPlans) {
      expect(affiliateSlot(plan)).toBeNull();
      expect(planCtaUrl(plan)).toBe(plan.officialUrl);
    }
    expect(hasAnyAffiliate(aiPlans)).toBe(false);
  });

  it("affiliateUrl 과 disclosureRequired 가 모두 있어야 제휴 슬롯이 열린다", () => {
    const complete = planWithSlot({
      affiliateUrl: "https://example.com/go/plan",
      disclosureRequired: true,
    });
    expect(affiliateSlot(complete)).toEqual({
      url: "https://example.com/go/plan",
      disclosureRequired: true,
    });
    expect(planCtaUrl(complete)).toBe("https://example.com/go/plan");

    const noDisclosure = planWithSlot({
      affiliateUrl: "https://example.com/go/plan",
      disclosureRequired: false,
    });
    expect(affiliateSlot(noDisclosure)).toBeNull();
    expect(planCtaUrl(noDisclosure)).toBe("https://example.com/pricing");

    const noUrl = planWithSlot({ affiliateUrl: null, disclosureRequired: true });
    expect(affiliateSlot(noUrl)).toBeNull();
  });

  it("월 비용 환산과 판매 종료 정렬이 유지된다", () => {
    const pro = aiPlans.find((plan) => plan.id === "google-ai-pro");
    expect(pro).toBeDefined();
    if (!pro) return;
    expect(formatMonthlyPrice(pro)).toBe("월 29,000원");
    expect(Math.round(planMonthlyKrw(pro))).toBe(29_000);

    const sorted = sortAiPlans(aiPlans, "cost-asc");
    const last = sorted.at(-1);
    expect(last?.status === "ended").toBe(true);
    expect(countPlansByUse(aiPlans, "all")).toBe(aiPlans.length);
    expect(filterAiPlans(aiPlans, { query: "없는검색어" })).toHaveLength(0);
  });
});

describe("구독 vs API 계산기 프리셋·공유 URL", () => {
  it("프리셋은 사용량이 늘어나는 순서이고 범위 안에 있다", () => {
    expect(AI_CALC_PRESETS).toHaveLength(3);
    const tokens = AI_CALC_PRESETS.map((preset) => preset.tokens);
    expect(tokens).toEqual([...tokens].sort((a, b) => a - b));
    for (const preset of AI_CALC_PRESETS) {
      expect(preset.label.length).toBeGreaterThan(0);
      expect(preset.tokens).toBeGreaterThanOrEqual(AI_CALC_LIMITS.tokensMin);
      expect(preset.tokens).toBeLessThanOrEqual(AI_CALC_LIMITS.tokensMax);
    }
  });

  it("쿼리 문자열을 계산기 입력값으로 읽는다", () => {
    expect(parseAiCalcQuery("?tokens=20&rate=3")).toEqual({
      tokens: "20",
      rate: "3",
    });
    expect(parseAiCalcQuery("tokens=5&rate=1.5")).toEqual({
      tokens: "5",
      rate: "1.5",
    });
    expect(parseAiCalcQuery("")).toEqual({});
    expect(parseAiCalcQuery("?foo=bar")).toEqual({});
    expect(parseAiCalcQuery("?tokens=abc&rate=")).toEqual({});
  });

  it("범위를 벗어난 값은 자르고 소수 자리는 다듬는다", () => {
    expect(parseAiCalcQuery("?tokens=500")).toEqual({ tokens: "300" });
    expect(parseAiCalcQuery("?tokens=-10")).toEqual({ tokens: "0" });
    expect(parseAiCalcQuery("?rate=99")).toEqual({ rate: "15" });
    expect(parseAiCalcQuery("?tokens=12.34&rate=2.149")).toEqual({
      tokens: "12.3",
      rate: "2.15",
    });
  });

  it("공유 쿼리는 읽은 값을 그대로 되돌려 준다", () => {
    const query = buildAiCalcQuery({ tokens: "80", rate: "4" });
    expect(query).toBe("?tokens=80&rate=4");
    expect(parseAiCalcQuery(query)).toEqual({ tokens: "80", rate: "4" });

    expect(buildAiCalcQuery({ tokens: 20, rate: 3 })).toBe("?tokens=20&rate=3");
    expect(buildAiCalcQuery({ tokens: "", rate: "" })).toBe("");
    expect(buildAiCalcQuery({ tokens: 999, rate: -1 })).toBe(
      "?tokens=300&rate=0",
    );
  });
});
