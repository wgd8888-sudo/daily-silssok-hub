/**
 * 뮤즈(Muse) 초대 코드에 쓰는 값.
 *
 * 뮤즈는 스스로를 "나를 위한 개인 AI 에이전트(Your personal AI agent)"로 소개하는
 * 서비스다. 가입 주소 `https://muse.ai/join` 은 2026-12-12 에 HTTP 200 과
 * `<title>Muse from Meta</title>` 를 확인했다.
 *
 * 운영자(정호영님)가 받은 초대 코드는 두 개이고, 둘 다 같은 가입 주소로 간다.
 * 안내 문구는 운영자가 받은 그대로다 — "가입 후 48시간 이내에 설정에서 이 코드를
 * 사용하시면 우리 모두 Muse 토큰 10억개를 받을 수 있어요!"
 *
 * 확인되지 않은 것은 적지 않는다. 뮤즈의 요금제·무료 한도·가입 조건은 운영자가
 * 확인해 주지 않았으므로 화면에도 넣지 않고, 실제 조건은 muse.ai 안내를 따르게 한다.
 *
 * 버튼이 가리키는 주소는 외부 가입 주소가 아니라 사이트 안의 `/go/<slug>` 다.
 * 그 경로가 서버에서 클릭 수를 세고(lib/clicks.ts) 307 로 가입 주소로 넘긴다.
 * 피클 초대장(lib/pickle.ts)·키링 추천 링크(lib/keyring.ts)와 같은 방식이다.
 */
export type MuseInviteCode = {
  id: string;
  /** 버튼·설명에 그대로 보이는 이름 */
  label: string;
  /** `/go/<slug>` 의 slug — 클릭 집계 키로도 쓴다 */
  slug: string;
  /** 설정 화면에 입력하는 초대 코드. 화면에 그대로 보여 준다 */
  code: string;
};

/** 뮤즈 가입 주소 — 두 코드가 모두 이 주소로 간다. */
export const MUSE_JOIN_URL = "https://muse.ai/join";

/** 한 줄 소개 — 운영자가 받은 문구 그대로. */
export const MUSE_TAGLINE = "나를 위한 개인 AI 에이전트, Muse";

/** 코드를 넣었을 때의 혜택 안내 — 운영자가 받은 안내 문구를 그대로 옮겼다. */
export const MUSE_INVITE_NOTICE =
  "가입 후 48시간 이내에 설정에서 이 코드를 사용하면 우리 모두 Muse 토큰 10억 개를 받을 수 있어요.";

/** 우리말 수사 — 2 → "두". 10을 넘거나 0이면 숫자 그대로. */
const COUNT_WORDS = ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉", "열"];

/**
 * 코드 개수를 우리말 수사로 — `museCountWord(2)` → "두".
 * 화면 문구("아래 두 코드")가 목록 길이와 어긋나지 않게 여기서만 센다.
 */
export function museCountWord(count = MUSE_INVITE_CODES.length): string {
  const word = COUNT_WORDS[count];
  return word ? word : String(count);
}

/** 목록에 들어 있는 초대 코드를 순서대로, 중복 없이. */
export function museInviteCodes(): string[] {
  return [...new Set(MUSE_INVITE_CODES.map((invite) => invite.code))];
}

/** 버튼에 적는 "1번 코드 · EL7LWD" — 번호와 코드를 한 줄에. */
export function museCodeBadge(invite: MuseInviteCode, index: number): string {
  return `${index + 1}번 코드 · ${invite.code}`;
}

/** 코드 버튼이 거쳐 가는 내부 경로. 예: muse-1 → /go/muse-1 */
export function museGoPath(slug: string): string {
  return `/go/${slug}`;
}

/** `/go/[slug]` 로 들어온 slug 에 해당하는 뮤즈 초대 코드. 없으면 undefined. */
export function findMuseInvite(slug: string): MuseInviteCode | undefined {
  return MUSE_INVITE_CODES.find((invite) => invite.slug === slug);
}

export const MUSE_INVITE_CODES: MuseInviteCode[] = [
  {
    id: "muse-1",
    label: "뮤즈 1번 초대 코드",
    slug: "muse-1",
    code: "EL7LWD",
  },
  {
    id: "muse-2",
    label: "뮤즈 2번 초대 코드",
    slug: "muse-2",
    code: "X9THTI",
  },
];
