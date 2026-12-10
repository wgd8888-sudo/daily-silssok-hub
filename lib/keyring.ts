/**
 * 키링(Keyring) 추천인(초대) 링크에 쓰는 값.
 *
 * 키링은 스마트폰에서 쓰는 개인 AI 비서 앱이고, 초대 링크로 들어가 휴대폰
 * 번호를 연결하면 그 번호로 초대장이 이어진다(2026-12-11 초대 화면 확인).
 * 운영자가 받은 추천 링크는 여러 개라서, 한쪽이 막혀도 다른 쪽으로 들어올 수
 * 있도록 목록으로 둔다. 화면에서는 항상 새 탭으로 연다.
 *
 * 1번과 2번은 추천인 코드(`i`)가 `DU2RZNZZ` 로 같고 `share_id` 만 다른 링크다.
 * 3번은 코드가 `247WRD9T` 다. 세 링크 모두 따로 연결해 두어 어느 링크가 실제로
 * 눌리는지 클릭 집계에서 구분한다.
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
    code: "DU2RZNZZ",
    url: "https://keyringapp.ai/invite?i=DU2RZNZZ&share_id=6aebbfaa-cac1-4793-912e-ef271291fef5&share_channel=copy",
  },
  {
    id: "keyring-2",
    label: "키링 2번 추천인 코드로 시작",
    slug: "keyring-2",
    code: "DU2RZNZZ",
    url: "https://keyringapp.ai/invite?i=DU2RZNZZ&share_id=b99071f5-7e2b-4ef7-a1ab-769278f20e41&share_channel=copy",
  },
  {
    id: "keyring-3",
    label: "키링 3번 추천인 코드로 시작",
    slug: "keyring-3",
    code: "247WRD9T",
    url: "https://keyringapp.ai/invite?i=247WRD9T&share_id=d8e85951-2143-40d4-9800-41fe7831ae31&share_channel=copy",
  },
];
