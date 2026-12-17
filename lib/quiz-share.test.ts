import { describe, expect, it } from "vitest";
import { quizData, type QuizItem } from "@/lib/data";
import {
  SHARE_TEXT_LIMIT,
  quizShareClipboardText,
  quizShareData,
  quizShareText,
  quizShareTitle,
} from "@/lib/quiz-share";

/**
 * 상세 페이지 공유 문구 가드레일.
 *
 * 공유 문구는 받는 사람이 처음 보는 화면이라, 경품·마감·정답 여부가 한 줄에
 * 들어가야 하고 개인정보가 섞이면 안 된다. 마감이 지난 이벤트는 D-day 대신
 * '마감'으로 표기해 지난 이벤트를 새 이벤트처럼 보내지 않는다.
 */

const TODAY = "2026-12-17";
const SITE = "https://silssok.vercel.app";

function sample(eventNo: number): QuizItem {
  const item = quizData.items.find((entry) => entry.eventNo === eventNo);
  if (!item) throw new Error(`#${eventNo} 데이터가 없습니다`);
  return item;
}

describe("퀴즈 공유 문구", () => {
  it("제목에 고유 번호가 붙고 본문 마커가 없다", () => {
    for (const item of quizData.items) {
      const title = quizShareTitle(item);
      expect(title.startsWith(`${"#"}${String(item.eventNo).padStart(3, "0")} `)).toBe(true);
      expect(title).not.toMatch(/\*\*|__|==/);
    }
  });

  it("진행중 이벤트는 경품·마감일·D-day를 한 줄에 담는다", () => {
    const item = sample(39);
    const text = quizShareText(item, TODAY);
    expect(text).toContain("팥죽");
    expect(text).toContain("2026.12.22 마감");
    expect(text).toContain("D-5");
  });

  it("마감이 지난 이벤트는 D-day 대신 '마감된 이벤트'로 적는다", () => {
    const closed = quizData.items.find(
      (item) => item.endDate < TODAY && item.startDate <= TODAY,
    );
    expect(closed).toBeTruthy();
    const text = quizShareText(closed!, TODAY);
    expect(text).toContain("마감된 이벤트");
    expect(text).not.toMatch(/D-\d/);
  });

  it("아직 시작하지 않은 이벤트는 시작일을 적는다", () => {
    const upcoming = quizData.items.find((item) => item.startDate > TODAY);
    if (!upcoming) return; // 시작 전 이벤트가 없는 날은 검사할 것이 없다.
    expect(quizShareText(upcoming, TODAY)).toContain("시작 예정");
  });

  it("정답을 실은 이벤트만 '정답 N문항 확인'을 붙인다", () => {
    const withAnswers = quizData.items.filter((item) => (item.answers ?? []).length > 0);
    const withoutAnswers = quizData.items.filter((item) => !item.answers?.length);
    expect(withAnswers.length).toBeGreaterThan(0);
    expect(withoutAnswers.length).toBeGreaterThan(0);

    for (const item of withAnswers) {
      expect(quizShareText(item, TODAY)).toContain(
        `정답 ${item.answers!.length}문항 확인`,
      );
    }
    for (const item of withoutAnswers) {
      expect(quizShareText(item, TODAY)).not.toContain("정답");
    }
  });

  it("문구가 짧고 이름·연락처 같은 개인정보가 없다", () => {
    for (const item of quizData.items) {
      const text = quizShareText(item, TODAY);
      expect(text.length).toBeLessThanOrEqual(SHARE_TEXT_LIMIT);
      expect(text).not.toMatch(/01\d-\d{3,4}-\d{4}/);
      expect(text).not.toMatch(/@[a-z0-9.-]+\.[a-z]{2,}/i);
    }
  });

  it("주소는 사이트 주소와 상세 경로를 합쳐 만들고 끝 슬래시를 정리한다", () => {
    const item = sample(38);
    expect(quizShareData(item, TODAY, SITE).url).toBe(`${SITE}/quiz/${item.id}`);
    expect(quizShareData(item, TODAY, `${SITE}//`).url).toBe(`${SITE}/quiz/${item.id}`);
  });

  it("클립보드 문구는 제목·본문·주소를 줄로 나눠 담는다", () => {
    const data = quizShareData(sample(39), TODAY, SITE);
    const text = quizShareClipboardText(data);
    expect(text.split("\n")).toEqual([data.title, data.text, data.url]);
  });
});
