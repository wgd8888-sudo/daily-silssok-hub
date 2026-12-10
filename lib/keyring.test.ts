import { describe, expect, it } from "vitest";
import {
  findKeyringInvite,
  KEYRING_HOME_URL,
  KEYRING_INVITE_LINKS,
  keyringGoPath,
} from "./keyring";
import { findPickleInvite } from "./pickle";

/**
 * 키링 추천인 링크 가드레일.
 *
 * 링크는 외부로 나가는 버튼이라, 도메인이나 추천인 코드가 어긋나면 방문자가
 * 엉뚱한 초대장을 만난다. 화면을 고칠 때 여기서 먼저 막는다.
 */
describe("키링 추천인 링크", () => {
  it("세 개의 링크를 모두 갖고 있다", () => {
    expect(KEYRING_INVITE_LINKS).toHaveLength(3);
  });

  it("번호 순서대로 나온다", () => {
    expect(KEYRING_INVITE_LINKS.map((link) => link.id)).toEqual([
      "keyring-1",
      "keyring-2",
      "keyring-3",
    ]);
  });

  it("https 로 시작하는 keyringapp.ai 초대 주소다", () => {
    for (const link of KEYRING_INVITE_LINKS) {
      const url = new URL(link.url);
      expect(url.protocol).toBe("https:");
      expect(url.hostname).toBe("keyringapp.ai");
      expect(url.pathname).toBe("/invite");
    }
  });

  it("code 는 링크의 추천인 코드(i)와 같다", () => {
    for (const link of KEYRING_INVITE_LINKS) {
      expect(new URL(link.url).searchParams.get("i")).toBe(link.code);
      expect(link.code).toMatch(/^[A-Z0-9]{6,12}$/);
    }
  });

  it("1·2번은 같은 추천인 코드, 3번은 다른 코드다", () => {
    const [first, second, third] = KEYRING_INVITE_LINKS;
    expect(first.code).toBe(second.code);
    expect(third.code).not.toBe(first.code);
  });

  it("링크 주소와 id 가 서로 겹치지 않는다", () => {
    // 1·2번은 share_id 만 다르므로 주소는 서로 다른 값이어야 한다.
    const urls = new Set(KEYRING_INVITE_LINKS.map((link) => link.url));
    const ids = new Set(KEYRING_INVITE_LINKS.map((link) => link.id));
    expect(urls.size).toBe(KEYRING_INVITE_LINKS.length);
    expect(ids.size).toBe(KEYRING_INVITE_LINKS.length);
  });

  it("홈 주소도 https 다", () => {
    expect(new URL(KEYRING_HOME_URL).protocol).toBe("https:");
    expect(new URL(KEYRING_HOME_URL).hostname).toBe("keyringapp.ai");
  });

  it("각 링크는 클릭 집계 경로(/go/<slug>)를 갖는다", () => {
    expect(KEYRING_INVITE_LINKS.map((link) => link.slug)).toEqual([
      "keyring-1",
      "keyring-2",
      "keyring-3",
    ]);
    for (const link of KEYRING_INVITE_LINKS) {
      expect(keyringGoPath(link.slug)).toBe(`/go/${link.slug}`);
      expect(link.label.trim().length).toBeGreaterThan(0);
    }
  });

  it("slug 로 목적지 초대 주소를 찾는다", () => {
    expect(findKeyringInvite("keyring-1")?.url).toBe(
      KEYRING_INVITE_LINKS[0].url,
    );
    expect(findKeyringInvite("keyring-3")?.code).toBe("247WRD9T");
    expect(findKeyringInvite("keyring-9")).toBeUndefined();
    expect(findKeyringInvite("")).toBeUndefined();
  });

  it("피클 초대장과 slug 가 섞이지 않는다", () => {
    expect(findKeyringInvite("pickle-1")).toBeUndefined();
    expect(findPickleInvite("keyring-1")).toBeUndefined();
  });
});
