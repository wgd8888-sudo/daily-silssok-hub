/**
 * 검색엔진 구조화 데이터(JSON-LD) 도우미.
 *
 * 화면에 보이는 FAQ 문답을 그대로 FAQPage 로 만들어, 같은 내용을 두 곳에서
 * 따로 관리하다 어긋나는 일을 막는다. (`<script type="application/ld+json">`에 넣어 쓴다)
 */

export type Faq = { q: string; a: string };

export type FaqPageJsonLd = {
  "@context": "https://schema.org";
  "@type": "FAQPage";
  mainEntity: {
    "@type": "Question";
    name: string;
    acceptedAnswer: { "@type": "Answer"; text: string };
  }[];
};

/** FAQ 문답 배열을 schema.org FAQPage 객체로 바꾼다. */
export function faqPageJsonLd(faqs: readonly Faq[]): FaqPageJsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q.trim(),
      acceptedAnswer: { "@type": "Answer", text: faq.a.trim() },
    })),
  };
}

export type ItemListEntry = { name: string; url: string };

export type ItemListJsonLd = {
  "@context": "https://schema.org";
  "@type": "ItemList";
  name: string;
  numberOfItems: number;
  itemListElement: {
    "@type": "ListItem";
    position: number;
    name: string;
    url: string;
  }[];
};

/**
 * 목록 페이지의 `ItemList` 구조화 데이터.
 *
 * 화면에 보이는 순서(마감이 가까운 순)를 그대로 쓰므로, `sortQuizItems` 로
 * 정렬한 배열을 넘긴다. `url` 은 canonical 과 맞추려면 절대 주소로 넘긴다.
 */
export function itemListJsonLd(
  entries: readonly ItemListEntry[],
  options: { name: string },
): ItemListJsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: options.name.trim(),
    numberOfItems: entries.length,
    itemListElement: entries.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name.trim(),
      url: entry.url.trim(),
    })),
  };
}
