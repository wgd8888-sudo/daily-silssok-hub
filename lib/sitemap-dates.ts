import { aiPlansData } from "@/lib/ai";
import { benefitsData, dealsData, quizData } from "@/lib/data";
import { THREE_D_VERIFIED_AT } from "@/lib/three-d";

/**
 * `sitemap.xml` 의 URL별 `lastmod`.
 *
 * 예전에는 모든 URL 에 빌드 시각을 똑같이 넣어, 크롤러가 "무엇이 실제로
 * 바뀌었는지" 구분할 수 없었다. 지금은 데이터 파일의 `updatedAt` 을 그대로 쓰고,
 * 데이터가 없는 페이지는 화면 문구를 마지막으로 고친 날을 적어 둔다.
 *
 * 새 페이지를 sitemap 에 넣거나 내용을 고치면 이 표의 날짜도 함께 고친다.
 */

/** ISO 날짜/시각 문자열에서 날짜(YYYY-MM-DD)만 남긴다. */
export function day(value: string): string {
  return value.slice(0, 10);
}

/** 날짜 문자열 여러 개 중 가장 늦은 날. */
export function latestDay(...values: readonly string[]): string {
  return values.reduce((latest, value) => (value > latest ? value : latest));
}

/** 데이터 파일이 없는 정적 페이지의 본문 수정일. */
const CONTENT_UPDATED_AT = {
  "/calc": "2026-12-05",
  "/about": "2026-12-01",
  "/privacy": "2026-12-01",
  "/ai": "2026-12-12",
  "/benefits": "2026-12-02",
} as const;

/**
 * `/quiz` 화면 구조를 바꾸거나 이벤트 상세 페이지를 새로 만들었을 때의 날짜.
 * 데이터(`updatedAt`)는 공지 확인일이라, 화면을 고친 날과 다를 수 있다.
 */
export const QUIZ_SCREEN_UPDATED_AT = "2026-12-19";

/**
 * `/quiz/<id>` 상세 페이지별 `lastmod`.
 * 이벤트 내용은 `data/quizzes.json` 에서 오므로 데이터 갱신일을 쓰고,
 * 상세 페이지 자체를 새로 만든 날보다 빠르지 않게 맞춘다.
 */
export const QUIZ_DETAIL_LAST_MODIFIED: Record<string, string> = Object.fromEntries(
  quizData.items.map((item) => [
    `/quiz/${item.id}`,
    latestDay(day(quizData.updatedAt), QUIZ_SCREEN_UPDATED_AT),
  ]),
);

export const PAGE_LAST_MODIFIED = {
  "/": latestDay(
    day(quizData.updatedAt),
    day(dealsData.curated.updatedAt),
    day(benefitsData.updatedAt),
    day(aiPlansData.updatedAt),
  ),
  "/quiz": latestDay(day(quizData.updatedAt), QUIZ_SCREEN_UPDATED_AT),
  "/quiz/answers": latestDay(day(quizData.updatedAt), QUIZ_SCREEN_UPDATED_AT),
  "/calc": CONTENT_UPDATED_AT["/calc"],
  "/ai": latestDay(CONTENT_UPDATED_AT["/ai"], day(aiPlansData.updatedAt)),
  "/benefits": latestDay(
    day(benefitsData.updatedAt),
    CONTENT_UPDATED_AT["/benefits"],
  ),
  "/deals": day(dealsData.curated.updatedAt),
  "/3d": THREE_D_VERIFIED_AT,
  "/about": CONTENT_UPDATED_AT["/about"],
  "/privacy": CONTENT_UPDATED_AT["/privacy"],
} as const;

export type SitemapPath = keyof typeof PAGE_LAST_MODIFIED;
