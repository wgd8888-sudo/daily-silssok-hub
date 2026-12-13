/**
 * 상세 본문 표기(`**굵게**` · `__밑줄__` · `==형광펜==`)를 다루는 작은 도구.
 *
 * `lib/quiz-detail.ts` 는 데이터 전체를 끌어오므로, 목록 카드처럼 가벼워야 하는
 * 클라이언트 컴포넌트는 이 파일만 가져다 쓴다.
 */

/** 본문 마커를 걷어 낸 순수 텍스트 */
export function stripMarkup(text: string): string {
  return text.replace(/\*\*|__|==/g, "");
}

/** 마커가 남아 있는지 (남아 있으면 화면에 `==`·`**` 가 그대로 보인다) */
export function hasMarkup(text: string): boolean {
  return /\*\*|__|==/.test(text);
}
