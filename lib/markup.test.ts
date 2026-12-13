import { describe, expect, it } from "vitest";
import { quizData } from "@/lib/data";
import { hasMarkup, stripMarkup } from "@/lib/markup";

describe("본문 마커 도구", () => {
  it("굵게·밑줄·형광펜 표시만 지우고 글자는 그대로 둔다", () => {
    expect(stripMarkup("**굵게** __밑줄__ ==형광펜==")).toBe("굵게 밑줄 형광펜");
    expect(stripMarkup("표시가 없는 문장")).toBe("표시가 없는 문장");
    expect(stripMarkup("")).toBe("");
  });

  it("두 번 지워도 결과가 같다", () => {
    const text = "==확인된 정답== 과 **근거** 를 함께";
    expect(stripMarkup(stripMarkup(text))).toBe(stripMarkup(text));
  });

  it("마커가 남았는지 알려 준다", () => {
    expect(hasMarkup("==형광펜==")).toBe(true);
    expect(hasMarkup("**굵게**")).toBe(true);
    expect(hasMarkup("__밑줄__")).toBe(true);
    expect(hasMarkup("보통 문장")).toBe(false);
  });

  it("목록 카드에 쓰는 요약은 마커를 걷어 내면 깨끗하다", () => {
    for (const item of quizData.items) {
      const shown = stripMarkup(item.summary);
      expect(hasMarkup(shown), item.id).toBe(false);
      expect(shown.length).toBeGreaterThan(10);
    }
  });
});
