/**
 * 무료 AI 개인 비서 피클(Pickle) 소개에 쓰는 값.
 *
 * 초대 링크는 사람마다 발급되는 고유 주소라서, 한쪽이 막혀도 다른 쪽으로
 * 들어올 수 있도록 여러 개를 함께 둔다. 화면에서는 항상 새 탭으로 연다.
 * 셋 다 같은 피클로 들어가는 초대장이므로 순서에 뜻은 없고, 위에서부터
 * 차례로 보여 준다.
 */
export type PickleInviteLink = {
  id: string;
  /** 버튼에 그대로 보이는 이름 */
  label: string;
  url: string;
};

export const PICKLE_HOME_URL = "https://pickle.com";

export const PICKLE_INVITE_LINKS: PickleInviteLink[] = [
  {
    id: "invite-1",
    label: "1번 초대장으로 시작",
    url: "https://pickle.com/i/TJ9RDYFJZYVG",
  },
  {
    id: "invite-2",
    label: "2번 초대장으로 시작",
    url: "https://pickle.com/i/B7V5WY2RG62Y",
  },
  {
    id: "invite-3",
    label: "3번 초대장으로 시작",
    url: "https://pickle.com/i/Z9MJQMQSLPWR",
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
