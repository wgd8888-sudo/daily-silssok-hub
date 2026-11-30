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
