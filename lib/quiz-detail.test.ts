import { describe, expect, it } from "vitest";
import { eventCode, quizData } from "@/lib/data";
import { quizFileSchema } from "@/lib/schemas";
import {
  buildQuizDetail,
  quizBreadcrumbJsonLd,
  quizEventJsonLd,
  relatedQuizzes,
  sectionPlainText,
  stripMarkup,
} from "@/lib/quiz-detail";

const TODAY = "2026-12-03";
const SITE = "https://silssok.vercel.app";

describe("이벤트 고유 번호(eventNo)", () => {
  it("모든 항목에 1부터 빠짐없이 붙어 있다", () => {
    const numbers = quizData.items.map((item) => item.eventNo);
    expect(numbers).toHaveLength(quizData.items.length);
    expect(new Set(numbers).size).toBe(numbers.length);
    expect([...numbers].sort((a, b) => a - b)).toEqual(
      Array.from({ length: quizData.items.length }, (_, i) => i + 1),
    );
    for (const no of numbers) {
      expect(Number.isInteger(no)).toBe(true);
      expect(no).toBeGreaterThan(0);
    }
  });

  it("#001 형식으로 표기한다", () => {
    expect(eventCode(1)).toBe("#001");
    expect(eventCode(12)).toBe("#012");
    expect(eventCode(123)).toBe("#123");
  });

  it("스키마가 중복 번호를 막는다", () => {
    const items = quizData.items.map((item, index) =>
      index === 1 ? { ...item, eventNo: quizData.items[0].eventNo } : item,
    );
    const result = quizFileSchema.safeParse({ ...quizData, items });
    expect(result.success).toBe(false);
    expect(
      result.error?.issues.some((issue) => issue.message.includes("중복된 eventNo")),
    ).toBe(true);
  });

  it("스키마가 빠진 번호를 막는다", () => {
    const items = quizData.items.map((item, index) =>
      index === 0 ? { ...item, eventNo: quizData.items.length } : item,
    );
    const result = quizFileSchema.safeParse({ ...quizData, items });
    expect(result.success).toBe(false);
    expect(
      result.error?.issues.some((issue) => issue.message.includes("이 비어 있습니다")),
    ).toBe(true);
  });
});

describe("상세 페이지 본문", () => {
  const details = quizData.items.map((item) => buildQuizDetail(item, TODAY));

  it("모든 이벤트에 ①~⑤ 섹션이 있다", () => {
    for (const detail of details) {
      expect(detail.sections).toHaveLength(5);
      const headings = detail.sections.map((section) => section.heading).join(" ");
      expect(headings).toContain("참여 기간");
      expect(headings).toContain("경품");
      expect(headings).toContain("참여 조건");
      expect(headings).toContain("참여 방법");
      for (const section of detail.sections) {
        expect(section.blocks.length).toBeGreaterThan(0);
      }
    }
  });

  it("설문은 '정답' 대신 '문항'으로 안내한다", () => {
    for (const detail of details) {
      const heading = detail.sections[2].heading;
      if (detail.item.category === "설문") {
        expect(heading).toContain("문항");
      } else {
        expect(heading).toContain("정답");
      }
    }
  });

  it("본문이 1,200자 이상 2,400자 이하다", () => {
    for (const detail of details) {
      expect(detail.charCount, detail.code).toBeGreaterThanOrEqual(1200);
      expect(detail.charCount, detail.code).toBeLessThanOrEqual(2400);
    }
  });

  it("기간·경품·공식 링크 같은 실제 값을 본문에 담는다", () => {
    for (const detail of details) {
      const text = detail.sections.map(sectionPlainText).join("\n");
      expect(text).toContain(detail.item.host);
      expect(text).toContain(detail.item.prize);
      expect(text).toContain(detail.item.link);
      expect(text).toContain(detail.item.endDate.slice(0, 4));
    }
  });

  it("굵게·밑줄·형광펜 표시를 섞어 쓴다", () => {
    for (const detail of details) {
      const raw = detail.sections
        .map((section) =>
          section.blocks
            .flatMap((block) =>
              block.type === "p"
                ? [block.text]
                : block.type === "dl"
                  ? block.items.map((entry) => entry.desc)
                  : block.items,
            )
            .join(" "),
        )
        .join(" ");
      expect(raw, detail.code).toMatch(/\*\*[^*]+\*\*/);
      expect(raw, detail.code).toMatch(/__[^_]+__/);
      expect(raw, detail.code).toMatch(/==[^=]+==/);
    }
  });

  it("확인되지 않은 정답을 지어내지 않는다", () => {
    for (const detail of details) {
      const text = detail.sections.map(sectionPlainText).join("\n");
      expect(text).toContain("공식 응모 페이지");
      if (detail.item.category === "퀴즈") {
        expect(text).toContain("확인되지 않은 정답은 적지 않았습니다");
      }
    }
  });

  it("마감된 이벤트는 마감 상태로 안내한다", () => {
    const closed = details.filter((detail) => detail.status === "closed");
    expect(closed.length).toBeGreaterThan(0);
    for (const detail of closed) {
      expect(detail.ddayText).toBe("마감");
      const text = detail.sections.map(sectionPlainText).join("\n");
      expect(text).toContain("마감");
    }
    for (const detail of details.filter((entry) => entry.status === "open")) {
      expect(detail.ddayText).toMatch(/^D-/);
    }
  });

  it("복사 텍스트에는 마커가 없고 핵심 정보가 들어간다", () => {
    for (const detail of details) {
      expect(detail.copyText).not.toMatch(/\*\*|==|__/);
      expect(detail.copyText).toContain(detail.code);
      expect(detail.copyText).toContain(`[실속허브 ${detail.code}]`);
      expect(detail.copyText).toContain(detail.item.link);
      expect(detail.copyText).toContain(`https://silssok.vercel.app/quiz/${detail.item.id}`);
      for (const section of detail.sections) {
        expect(detail.copyText).toContain(section.heading);
      }
    }
  });

  it("복사 텍스트에 개인정보 패턴이 없다", () => {
    for (const detail of details) {
      expect(detail.copyText).not.toMatch(/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}/);
      expect(detail.copyText).not.toMatch(/0?1[016789][-. ]?\d{3,4}[-. ]?\d{4}/);
    }
  });

  it("검색 제목·설명이 검색 결과에 들어갈 길이다", () => {
    for (const detail of details) {
      expect(detail.seoTitle).toContain(detail.code);
      expect(detail.seoTitle).toContain(detail.item.title);
      expect(detail.seoTitle.length).toBeLessThanOrEqual(70);
      expect(detail.seoDescription.length).toBeGreaterThanOrEqual(60);
      expect(detail.seoDescription.length).toBeLessThanOrEqual(160);
    }
  });

  it("stripMarkup 은 표시만 지운다", () => {
    expect(stripMarkup("**가** __나__ ==다==")).toBe("가 나 다");
  });
});

describe("상세 페이지 구조화 데이터", () => {
  it("Event JSON-LD 에 기간·주최·이미지가 들어간다", () => {
    for (const item of quizData.items) {
      const detail = buildQuizDetail(item, TODAY);
      const jsonLd = quizEventJsonLd(detail, SITE) as Record<string, unknown>;

      expect(jsonLd["@context"]).toBe("https://schema.org");
      expect(jsonLd["@type"]).toBe("Event");
      expect(jsonLd.startDate).toBe(item.startDate);
      expect(jsonLd.endDate).toBe(item.endDate);
      expect(jsonLd.url).toBe(`${SITE}/quiz/${item.id}`);
      expect(jsonLd.image).toBe(`${SITE}/quiz/og/${item.eventNo}`);
      expect((jsonLd.organizer as Record<string, unknown>).name).toBe(item.host);
      expect((jsonLd.offers as Record<string, unknown>).price).toBe(0);
      expect(String(jsonLd.name)).toContain(eventCode(item.eventNo));
    }
  });

  it("BreadcrumbList 가 홈 → 목록 → 상세 순서다", () => {
    const item = quizData.items[0];
    const jsonLd = quizBreadcrumbJsonLd(item, SITE) as {
      itemListElement: { name: string; item: string; position: number }[];
    };
    expect(jsonLd.itemListElement).toHaveLength(3);
    expect(jsonLd.itemListElement[0].item).toBe(SITE);
    expect(jsonLd.itemListElement[1].item).toBe(`${SITE}/quiz`);
    expect(jsonLd.itemListElement[2].item).toBe(`${SITE}/quiz/${item.id}`);
    expect(jsonLd.itemListElement[2].name).toContain(eventCode(item.eventNo));
  });
});

describe("이웃 이벤트 링크", () => {
  it("자기 자신은 빼고 중복 없이 최대 3건을 고른다", () => {
    for (const item of quizData.items) {
      const related = relatedQuizzes(item);
      expect(related.length).toBeLessThanOrEqual(3);
      expect(related.length).toBeGreaterThan(0);
      expect(related.some((entry) => entry.id === item.id)).toBe(false);
      expect(new Set(related.map((entry) => entry.id)).size).toBe(related.length);
    }
  });
});
