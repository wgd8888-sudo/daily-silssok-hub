/**
 * `/deals` 큐레이션 카드의 규칙.
 *
 * 이 파일은 데이터(`data/deals.json`)도, zod(`lib/schemas.ts`)도 읽지 않는다.
 * 필터·정렬은 브라우저에서 즉시 돌아야 해서 클라이언트 번들에 들어가고,
 * 검증 스키마는 서버에서만 쓰기 때문이다. 두 곳이 같은 `DEAL_CATEGORIES` 를
 * 보도록 기준은 이 파일 하나에 둔다.
 *
 * 카드의 링크는 항상 `/go/deal-<id>` 를 거친다. 그 경로가 클릭을 세고
 * (`lib/clicks.ts`), 실제 목적지(제휴 링크 → 없으면 쿠팡 검색 → 내부 페이지)로
 * 307 리다이렉트한다. 제휴 링크(`partnerUrl`)가 비어 있어도 방문자는 빈 버튼을
 * 만나지 않고, 나중에 URL 만 채우면 같은 카드가 수익 링크로 바뀐다.
 */

/** 화면의 필터 칩과 데이터의 `category` 가 함께 쓰는 값. 순서가 곧 노출 순서다. */
export const DEAL_CATEGORIES = [
  "생활/생필품",
  "디지털/가전",
  "식품/건강",
  "무료혜택/앱테크",
] as const;

export type DealCategory = (typeof DEAL_CATEGORIES)[number];

/** 필터 칩의 첫 칸 */
export const DEAL_ALL_CATEGORY = "전체" as const;
export type DealCategoryFilter = DealCategory | typeof DEAL_ALL_CATEGORY;

export const DEAL_SORTS = ["추천순", "할인율순", "인기순"] as const;
export type DealSort = (typeof DEAL_SORTS)[number];

/** 검증된 가격. `list`(정가)가 없으면 할인율을 계산하지 않는다. */
export type DealPrice = {
  now: number;
  list: number | null;
  /** 이 가격을 확인한 날짜 (YYYY-MM-DD) */
  checkedAt: string;
};

/** "이 값 이하면 사는 게 이득" — 우리가 제시하는 구매 기준가 */
export type DealCriteria = {
  /** 단가 기준: "롤 1개당", "100ml당", "1병(2L)당" */
  unitLabel: string;
  buyBelow: number;
};

export type CuratedDeal = {
  id: string;
  category: DealCategory;
  title: string;
  /** 카드에 한 줄로 보이는 "왜 지금" */
  hook: string;
  emoji: string;
  tags: string[];
  criteria: DealCriteria | null;
  price: DealPrice | null;
  /** 판매처 표기: "쿠팡" | "실속허브" */
  store: string;
  /** 제휴 링크가 없을 때 넘길 쿠팡 검색어 (외부 카드) */
  searchQuery: string | null;
  /** 사이트 안 페이지 (내부 카드). 예: "/quiz" */
  href: string | null;
  /** 쿠팡 파트너스 링크 슬롯. 승인·링크 생성 전에는 null */
  partnerUrl: string | null;
  featured: boolean;
};

/** 제휴 링크로 인정하는 호스트 (쿠팡 파트너스 단축 링크) */
export const PARTNER_URL_HOSTS = ["link.coupang.com", "coupa.ng"] as const;

export const COUPANG_SEARCH_BASE = "https://www.coupang.com/np/search";

/* ------------------------------------------------------------------ */
/* 클릭 집계 슬러그                                                     */
/* ------------------------------------------------------------------ */

/** `/go/<slug>` 의 슬러그 접두사. 피클 초대(`pickle-1`)와 겹치지 않게 둔다. */
export const DEAL_CLICK_PREFIX = "deal-";

export function dealClickSlug(id: string): string {
  return `${DEAL_CLICK_PREFIX}${id}`;
}

/** `/go/deal-paper-30roll` → "paper-30roll". 딜 슬러그가 아니면 null. */
export function parseDealClickSlug(slug: string): string | null {
  if (!slug.startsWith(DEAL_CLICK_PREFIX)) return null;
  const id = slug.slice(DEAL_CLICK_PREFIX.length);
  return id.length > 0 ? id : null;
}

export function findDealByClickSlug(
  deals: readonly CuratedDeal[],
  slug: string,
): CuratedDeal | undefined {
  const id = parseDealClickSlug(slug);
  if (!id) return undefined;
  return deals.find((deal) => deal.id === id);
}

/* ------------------------------------------------------------------ */
/* 목적지                                                              */
/* ------------------------------------------------------------------ */

export function coupangSearchUrl(query: string): string {
  return `${COUPANG_SEARCH_BASE}?q=${encodeURIComponent(query.trim())}`;
}

export type DealTarget = {
  url: string;
  /** 제휴(수수료) 링크인지 — 대가성 고지를 붙일지 판단할 때 쓴다. */
  sponsored: boolean;
};

/**
 * 카드가 향할 실제 주소.
 *
 * 우선순위: 쿠팡 파트너스 링크 → 사이트 안 페이지 → 쿠팡 검색 결과.
 * 셋 다 없으면 null 이고, 이때는 검증(`lib/schemas.ts`)에서 데이터를 막는다.
 * `origin` 은 내부 페이지를 절대 주소로 바꿀 때만 쓴다(리다이렉트 응답용).
 */
export function dealTargetUrl(
  deal: CuratedDeal,
  origin: string,
): DealTarget | null {
  if (deal.partnerUrl) {
    return { url: deal.partnerUrl, sponsored: true };
  }
  if (deal.href) {
    try {
      return { url: new URL(deal.href, origin).toString(), sponsored: false };
    } catch {
      return null;
    }
  }
  if (deal.searchQuery) {
    return { url: coupangSearchUrl(deal.searchQuery), sponsored: false };
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* 할인율·필터·정렬                                                     */
/* ------------------------------------------------------------------ */

/** 정가 대비 할인율(%). 정가가 없거나 할인이 없으면 null. */
export function discountRate(deal: CuratedDeal): number | null {
  const price = deal.price;
  if (!price || price.list === null || price.list <= price.now) return null;
  return Math.round(((price.list - price.now) / price.list) * 100);
}

function haystack(deal: CuratedDeal): string {
  return [deal.title, deal.hook, deal.category, deal.store, ...deal.tags]
    .join(" ")
    .toLowerCase();
}

/** 제목·한 줄 요약·태그·카테고리 어디에 있어도 잡히게 한다. */
export function matchesDealQuery(deal: CuratedDeal, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return haystack(deal).includes(needle);
}

export function filterDeals(
  deals: readonly CuratedDeal[],
  filter: { category: DealCategoryFilter; query: string },
): CuratedDeal[] {
  return deals.filter(
    (deal) =>
      (filter.category === DEAL_ALL_CATEGORY ||
        deal.category === filter.category) &&
      matchesDealQuery(deal, filter.query),
  );
}

/** `/go/<slug>` 클릭 수. 키는 `deal-<id>` (API 응답과 같은 모양). */
export type DealClickCounts = Readonly<Record<string, number>>;

/**
 * 정렬. 같은 값이면 원래(큐레이션) 순서를 지키고, 추천순은 `featured` 를 먼저 둔다.
 * 인기순은 클릭 수 → `featured` → 원래 순서로 떨어지므로, 아직 집계가 없으면(0)
 * 추천순과 같은 결과가 된다.
 */
export function sortDeals(
  deals: readonly CuratedDeal[],
  sort: DealSort,
  counts: DealClickCounts = {},
): CuratedDeal[] {
  const indexed = deals.map((deal, index) => ({ deal, index }));

  if (sort === "할인율순") {
    indexed.sort((a, b) => {
      const rateA = discountRate(a.deal) ?? -1;
      const rateB = discountRate(b.deal) ?? -1;
      return rateB - rateA || a.index - b.index;
    });
  } else if (sort === "인기순") {
    indexed.sort((a, b) => {
      const countA = counts[dealClickSlug(a.deal.id)] ?? 0;
      const countB = counts[dealClickSlug(b.deal.id)] ?? 0;
      // 클릭 수가 같으면(아직 집계 전이면) 추천순과 같은 순서로 떨어진다.
      return (
        countB - countA ||
        Number(b.deal.featured) - Number(a.deal.featured) ||
        a.index - b.index
      );
    });
  } else {
    indexed.sort(
      (a, b) =>
        Number(b.deal.featured) - Number(a.deal.featured) || a.index - b.index,
    );
  }

  return indexed.map((entry) => entry.deal);
}

/* ------------------------------------------------------------------ */
/* 화면 문구                                                            */
/* ------------------------------------------------------------------ */

/** 카드 버튼 문구. 외부(쿠팡)는 "최저가 확인", 내부는 "바로 열기". */
export function dealCtaLabel(deal: CuratedDeal): string {
  if (deal.partnerUrl || deal.searchQuery) return "쿠팡 최저가 확인";
  if (deal.category === "무료혜택/앱테크") return "무료로 확인하기";
  return "바로 열기";
}

/** "롤 1개당 300원 이하" 처럼 카드에 보이는 기준가 문구 */
export function criteriaLabel(criteria: DealCriteria): string {
  return `${criteria.unitLabel} ${criteria.buyBelow.toLocaleString("ko-KR")}원 이하`;
}

/** 카테고리별 개수 — 필터 칩 옆 숫자로 쓴다. */
export function countByCategory(
  deals: readonly CuratedDeal[],
): Record<DealCategoryFilter, number> {
  const counts = { [DEAL_ALL_CATEGORY]: deals.length } as Record<
    DealCategoryFilter,
    number
  >;
  for (const category of DEAL_CATEGORIES) {
    counts[category] = deals.filter((deal) => deal.category === category).length;
  }
  return counts;
}
