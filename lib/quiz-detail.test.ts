import { describe, expect, it } from "vitest";
import { eventCode, quizData } from "@/lib/data";
import { quizFileSchema } from "@/lib/schemas";
import {
  buildQuizDetail,
  quizAnswerFaqJsonLd,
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

  it("스키마가 빈 정답 목록과 너무 긴 정답 메모를 막는다", () => {
    const [first, ...rest] = quizData.items;

    const emptyAnswers = quizFileSchema.safeParse({
      ...quizData,
      items: [{ ...first, answers: [] }, ...rest],
    });
    expect(emptyAnswers.success).toBe(false);

    const longNote = quizFileSchema.safeParse({
      ...quizData,
      items: [{ ...first, answerNote: "가".repeat(301) }, ...rest],
    });
    expect(longNote.success).toBe(false);

    const ok = quizFileSchema.safeParse({
      ...quizData,
      items: [
        {
          ...first,
          answers: [{ question: "공식 페이지에서 확인한 문항", answer: "정답" }],
          answerNote: "공지 원문에서 확인",
        },
        ...rest,
      ],
    });
    expect(ok.success).toBe(true);
  });
  it("스키마가 마감 시각은 24시간 표기만 받는다", () => {
    const [first, ...rest] = quizData.items;

    for (const wrong of ["24:00", "9:00", "18:60", "18시"]) {
      const result = quizFileSchema.safeParse({
        ...quizData,
        items: [{ ...first, endTime: wrong }, ...rest],
      });
      expect(result.success, wrong).toBe(false);
    }

    for (const right of ["00:00", "09:30", "23:59"]) {
      const result = quizFileSchema.safeParse({
        ...quizData,
        items: [{ ...first, endTime: right }, ...rest],
      });
      expect(result.success, right).toBe(true);
    }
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

  it("당첨 인원이 공지에 없으면 '공지 확인명' 같은 어색한 문장을 만들지 않는다", () => {
    const item = quizData.items.find((entry) => !entry.winners);
    expect(item, "당첨 인원이 비어 있는 이벤트가 데이터에 있어야 검사할 수 있습니다").toBeTruthy();

    for (const detail of details.filter((entry) => !entry.item.winners)) {
      const text = detail.sections.map(sectionPlainText).join("\n");
      expect(text, detail.code).not.toContain("공지 확인명");
      expect(text, detail.code).toContain("당첨 인원이 따로 적혀 있지 않습니다");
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
            .flatMap((block) => {
              if (block.type === "p") return [block.text];
              if (block.type === "dl") return block.items.map((entry) => entry.desc);
              if (block.type === "answers") {
                return block.items.map((entry) => entry.answer);
              }
              return block.items;
            })
            .join(" "),
        )
        .join(" ");
      expect(raw, detail.code).toMatch(/\*\*[^*]+\*\*/);
      expect(raw, detail.code).toMatch(/__[^_]+__/);
      expect(raw, detail.code).toMatch(/==[^=]+==/);
    }
  });

  it("확인되지 않은 정답은 적지 않고, 확인된 정답만 보여 준다", () => {    for (const detail of details) {
      const text = detail.sections.map(sectionPlainText).join("\n");
      expect(text).toContain("공식 응모 페이지");
      if (detail.item.category === "설문") continue;
      const answers = detail.item.answers ?? [];
      if (answers.length === 0) {
        expect(text).toContain("확인되지 않은 정답은 적지 않았습니다");
        expect(detail.sections[2].blocks.some((block) => block.type === "answers")).toBe(
          false,
        );
      } else {
        expect(text).not.toContain("확인되지 않은 정답은 적지 않았습니다");
      }
    }
  });

  it("응모 횟수 문구가 이벤트의 참여 조건을 따라간다", () => {
    // 공지에 1인 1회가 적힌 이벤트는 그대로 알리고,
    const limited = details.filter((detail) =>
      /1\s*인\s*1\s*회|1개당\s*1회|1회/.test(detail.item.eligibility),
    );
    expect(limited.length).toBeGreaterThan(0);
    for (const detail of limited) {
      expect(detail.copyText, detail.code).toContain(
        "이미 응모한 적이 없는지 확인했습니다(공지 기준 1인 1회).",
      );
    }

    // 제한이 적혀 있지 않은 이벤트에 "1인 1회"를 단정하지 않는다.
    const open = details.filter(
      (detail) => !/1\s*인\s*1\s*회|1개당\s*1회|1회/.test(detail.item.eligibility),
    );
    expect(open.length).toBeGreaterThan(0);
    for (const detail of open) {
      expect(detail.copyText, detail.code).not.toContain("(1인 1회)");
      expect(detail.copyText, detail.code).toContain(
        "공지에 응모 횟수 제한이 없어, 한 번만 응모했습니다.",
      );
    }
  });

  it("확인된 정답은 ③ 섹션 맨 위 카드로 들어가고 복사 텍스트에도 남는다", () => {
    const confirmed = details.filter((detail) => (detail.item.answers ?? []).length > 0);
    expect(confirmed.length).toBeGreaterThan(0);

    for (const detail of confirmed) {
      const hints = detail.sections[2];
      expect(hints.heading).toContain("정답");

      const first = hints.blocks[0];
      expect(first.type).toBe("answers");
      if (first.type !== "answers") continue;
      expect(first.title).toBe("확인된 정답");
      expect(first.items).toEqual(detail.item.answers);

      for (const entry of detail.item.answers ?? []) {
        expect(detail.copyText).toContain(entry.answer);
        expect(detail.copyText).toContain(entry.question);
      }
      if (detail.item.answerNote) {
        expect(detail.copyText).toContain(detail.item.answerNote);
      }
    }
  });

  it("마감 시각이 있으면 본문·복사 텍스트도 날짜에 시각을 붙인다", () => {
    const timed = details.filter((detail) => detail.item.endTime);
    expect(timed.length).toBeGreaterThan(0);

    for (const detail of timed) {
      const text = detail.sections.map(sectionPlainText).join("\n");
      expect(text).toContain(detail.item.endTime ?? "");
      expect(detail.copyText).toContain(
        `${detail.item.endDate.replaceAll("-", ".")} ${detail.item.endTime}`,
      );
    }

    // 시각이 없는 이벤트는 23:59 를 단정하지 않는다.
    for (const detail of details.filter((entry) => !entry.item.endTime)) {
      expect(detail.copyText).not.toMatch(/\d{2}\.\d{2} 23:59/);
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
      // 공지의 문서번호(예: 1AE-2611-0001377)가 휴대전화 번호로 오인되지 않도록
      // 앞뒤에 숫자가 붙은 경우는 검사에서 빼고, 홀로 선 번호만 잡는다.
      expect(detail.copyText).not.toMatch(
        /(?<!\d)0?1[016789][-. ]?\d{3,4}[-. ]?\d{4}(?!\d)/,
      );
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
      expect(jsonLd.endDate).toBe(
        item.endTime ? `${item.endDate}T${item.endTime}:00+09:00` : item.endDate,
      );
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

  it("확인된 정답이 없으면 FAQPage 를 만들지 않는다", () => {
    const item = quizData.items.find((entry) => !entry.answers?.length)!;
    expect(quizAnswerFaqJsonLd(item)).toBeNull();
  });

  it("확인된 정답은 화면 카드와 같은 문답으로 FAQPage 에 들어간다", () => {
    const withAnswers = quizData.items.filter((entry) => entry.answers?.length);
    expect(withAnswers.length).toBeGreaterThan(0);

    for (const item of withAnswers) {
      const jsonLd = quizAnswerFaqJsonLd(item)!;
      expect(jsonLd["@context"]).toBe("https://schema.org");
      expect(jsonLd["@type"]).toBe("FAQPage");
      expect(jsonLd.mainEntity).toHaveLength(item.answers!.length);
      jsonLd.mainEntity.forEach((question, index) => {
        expect(question["@type"]).toBe("Question");
        expect(question.name).toBe(item.answers![index].question);
        expect(question.acceptedAnswer.text).toBe(item.answers![index].answer);
      });
      expect(JSON.parse(JSON.stringify(jsonLd))).toEqual(jsonLd);
    }
  });

  it("정답이 있는 이벤트만 FAQPage 를 갖는다", () => {
    for (const item of quizData.items) {
      const faq = quizAnswerFaqJsonLd(item);
      expect(faq === null, item.id).toBe(!item.answers?.length);
    }
  });
});

describe("이웃 이벤트 링크", () => {
  it("자기 자신은 빼고 중복 없이 최대 3건을 고른다", () => {
    for (const item of quizData.items) {
      const related = relatedQuizzes(item, TODAY);
      expect(related.length).toBeLessThanOrEqual(3);
      expect(related.length).toBeGreaterThan(0);
      expect(related.some((entry) => entry.id === item.id)).toBe(false);
      expect(new Set(related.map((entry) => entry.id)).size).toBe(related.length);
    }
  });

  it("마감이 지난 이벤트는 이웃으로 보내지 않는다", () => {
    const today = "2026-12-13";
    for (const item of quizData.items) {
      for (const entry of relatedQuizzes(item, today)) {
        expect(entry.endDate >= today, `${item.id} → ${entry.id}`).toBe(true);
      }
    }
  });

  it("같은 기관이 남아 있으면 먼저 오고, 같은 기관이 아닌 이웃은 마감이 가까운 순이다", () => {
    const today = "2026-12-13";
    const item = quizData.items.find((entry) => entry.id === "mois-goodprice-survey-2026");
    expect(item).toBeDefined();
    const related = relatedQuizzes(item!, today);

    const sameHost = related.filter((entry) => entry.host === item!.host);
    const others = related.filter((entry) => entry.host !== item!.host);
    // 같은 기관 이웃이 있으면 목록 앞쪽에 모인다.
    if (sameHost.length > 0) {
      expect(related.slice(0, sameHost.length).every((entry) => entry.host === item!.host)).toBe(
        true,
      );
    }
    // 같은 기관이 아닌 이웃은 마감 날짜·시각이 늦어지지 않는 순서다.
    const keys = others.map((entry) => `${entry.endDate} ${entry.endTime ?? "23:59"}`);
    expect(keys).toEqual([...keys].sort());
  });

  it("오늘 마감(D-DAY) 이벤트도 이웃에 남는다", () => {
    const today = "2026-12-13";
    const closed = quizData.items.find((entry) => entry.endDate < today);
    expect(closed).toBeDefined();
    const related = relatedQuizzes(closed!, today, 30);
    expect(related.length).toBeGreaterThan(0);
    expect(related.every((entry) => entry.endDate >= today)).toBe(true);
  });
});
