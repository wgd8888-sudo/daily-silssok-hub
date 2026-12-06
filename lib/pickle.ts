/**
 * 무료 AI 개인 비서 피클(Pickle) 소개에 쓰는 값.
 *
 * 초대 링크는 사람마다 발급되는 고유 주소라서, 한쪽이 막혀도 다른 쪽으로
 * 들어올 수 있도록 여러 개를 함께 둔다. 화면에서는 항상 새 탭으로 연다.
 * 모두 같은 피클로 들어가는 초대장이므로 순서에 뜻은 없고, 위에서부터
 * 차례로 보여 준다.
 *
 * `invite-5` 는 2026-12-06 운영자(정호영님) 요청으로 받은 새 초대코드다.
 * `invite-6` 은 2026-12-07 Vroker Hub 마스터 요청으로 받은 새 초대코드다.
 * 기존 초대장은 그대로 두고 목록 끝에 덧붙인다.
 *
 * 버튼이 가리키는 주소는 외부 초대 주소가 아니라 사이트 안의 `/go/<slug>` 다.
 * 그 경로가 서버에서 클릭 수를 세고(lib/clicks.ts) 307 로 초대 주소로 넘긴다.
 * 덕분에 초대 링크를 바꾸지 않고도 어느 초대장이 실제로 눌리는지 알 수 있다.
 */
export type PickleInviteLink = {
  id: string;
  /** 버튼에 그대로 보이는 이름 */
  label: string;
  /** `/go/<slug>` 의 slug — 클릭 집계 키로도 쓴다 */
  slug: string;
  /** 실제 초대 주소 (외부) */
  url: string;
};

export const PICKLE_HOME_URL = "https://pickle.com";

/** 초대 버튼이 거쳐 가는 내부 경로. 예: pickle-1 → /go/pickle-1 */
export function pickleGoPath(slug: string): string {
  return `/go/${slug}`;
}

/** `/go/[slug]` 로 들어온 slug 에 해당하는 초대장. 없으면 undefined. */
export function findPickleInvite(slug: string): PickleInviteLink | undefined {
  return PICKLE_INVITE_LINKS.find((link) => link.slug === slug);
}

export const PICKLE_INVITE_LINKS: PickleInviteLink[] = [
  {
    id: "invite-1",
    label: "1번 초대장으로 시작",
    slug: "pickle-1",
    url: "https://pickle.com/i/TJ9RDYFJZYVG",
  },
  {
    id: "invite-2",
    label: "2번 초대장으로 시작",
    slug: "pickle-2",
    url: "https://pickle.com/i/B7V5WY2RG62Y",
  },
  {
    id: "invite-3",
    label: "3번 초대장으로 시작",
    slug: "pickle-3",
    url: "https://pickle.com/i/Z9MJQMQSLPWR",
  },
  {
    id: "invite-4",
    label: "4번 초대장으로 시작",
    slug: "pickle-4",
    url: "https://pickle.com/i/RGMZNBLV5MZK",
  },
  {
    id: "invite-5",
    label: "5번 초대장으로 시작",
    slug: "pickle-5",
    url: "https://pickle.com/i/MWFJ5246MWLJ",
  },
  {
    id: "invite-6",
    label: "6번 초대장으로 시작",
    slug: "pickle-6",
    url: "https://pickle.com/i/6VQVKBYT96BK",
  },
];

/** 피클을 처음 켤 때 바로 해 볼 만한 일 — 실속허브의 다른 화면과 이어지는 것부터. */
export const PICKLE_TIPS: { title: string; body: string }[] = [
  {
    title: "매일 하는 출석체크·이벤트 응모",
    body: "포인트 출석체크와 마감이 있는 공공기관 퀴즈 응모를 매일 같은 시간에 돌리는 루틴으로 맡길 수 있습니다.",
  },
  {
    title: "웹 검색과 자료 정리",
    body: "공식 공지·요금 페이지를 찾아 출처 링크와 함께 표로 정리해 달라고 하면, 확인한 날짜까지 남겨 줍니다.",
  },
  {
    title: "일정·할 일·마감 관리",
    body: "아침·저녁 루틴, 청약·신청 마감, 카드 결제일처럼 반복되는 일을 예약해 두고 알림을 받습니다.",
  },
  {
    title: "메일함·파일 정리",
    body: "광고 메일과 뉴스레터를 걸러 내고, 받은 문서에서 필요한 값만 뽑아 표로 만드는 일을 한 번에 시킬 수 있습니다.",
  },
  {
    title: "계산·비교",
    body: "단위가격, 구독 요금, 할부·이자처럼 숫자 비교가 필요한 일을 계산 과정과 함께 정리해 줍니다.",
  },
];
