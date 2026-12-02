import { describe, expect, it } from "vitest";
import { benefitsFaqs } from "./benefits-faq";
import { faqPageJsonLd } from "./seo";

describe("지원금 페이지 자주 묻는 질문", () => {
  it("화면에 보여줄 문답이 4건 이상이다", () => {
    expect(benefitsFaqs.length).toBeGreaterThanOrEqual(4);
    expect(benefitsFaqs.length).toBeLessThanOrEqual(6);
  });

  it("모든 질문이 물음표로 끝나고 답변이 충분히 길다", () => {
    for (const faq of benefitsFaqs) {
      expect(faq.q.endsWith("?")).toBe(true);
      expect(faq.a.length).toBeGreaterThanOrEqual(40);
    }
  });

  it("질문이 중복되지 않는다", () => {
    const questions = benefitsFaqs.map((faq) => faq.q.trim());
    expect(new Set(questions).size).toBe(questions.length);
  });

  it("같은 배열로 FAQPage 구조화 데이터를 만든다", () => {
    const jsonLd = faqPageJsonLd(benefitsFaqs);

    expect(jsonLd["@type"]).toBe("FAQPage");
    expect(jsonLd.mainEntity).toHaveLength(benefitsFaqs.length);
    expect(jsonLd.mainEntity.map((entry) => entry.name)).toEqual(
      benefitsFaqs.map((faq) => faq.q.trim()),
    );
  });

  it("문답에 연락처·이메일 같은 개인정보가 들어가지 않는다", () => {
    const text = benefitsFaqs.map((faq) => `${faq.q} ${faq.a}`).join(" ");

    expect(text).not.toMatch(/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}/);
    expect(text).not.toMatch(/0?1[016789][-. ]?\d{3,4}[-. ]?\d{4}/);
  });

  it("해마다 바뀌는 금액·연도를 답변에 박아 두지 않는다", () => {
    const text = benefitsFaqs.map((faq) => `${faq.q} ${faq.a}`).join(" ");

    expect(text).not.toMatch(/\d{4}년/);
    expect(text).not.toMatch(/\d+만 ?원|\d+천 ?원|\d+원/);
  });
});
