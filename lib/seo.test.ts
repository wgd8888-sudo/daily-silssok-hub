import { describe, expect, it } from "vitest";
import { faqPageJsonLd, itemListJsonLd } from "./seo";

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

describe("목록 ItemList 구조화 데이터", () => {
  it("화면 순서를 그대로 position 으로 매기고 개수를 함께 적는다", () => {
    const jsonLd = itemListJsonLd(
      [
        { name: "#001 오늘 마감 이벤트", url: "https://silssok.vercel.app/quiz/a" },
        { name: "#002 내일 마감 이벤트", url: "https://silssok.vercel.app/quiz/b" },
      ],
      { name: " 공공기관 퀴즈·설문 경품 모음 " },
    );

    expect(jsonLd["@context"]).toBe("https://schema.org");
    expect(jsonLd["@type"]).toBe("ItemList");
    expect(jsonLd.name).toBe("공공기관 퀴즈·설문 경품 모음");
    expect(jsonLd.numberOfItems).toBe(2);
    expect(jsonLd.itemListElement.map((entry) => entry.position)).toEqual([1, 2]);
    expect(jsonLd.itemListElement[0]).toEqual({
      "@type": "ListItem",
      position: 1,
      name: "#001 오늘 마감 이벤트",
      url: "https://silssok.vercel.app/quiz/a",
    });
  });

  it("항목이 없으면 빈 목록으로 만든다", () => {
    const jsonLd = itemListJsonLd([], { name: "빈 목록" });
    expect(jsonLd.numberOfItems).toBe(0);
    expect(jsonLd.itemListElement).toEqual([]);
  });

  it("JSON 으로 직렬화해도 깨지지 않는다", () => {
    const jsonLd = itemListJsonLd(
      [{ name: "#016 2026 건강도시 이벤트: 마음건강 4행시 챌린지", url: "https://silssok.vercel.app/quiz/nowon" }],
      { name: "공공기관 퀴즈·설문 경품 모음" },
    );
    const parsed = JSON.parse(JSON.stringify(jsonLd)) as { itemListElement: { name: string }[] };
    expect(parsed.itemListElement[0]?.name).toContain("마음건강");
  });
});
