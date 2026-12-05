/**
 * 고향사랑기부 공식 안내 링크·답례품 예시.
 *
 * 계산기 아래에서 "그래서 어디서 기부하고 무엇을 받을 수 있나"를 바로 확인하게
 * 한다. 모든 링크와 예시는 행정안전부 고향사랑e음(ilovegohyang.go.kr)에서
 * 직접 확인한 것만 적는다(2026-12-05 확인). 가격·품목은 수시로 바뀌므로
 * 화면에는 확인일을 함께 보여 준다.
 */

import { HOMETOWN_LIMITS } from "./hometown-tax";

/** 고향사랑기부 공식 누리집(고향사랑e음) */
export const HOMETOWN_SITE = "https://www.ilovegohyang.go.kr";

export type HometownOfficialLink = {
  label: string;
  href: string;
  /** 링크를 누르면 무엇을 할 수 있는지 한 줄 */
  description: string;
};

/** 공식 누리집의 기부·답례품·제도 안내 화면. */
export const HOMETOWN_OFFICIAL_LINKS: readonly HometownOfficialLink[] = [
  {
    label: "기부하기",
    href: `${HOMETOWN_SITE}/donation/donation.html`,
    description: "지역 고르고 바로 기부",
  },
  {
    label: "답례품몰",
    href: `${HOMETOWN_SITE}/goods/index.html`,
    description: "지역별 답례품·포인트 가격",
  },
  {
    label: "제도 안내",
    href: `${HOMETOWN_SITE}/donation/guide1.html`,
    description: "공제율·한도 공식 규정",
  },
];

/**
 * 기부 전에 알아 두면 손해를 막는 공식 안내 3가지.
 * 문구는 고향사랑e음 '고향사랑기부제 안내'·첫 화면 공지에서 확인한 내용이다.
 */
export const HOMETOWN_TIPS: readonly string[] = [
  "주민등록상 거주하는 광역·기초자치단체에는 기부할 수 없습니다.",
  "답례품은 기부한 지역 것만 고를 수 있고, 받은 기부 포인트는 5년 동안 모아 쓸 수 있습니다.",
  "온라인 기부는 매일 01:00~23:30에 열립니다. 연말정산용 기부는 마감일이 몰립니다.",
];

/** 답례품 예시를 확인한 날 */
export const HOMETOWN_GIFTS_VERIFIED_AT = "2026-12-05";

export type HometownGiftExample = {
  name: string;
  region: string;
  /** 답례품몰에 표시된 가격(포인트). 1P를 1원으로 본다. */
  points: number;
};

/** 고향사랑e음 답례품몰 첫 화면에 걸려 있던 품목(2026-12-05). */
export const HOMETOWN_GIFT_EXAMPLES: readonly HometownGiftExample[] = [
  { name: "영덕 붉은 대게면 밀키트", region: "경북 영덕군", points: 10_000 },
  { name: "남원 도라지정과 한식디저트", region: "전북 남원시", points: 30_000 },
  { name: "가야양조장 프리미엄 증류주 2종 세트", region: "김해시", points: 40_000 },
  { name: "야생화꿀 2.4kg", region: "경남 창녕군", points: 70_000 },
];

/**
 * 답례품 포인트(P)를 고를 수 있는 최소 기부금 (원).
 *
 * 답례품은 기부금의 30% 한도이므로 `points / 0.3` 이상을 기부해야 한다.
 * 슬라이더가 1만원 단위라 읽기 쉽게 1,000원 올림해 돌려준다
 * (예: 30,000P → 100,000원, 10,000P → 34,000원).
 */
export function donationNeededForGift(points: number): number {
  if (!Number.isFinite(points) || points <= 0) return 0;
  const exact = points / HOMETOWN_LIMITS.giftRate;
  return Math.ceil(exact / 1_000) * 1_000;
}
