import { describe, expect, it } from "vitest";
import { faqPageJsonLd } from "./seo";

describe("FAQ 구조화 데이터", () => {
  it("schema.org FAQPage 형식으로 만든다", () => {
    const jsonLd = faqPageJsonLd([{ q: "질문?", a: "답변." }]);

    expect(jsonLd["@context"]).toBe("https://schema.org");
    expect(jsonLd["@type"]).toBe("FAQPage");
    expect(jsonLd.mainEntity).toHaveLength(1);
    expect(jsonLd.mainEntity[0]).toEqual({
      "@type": "Question",
      name: "질문?",
      acceptedAnswer: { "@type": "Answer", text: "답변." },
    });
  });

  it("문답 순서를 그대로 유지하고 앞뒤 공백을 지운다", () => {
    const jsonLd = faqPageJsonLd([
      { q: " 첫 번째 ", a: " 답 1 " },
      { q: "두 번째", a: "답 2" },
      { q: "세 번째", a: "답 3" },
    ]);

    expect(jsonLd.mainEntity.map((entry) => entry.name)).toEqual([
      "첫 번째",
      "두 번째",
      "세 번째",
    ]);
    expect(jsonLd.mainEntity.map((entry) => entry.acceptedAnswer.text)).toEqual([
      "답 1",
      "답 2",
      "답 3",
    ]);
  });

  it("문답이 없으면 빈 mainEntity 를 만든다", () => {
    expect(faqPageJsonLd([]).mainEntity).toEqual([]);
  });

  it("JSON 으로 직렬화해도 깨지지 않는다", () => {
    const jsonLd = faqPageJsonLd([
      { q: "로그인이 필요한가요?", a: "아니요. 입력한 값은 서버로 전송되지 않습니다." },
    ]);

    const parsed = JSON.parse(JSON.stringify(jsonLd)) as {
      mainEntity: { name: string; acceptedAnswer: { text: string } }[];
    };

    expect(parsed.mainEntity[0]?.name).toBe("로그인이 필요한가요?");
    expect(parsed.mainEntity[0]?.acceptedAnswer.text).toContain("서버로 전송되지");
  });
});
