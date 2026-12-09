import { describe, expect, it } from "vitest";
import {
  hasAdSlot,
  MONETAG_DEFAULT_SCRIPT,
  monetagInstallCode,
  resolveAdSlot,
} from "./ads";

/**
 * 광고 슬롯 가드레일.
 *
 * 잘못된 값(오타 난 컨테이너 ID, http 주소)으로 슬롯이 그려지면 빈 박스가 남거나
 * 광고가 뜨지 않는다. "설정이 온전할 때만, 아니면 아예 안 그린다"를 고정한다.
 */
describe("광고 슬롯 설정", () => {
  it("설정이 하나도 없으면 null 이다(빈 박스를 그리지 않는다)", () => {
    expect(resolveAdSlot({})).toBeNull();
    expect(hasAdSlot({})).toBe(false);
  });

  it("Adsterra 네이티브 배너 설정을 읽는다", () => {
    expect(
      resolveAdSlot({
        NEXT_PUBLIC_ADSTERRA_NATIVE_URL: "//pl12345.profitablecpmrate.com/abcdef/invoke.js",
        NEXT_PUBLIC_ADSTERRA_CONTAINER_ID: "container-abcdef",
      }),
    ).toEqual({
      provider: "adsterra",
      scriptUrl: "https://pl12345.profitablecpmrate.com/abcdef/invoke.js",
      containerId: "container-abcdef",
    });
  });

  it("Adsterra 값이 반만 있으면 그리지 않는다", () => {
    expect(
      resolveAdSlot({
        NEXT_PUBLIC_ADSTERRA_NATIVE_URL: "https://pl12345.example.com/x/invoke.js",
      }),
    ).toBeNull();
    expect(
      resolveAdSlot({
        NEXT_PUBLIC_ADSTERRA_CONTAINER_ID: "container-abcdef",
      }),
    ).toBeNull();
  });

  it("http 주소나 형식이 틀린 컨테이너 ID 는 버린다", () => {
    expect(
      resolveAdSlot({
        NEXT_PUBLIC_ADSTERRA_NATIVE_URL: "http://pl12345.example.com/x/invoke.js",
        NEXT_PUBLIC_ADSTERRA_CONTAINER_ID: "container-abcdef",
      }),
    ).toBeNull();
    expect(
      resolveAdSlot({
        NEXT_PUBLIC_ADSTERRA_NATIVE_URL: "https://pl12345.example.com/x/invoke.js",
        NEXT_PUBLIC_ADSTERRA_CONTAINER_ID: "container id!",
      }),
    ).toBeNull();
  });

  it("AdSense 퍼블리셔 ID 와 슬롯 번호를 읽는다", () => {
    expect(
      resolveAdSlot({
        NEXT_PUBLIC_ADSENSE_CLIENT: "ca-pub-1234567890123456",
        NEXT_PUBLIC_ADSENSE_SLOT: "9876543210",
      }),
    ).toEqual({
      provider: "adsense",
      client: "ca-pub-1234567890123456",
      slot: "9876543210",
    });
  });

  it("AdSense 값이 형식과 다르면 그리지 않는다", () => {
    expect(
      resolveAdSlot({
        NEXT_PUBLIC_ADSENSE_CLIENT: "pub-1234",
        NEXT_PUBLIC_ADSENSE_SLOT: "9876543210",
      }),
    ).toBeNull();
    expect(
      resolveAdSlot({
        NEXT_PUBLIC_ADSENSE_CLIENT: "ca-pub-1234567890123456",
        NEXT_PUBLIC_ADSENSE_SLOT: "abc",
      }),
    ).toBeNull();
  });

  it("Monetag 존 ID 만 있으면 기본 스크립트 주소를 쓴다", () => {
    expect(resolveAdSlot({ NEXT_PUBLIC_MONETAG_TAG: "1234567" })).toEqual({
      provider: "monetag",
      zone: "1234567",
      scriptUrl: MONETAG_DEFAULT_SCRIPT,
    });
  });

  it("Monetag 스크립트 주소를 따로 지정할 수 있고, http 면 기본값으로 되돌린다", () => {
    expect(
      resolveAdSlot({
        NEXT_PUBLIC_MONETAG_TAG: "1234567",
        NEXT_PUBLIC_MONETAG_SCRIPT: "https://cdn.example.com/tag.min.js",
      }),
    ).toMatchObject({ scriptUrl: "https://cdn.example.com/tag.min.js" });

    expect(
      resolveAdSlot({
        NEXT_PUBLIC_MONETAG_TAG: "1234567",
        NEXT_PUBLIC_MONETAG_SCRIPT: "http://cdn.example.com/tag.min.js",
      }),
    ).toMatchObject({ scriptUrl: MONETAG_DEFAULT_SCRIPT });
  });

  it("여러 네트워크가 동시에 설정되면 Adsterra 를 먼저 쓴다", () => {
    const config = resolveAdSlot({
      NEXT_PUBLIC_ADSTERRA_NATIVE_URL: "https://pl1.example.com/a/invoke.js",
      NEXT_PUBLIC_ADSTERRA_CONTAINER_ID: "container-a",
      NEXT_PUBLIC_ADSENSE_CLIENT: "ca-pub-1234567890123456",
      NEXT_PUBLIC_ADSENSE_SLOT: "9876543210",
      NEXT_PUBLIC_MONETAG_TAG: "1234567",
    });
    expect(config?.provider).toBe("adsterra");
  });

  it("공백만 있는 값은 없는 것으로 본다", () => {
    expect(
      resolveAdSlot({
        NEXT_PUBLIC_ADSTERRA_NATIVE_URL: "   ",
        NEXT_PUBLIC_ADSTERRA_CONTAINER_ID: " ",
        NEXT_PUBLIC_MONETAG_TAG: "  ",
      }),
    ).toBeNull();
  });
  it("Monetag 설치 코드는 발급문 그대로 존 ID 와 스크립트 주소를 담는다", () => {
    expect(monetagInstallCode("12455719")).toBe(
      "(function(s){s.dataset.zone='12455719',s.src='https://nap5k.com/tag.min.js'})([document.documentElement,document.body].filter(Boolean).pop().appendChild(document.createElement('script')))",
    );
    expect(
      monetagInstallCode("12455719", "https://cdn.example.com/tag.min.js"),
    ).toContain("s.src='https://cdn.example.com/tag.min.js'");
  });
});
