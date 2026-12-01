import { describe, expect, it } from "vitest";
import { quizFaqs } from "./quiz-faq";
import { faqPageJsonLd } from "./seo";

describe("퀴즈 페이지 자주 묻는 질문", () => {
  it("화면에 보여줄 문답이 3건 이상이다", () => {
    expect(quizFaqs.length).toBeGreaterThanOrEqual(3);
  });

  it("모든 질문이 물음표로 끝나고 답변이 충분히 길다", () => {
    for (const faq of quizFaqs) {
      expect(faq.q.endsWith("?")).toBe(true);
      expect(faq.a.length).toBeGreaterThanOrEqual(40);
    }
  });

  it("질문이 중복되지 않는다", () => {
    const questions = quizFaqs.map((faq) => faq.q.trim());
    expect(new Set(questions).size).toBe(questions.length);
  });

  it("같은 배열로 FAQPage 구조화 데이터를 만든다", () => {
    const jsonLd = faqPageJsonLd(quizFaqs);

    expect(jsonLd["@type"]).toBe("FAQPage");
    expect(jsonLd.mainEntity).toHaveLength(quizFaqs.length);
    expect(jsonLd.mainEntity.map((entry) => entry.name)).toEqual(
      quizFaqs.map((faq) => faq.q.trim()),
    );
  });

  it("문답에 연락처·이메일 같은 개인정보가 들어가지 않는다", () => {
    const text = quizFaqs.map((faq) => `${faq.q} ${faq.a}`).join(" ");

    expect(text).not.toMatch(/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}/);
    expect(text).not.toMatch(/0?1[016789][-. ]?\d{3,4}[-. ]?\d{4}/);
  });
});
