/**
 * 키링(Keyring) 추천인(초대) 링크에 쓰는 값.
 *
 * 키링은 스마트폰에서 쓰는 개인 AI 비서 앱이고, 초대 링크로 들어가 휴대폰
 * 번호를 연결하면 그 번호로 초대장이 이어진다(2026-12-11 초대 화면 확인).
 * 운영자가 받은 추천 링크는 여러 개라서, 한쪽이 막혀도 다른 쪽으로 들어올 수
 * 있도록 목록으로 둔다. 화면에서는 항상 새 탭으로 연다.
 *
 * 2026-12-11 에 운영자가 받은 링크 네 개로 통째로 바꿨다. 네 링크는 추천인
 * 코드(`i`)도 `share_id` 도 모두 다르다(2TMT5H9Z · CXFERDZQ · DU2RZNZZ ·
 * 247WRD9T). 네 링크 모두 따로 연결해 두어 어느 링크가 실제로 눌리는지 클릭
 * 집계에서 구분한다.
 *
 * 버튼이 가리키는 주소는 외부 초대 주소가 아니라 사이트 안의 `/go/<slug>` 다.
 * 그 경로가 서버에서 클릭 수를 세고(lib/clicks.ts) 307 로 초대 주소로 넘긴다.
 * 피클 초대장(lib/pickle.ts)과 같은 방식이다.
 */
export type KeyringInviteLink = {
  id: string;
  /** 버튼에 그대로 보이는 이름 */
  label: string;
  /** `/go/<slug>` 의 slug — 클릭 집계 키로도 쓴다 */
  slug: string;
  /** 링크에 들어 있는 추천인 코드(`i` 값). 화면에 함께 보여 준다 */
  code: string;
  /** 실제 초대 주소 (외부) */
  url: string;
};

export const KEYRING_HOME_URL = "https://keyringapp.ai";

/** 우리말 수사 — 1 → "한", 4 → "네". 10을 넘거나 0이면 숫자 그대로. */
const COUNT_WORDS = [
  "",
  "한",
  "두",
  "세",
  "네",
  "다섯",
  "여섯",
  "일곱",
  "여덟",
  "아홉",
  "열",
];

/**
 * 링크 개수를 우리말 수사로 — `keyringCountWord(4)` → "네".
 * 화면 문구("아래 네 링크 중")가 목록 길이와 어긋나지 않게 여기서만 센다.
 */
export function keyringCountWord(count = KEYRING_INVITE_LINKS.length): string {
  const word = COUNT_WORDS[count];
  return word ? word : String(count);
}

/** 목록에 들어 있는 추천인 코드를 순서대로, 중복 없이. */
export function keyringInviteCodes(): string[] {
  return [...new Set(KEYRING_INVITE_LINKS.map((link) => link.code))];
}

/** 버튼에 적는 "1번 · 2TMT5H9Z" — 번호와 그 링크의 추천인 코드를 한 줄에. */
export function keyringLinkBadge(
  link: KeyringInviteLink,
  index: number,
): string {
  return `${index + 1}번 · ${link.code}`;
}

/** 초대 버튼이 거쳐 가는 내부 경로. 예: keyring-1 → /go/keyring-1 */
export function keyringGoPath(slug: string): string {
  return `/go/${slug}`;
}

/** `/go/[slug]` 로 들어온 slug 에 해당하는 키링 추천 링크. 없으면 undefined. */
export function findKeyringInvite(slug: string): KeyringInviteLink | undefined {
  return KEYRING_INVITE_LINKS.find((link) => link.slug === slug);
}

export const KEYRING_INVITE_LINKS: KeyringInviteLink[] = [
  {
    id: "keyring-1",
    label: "키링 1번 추천인 코드로 시작",
    slug: "keyring-1",
    code: "2TMT5H9Z",
    url: "https://keyringapp.ai/invite?i=2TMT5H9Z&share_id=2b89149e-8349-40f0-8329-e04fb00934fa&share_channel=copy",
  },
  {
    id: "keyring-2",
    label: "키링 2번 추천인 코드로 시작",
    slug: "keyring-2",
    code: "CXFERDZQ",
    url: "https://keyringapp.ai/invite?i=CXFERDZQ&share_id=411a585b-e5bf-4d72-b6e6-30f56147a2a9&share_channel=copy",
  },
  {
    id: "keyring-3",
    label: "키링 3번 추천인 코드로 시작",
    slug: "keyring-3",
    code: "DU2RZNZZ",
    url: "https://keyringapp.ai/invite?i=DU2RZNZZ&share_id=7e81ad59-88c5-47d4-8247-c28f800d0822&share_channel=copy",
  },
  {
    id: "keyring-4",
    label: "키링 4번 추천인 코드로 시작",
    slug: "keyring-4",
    code: "247WRD9T",
    url: "https://keyringapp.ai/invite?i=247WRD9T&share_id=29727f5d-97a9-45b9-99fb-bb190a9b384d&share_channel=copy",
  },
];
