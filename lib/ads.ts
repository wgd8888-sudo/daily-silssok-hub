/**
 * 광고 슬롯 설정 읽기.
 *
 * 광고 네트워크는 가입·심사 뒤에 스크립트 한 줄과 컨테이너 하나를 준다. 그 값을
 * 코드에 박아 두면 광고를 바꿀 때마다 배포해야 하므로, 환경변수만 보고 어떤
 * 슬롯을 그릴지 정한다. 값이 하나도 없으면 null — 화면에는 아무것도 그리지 않는다
 * (빈 회색 박스나 여백이 남지 않게).
 *
 * 지원:
 *  - Adsterra 네이티브 배너: NEXT_PUBLIC_ADSTERRA_NATIVE_URL + NEXT_PUBLIC_ADSTERRA_CONTAINER_ID
 *  - Google AdSense: NEXT_PUBLIC_ADSENSE_CLIENT + NEXT_PUBLIC_ADSENSE_SLOT
 *  - Monetag 태그 존: NEXT_PUBLIC_MONETAG_TAG (+ 선택 NEXT_PUBLIC_MONETAG_SCRIPT)
 *
 * 여러 개가 동시에 설정되면 위 순서에서 처음 읽히는 하나만 쓴다(같은 화면에
 * 네트워크 두 곳의 광고를 겹쳐 넣지 않는다).
 */

export type AdProvider = "adsterra" | "adsense" | "monetag";

export type AdSlotConfig =
  | { provider: "adsterra"; scriptUrl: string; containerId: string }
  | { provider: "adsense"; client: string; slot: string }
  | { provider: "monetag"; zone: string; scriptUrl: string };

/** Monetag 태그 스크립트 기본 주소 (존 ID만 설정하면 이 주소를 쓴다) */
export const MONETAG_DEFAULT_SCRIPT = "https://nap5k.com/tag.min.js";

const CONTAINER_ID = /^[A-Za-z0-9_-]{3,64}$/;
const ADSENSE_CLIENT = /^ca-pub-\d{10,20}$/;
const ADSENSE_SLOT = /^\d{6,20}$/;
const MONETAG_ZONE = /^\d{5,12}$/;

/** `//host/path` 나 `https://host/path` 를 https 절대 주소로 바꾼다. 아니면 null. */
function toHttpsUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const candidate = trimmed.startsWith("//") ? `https:${trimmed}` : trimmed;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:") return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

function text(value: string | undefined): string {
  return typeof value === "string" ? value.trim() : "";
}

/** 환경변수에서 지금 그릴 광고 슬롯 하나를 고른다. 없으면 null. */
export function resolveAdSlot(
  env: Record<string, string | undefined> = process.env,
): AdSlotConfig | null {
  const adsterraScript = toHttpsUrl(text(env.NEXT_PUBLIC_ADSTERRA_NATIVE_URL));
  const adsterraContainer = text(env.NEXT_PUBLIC_ADSTERRA_CONTAINER_ID);
  if (adsterraScript && CONTAINER_ID.test(adsterraContainer)) {
    return {
      provider: "adsterra",
      scriptUrl: adsterraScript,
      containerId: adsterraContainer,
    };
  }

  const adsenseClient = text(env.NEXT_PUBLIC_ADSENSE_CLIENT);
  const adsenseSlot = text(env.NEXT_PUBLIC_ADSENSE_SLOT);
  if (ADSENSE_CLIENT.test(adsenseClient) && ADSENSE_SLOT.test(adsenseSlot)) {
    return { provider: "adsense", client: adsenseClient, slot: adsenseSlot };
  }

  const monetagZone = text(env.NEXT_PUBLIC_MONETAG_TAG);
  if (MONETAG_ZONE.test(monetagZone)) {
    const custom = text(env.NEXT_PUBLIC_MONETAG_SCRIPT);
    return {
      provider: "monetag",
      zone: monetagZone,
      scriptUrl: (custom ? toHttpsUrl(custom) : null) ?? MONETAG_DEFAULT_SCRIPT,
    };
  }

  return null;
}

/**
 * Monetag 가 발급한 설치 코드 그대로.
 *
 * Monetag 는 `<script data-zone>` 태그가 아니라 "스크립트 요소를 만들어 body 끝에
 * 붙이는" 한 줄짜리 코드를 준다. 퍼블리셔 화면의 "Installation check" 가 이 형태를
 * 찾기 때문에 발급문을 그대로 쓴다(존 ID 는 숫자만, 주소는 https 만 통과한 값).
 */
export function monetagInstallCode(
  zone: string,
  scriptUrl: string = MONETAG_DEFAULT_SCRIPT,
): string {
  return `(function(s){s.dataset.zone='${zone}',s.src='${scriptUrl}'})([document.documentElement,document.body].filter(Boolean).pop().appendChild(document.createElement('script')))`;
}

/** 광고를 붙였는지 여부만 필요할 때(레이아웃 여백 계산 등). */
export function hasAdSlot(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return resolveAdSlot(env) !== null;
}
