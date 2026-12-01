import { describe, expect, it } from "vitest";
import dealsRaw from "@/data/deals.json";
import { isClickSlug } from "./clicks";
import {
  countByCategory,
  coupangSearchUrl,
  criteriaLabel,
  DEAL_ALL_CATEGORY,
  DEAL_CATEGORIES,
  DEAL_SORTS,
  dealClickSlug,
  dealCtaLabel,
  dealTargetUrl,
  discountRate,
  filterDeals,
  findDealByClickSlug,
  matchesDealQuery,
  parseDealClickSlug,
  PARTNER_URL_HOSTS,
  sortDeals,
  type CuratedDeal,
} from "./deals";
import { dealFileSchema } from "./schemas";

/**
 * /deals 큐레이션 가드레일.
 *
 * 이 페이지는 제휴 카드가 걸린 수익 화면이라, 링크가 비었거나(빈 버튼) 가격
 * 숫자가 지어내진 채로 배포되면 바로 문제가 된다. 데이터·정렬·목적지 계산을
 * 여기서 고정한다.
 */

const data = dealFileSchema.parse(dealsRaw);
const items: CuratedDeal[] = data.curated.items;

function makeDeal(overrides: Partial<CuratedDeal> = {}): CuratedDeal {
  return {
    id: "sample-deal",
    category: "생활/생필품",
    title: "샘플 상품 30개입",
    hook: "샘플용 한 줄 요약입니다. 지금 사야 하는 이유를 적습니다.",
    emoji: "🧪",
    tags: ["샘플"],
    criteria: null,
    price: null,
    store: "쿠팡",
    searchQuery: "샘플 상품",
    href: null,
    partnerUrl: null,
    featured: false,
    ...overrides,
  };
}

describe("큐레이션 데이터", () => {
  it("Zod 스키마를 통과한다", () => {
    expect(data.curated.items.length).toBeGreaterThanOrEqual(3);
  });

  it("id 가 겹치지 않는다", () => {
    const ids = new Set(items.map((item) => item.id));
    expect(ids.size).toBe(items.length);
  });

  it("모든 카드가 클릭 집계가 받는 슬러그 형식이다", () => {
    for (const item of items) {
      const slug = dealClickSlug(item.id);
      expect(isClickSlug(slug)).toBe(true);
      expect(slug.length).toBeLessThanOrEqual(40);
      expect(parseDealClickSlug(slug)).toBe(item.id);
    }
  });

  it("네 카테고리 모두 카드가 있다", () => {
    const counts = countByCategory(items);
    for (const category of DEAL_CATEGORIES) {
      expect(counts[category]).toBeGreaterThan(0);
    }
    expect(counts[DEAL_ALL_CATEGORY]).toBe(items.length);
  });

  it("대가성 문구가 쿠팡 파트너스 규정 문장을 담고 있다", () => {
    expect(data.curated.disclosure).toContain("쿠팡 파트너스");
    expect(data.curated.disclosure).toContain("수수료");
    expect(data.curated.disclosure).toContain("제공받습니다");
  });

  it("제휴 링크는 쿠팡 파트너스 단축 링크만 쓴다 (임의 URL 금지)", () => {
    // 2026-12-01 파트너스 링크 생성 화면에서 확인한 단축 URL 만 채웠다.
    // 링크가 비어 있지 않다면 반드시 link.coupang.com / coupa.ng 여야 한다.
    for (const item of items) {
      if (item.partnerUrl === null) continue;
      const url = new URL(item.partnerUrl);
      expect(url.protocol).toBe("https:");
      expect(PARTNER_URL_HOSTS).toContain(url.hostname.replace(/^www\./, ""));
    }
  });

  it("가격을 적은 카드는 확인일이 있다", () => {
    for (const item of items) {
      if (!item.price) continue;
      expect(item.price.checkedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(item.price.now).toBeGreaterThan(0);
    }
  });
});

describe("카드 목적지", () => {
  const origin = "https://silssok.vercel.app";

  it("모든 카드가 빈 버튼 없이 목적지를 갖는다", () => {
    for (const item of items) {
      expect(dealTargetUrl(item, origin)).not.toBeNull();
    }
  });

  it("쿠팡 카드는 검색 결과로 연결된다", () => {
    const target = dealTargetUrl(
      makeDeal({ searchQuery: "3겹 화장지 30롤" }),
      origin,
    );
    expect(target?.url).toBe(coupangSearchUrl("3겹 화장지 30롤"));
    expect(target?.sponsored).toBe(false);
  });

  it("제휴 링크가 있으면 검색어보다 우선한다", () => {
    const target = dealTargetUrl(
      makeDeal({ partnerUrl: "https://link.coupang.com/a/example" }),
      origin,
    );
    expect(target?.url).toBe("https://link.coupang.com/a/example");
    expect(target?.sponsored).toBe(true);
  });

  it("사이트 안 카드는 절대 주소로 바뀐다", () => {
    const target = dealTargetUrl(
      makeDeal({ store: "실속허브", searchQuery: null, href: "/quiz" }),
      origin,
    );
    expect(target?.url).toBe(`${origin}/quiz`);
    expect(target?.sponsored).toBe(false);
  });

  it("연결할 주소가 없으면 null 이다", () => {
    expect(
      dealTargetUrl(makeDeal({ searchQuery: null, href: null }), origin),
    ).toBeNull();
  });

  it("슬러그로 카드를 찾는다", () => {
    const first = items[0];
    expect(findDealByClickSlug(items, dealClickSlug(first.id))?.id).toBe(
      first.id,
    );
    expect(findDealByClickSlug(items, "pickle-1")).toBeUndefined();
    expect(findDealByClickSlug(items, "deal-")).toBeUndefined();
    expect(findDealByClickSlug(items, "deal-no-such-deal")).toBeUndefined();
  });

  it("버튼 문구가 목적지와 맞다", () => {
    expect(dealCtaLabel(makeDeal())).toBe("쿠팡 최저가 확인");
    expect(
      dealCtaLabel(
        makeDeal({
          store: "실속허브",
          searchQuery: null,
          href: "/quiz",
          category: "무료혜택/앱테크",
        }),
      ),
    ).toBe("무료로 확인하기");
  });
});

describe("할인율", () => {
  it("정가와 판매가가 있으면 반올림한 %를 낸다", () => {
    const deal = makeDeal({
      price: { now: 12900, list: 19900, checkedAt: "2026-12-01" },
    });
    expect(discountRate(deal)).toBe(35);
  });

  it("정가가 없거나 할인이 없으면 null", () => {
    expect(
      discountRate(
        makeDeal({ price: { now: 9900, list: null, checkedAt: "2026-12-01" } }),
      ),
    ).toBeNull();
    expect(
      discountRate(
        makeDeal({
          price: { now: 9900, list: 9900, checkedAt: "2026-12-01" },
        }),
      ),
    ).toBeNull();
    expect(discountRate(makeDeal())).toBeNull();
  });
});

describe("필터", () => {
  it("전체는 모든 카드를 낸다", () => {
    expect(
      filterDeals(items, { category: DEAL_ALL_CATEGORY, query: "" }),
    ).toHaveLength(items.length);
  });

  it("카테고리로 좁힌다", () => {
    const food = filterDeals(items, { category: "식품/건강", query: "" });
    expect(food.length).toBeGreaterThan(0);
    expect(food.every((deal) => deal.category === "식품/건강")).toBe(true);
  });

  it("제목·태그·요약 어디에 있어도 검색된다", () => {
    const byTitle = filterDeals(items, {
      category: DEAL_ALL_CATEGORY,
      query: "화장지",
    });
    expect(byTitle.map((deal) => deal.id)).toContain("paper-30roll");

    const byTag = filterDeals(items, {
      category: DEAL_ALL_CATEGORY,
      query: "무료배송",
    });
    expect(byTag.length).toBeGreaterThan(0);

    expect(
      filterDeals(items, { category: DEAL_ALL_CATEGORY, query: "  생수 " }),
    ).not.toHaveLength(0);
  });

  it("대소문자·없는 단어를 구분한다", () => {
    expect(matchesDealQuery(makeDeal({ tags: ["USB-C"] }), "usb-c")).toBe(true);
    expect(
      filterDeals(items, { category: DEAL_ALL_CATEGORY, query: "없는상품명" }),
    ).toHaveLength(0);
  });

  it("카테고리와 검색어를 함께 적용한다", () => {
    const result = filterDeals(items, {
      category: "생활/생필품",
      query: "화장지",
    });
    expect(result.every((deal) => deal.category === "생활/생필품")).toBe(true);
  });
});

describe("정렬", () => {
  const priced: CuratedDeal[] = [
    makeDeal({ id: "a", featured: false }),
    makeDeal({
      id: "b",
      price: { now: 5000, list: 10000, checkedAt: "2026-12-01" },
    }),
    makeDeal({
      id: "c",
      price: { now: 9000, list: 10000, checkedAt: "2026-12-01" },
    }),
    makeDeal({ id: "d", featured: true }),
  ];

  it("할인율순은 할인율이 큰 카드부터, 나머지는 뒤에 둔다", () => {
    expect(sortDeals(priced, "할인율순").map((deal) => deal.id)).toEqual([
      "b",
      "c",
      "a",
      "d",
    ]);
  });

  it("추천순은 featured 를 먼저 두고 원래 순서를 지킨다", () => {
    expect(sortDeals(items, "추천순").map((deal) => deal.featured)).toEqual([
      ...items.filter((deal) => deal.featured).map(() => true),
      ...items.filter((deal) => !deal.featured).map(() => false),
    ]);
  });

  it("인기순은 클릭 수가 많은 카드부터", () => {
    const counts = {
      [dealClickSlug("a")]: 1,
      [dealClickSlug("b")]: 9,
      [dealClickSlug("c")]: 4,
    };
    expect(sortDeals(priced, "인기순", counts).map((deal) => deal.id)).toEqual([
      "b",
      "c",
      "a",
      "d",
    ]);
  });

  it("집계가 없으면 인기순도 추천순과 같다", () => {
    const all = sortDeals(items, "추천순").map((deal) => deal.id);
    expect(sortDeals(items, "인기순", {}).map((deal) => deal.id)).toEqual(all);
  });

  it("정렬은 원본 배열을 바꾸지 않는다", () => {
    const before = items.map((deal) => deal.id);
    sortDeals(items, "할인율순");
    expect(items.map((deal) => deal.id)).toEqual(before);
  });

  it("정렬 옵션은 세 가지다", () => {
    expect(DEAL_SORTS).toEqual(["추천순", "할인율순", "인기순"]);
  });
});

describe("기준가 문구", () => {
  it("단가와 금액을 한 줄로 만든다", () => {
    expect(criteriaLabel({ unitLabel: "롤 1개당", buyBelow: 300 })).toBe(
      "롤 1개당 300원 이하",
    );
    expect(criteriaLabel({ unitLabel: "1병(2L)당", buyBelow: 250 })).toBe(
      "1병(2L)당 250원 이하",
    );
  });
});
