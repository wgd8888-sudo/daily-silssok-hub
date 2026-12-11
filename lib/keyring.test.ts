import { describe, expect, it } from "vitest";
import {
  findKeyringInvite,
  KEYRING_HOME_URL,
  KEYRING_INVITE_LINKS,
  keyringCountWord,
  keyringGoPath,
  keyringInviteCodes,
  keyringLinkBadge,
} from "./keyring";
import { findPickleInvite } from "./pickle";

/**
 * 키링 추천인 링크 가드레일.
 *
 * 링크는 외부로 나가는 버튼이라, 도메인이나 추천인 코드가 어긋나면 방문자가
 * 엉뚱한 초대장을 만난다. 화면을 고칠 때 여기서 먼저 막는다.
 */
describe("키링 추천인 링크", () => {
  it("네 개의 링크를 모두 갖고 있다", () => {
    expect(KEYRING_INVITE_LINKS).toHaveLength(4);
  });

  it("번호 순서대로 나온다", () => {
    expect(KEYRING_INVITE_LINKS.map((link) => link.id)).toEqual([
      "keyring-1",
      "keyring-2",
      "keyring-3",
      "keyring-4",
    ]);
  });

  it("https 로 시작하는 keyringapp.ai 초대 주소다", () => {
    for (const link of KEYRING_INVITE_LINKS) {
      const url = new URL(link.url);
      expect(url.protocol).toBe("https:");
      expect(url.hostname).toBe("keyringapp.ai");
      expect(url.pathname).toBe("/invite");
      expect(url.searchParams.get("share_channel")).toBe("copy");
    }
  });

  it("code 는 링크의 추천인 코드(i)와 같다", () => {
    for (const link of KEYRING_INVITE_LINKS) {
      expect(new URL(link.url).searchParams.get("i")).toBe(link.code);
      expect(link.code).toMatch(/^[A-Z0-9]{6,12}$/);
    }
  });

  it("추천인 코드는 네 개가 모두 다르다", () => {
    const codes = KEYRING_INVITE_LINKS.map((link) => link.code);
    expect(new Set(codes).size).toBe(KEYRING_INVITE_LINKS.length);
  });

  it("추천인 코드는 운영자가 받은 값 그대로다", () => {
    expect(KEYRING_INVITE_LINKS.map((link) => link.code)).toEqual([
      "2TMT5H9Z",
      "CXFERDZQ",
      "DU2RZNZZ",
      "247WRD9T",
    ]);
  });

  it("share_id 도 네 개가 서로 다르다", () => {
    const shareIds = KEYRING_INVITE_LINKS.map((link) =>
      new URL(link.url).searchParams.get("share_id"),
    );
    expect(shareIds.every((id) => Boolean(id))).toBe(true);
    expect(new Set(shareIds).size).toBe(KEYRING_INVITE_LINKS.length);
  });

  it("링크 주소와 id 가 서로 겹치지 않는다", () => {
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
      "keyring-4",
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
    expect(findKeyringInvite("keyring-2")?.code).toBe("CXFERDZQ");
    expect(findKeyringInvite("keyring-3")?.code).toBe("DU2RZNZZ");
    expect(findKeyringInvite("keyring-4")?.code).toBe("247WRD9T");
    expect(findKeyringInvite("keyring-5")).toBeUndefined();
    expect(findKeyringInvite("keyring-9")).toBeUndefined();
    expect(findKeyringInvite("")).toBeUndefined();
  });

  it("피클 초대장과 slug 가 섞이지 않는다", () => {
    expect(findKeyringInvite("pickle-1")).toBeUndefined();
    expect(findPickleInvite("keyring-1")).toBeUndefined();
    expect(findPickleInvite("keyring-4")).toBeUndefined();
  });
});

/**
 * 화면 문구·버튼에 쓰는 계산.
 * 링크 개수가 바뀔 때 설명("아래 네 링크 중")과 버튼 번호가 어긋나는 것을 막는다.
 */
describe("키링 게시물 문구 계산", () => {
  it("링크 개수를 우리말 수사로 돌려준다", () => {
    expect(keyringCountWord()).toBe("네");
    expect(keyringCountWord(KEYRING_INVITE_LINKS.length)).toBe("네");
    expect(keyringCountWord(1)).toBe("한");
    expect(keyringCountWord(2)).toBe("두");
    expect(keyringCountWord(3)).toBe("세");
    expect(keyringCountWord(5)).toBe("다섯");
  });

  it("사전에 없는 수는 숫자로 돌려주고 빈 문자열을 만들지 않는다", () => {
    expect(keyringCountWord(0)).toBe("0");
    expect(keyringCountWord(11)).toBe("11");
  });

  it("추천인 코드 목록은 링크 순서를 따르고 중복이 없다", () => {
    const codes = keyringInviteCodes();
    expect(codes).toEqual(KEYRING_INVITE_LINKS.map((link) => link.code));
    expect(new Set(codes).size).toBe(codes.length);
  });

  it("버튼 표시는 번호와 그 링크의 코드를 함께 보여 준다", () => {
    const badges = KEYRING_INVITE_LINKS.map((link, index) =>
      keyringLinkBadge(link, index),
    );
    expect(badges).toEqual([
      "1번 · 2TMT5H9Z",
      "2번 · CXFERDZQ",
      "3번 · DU2RZNZZ",
      "4번 · 247WRD9T",
    ]);
    // 버튼 글자만으로도 서로 구분되어야 누르는 링크를 헷갈리지 않는다.
    expect(new Set(badges).size).toBe(badges.length);
    for (const [index, link] of KEYRING_INVITE_LINKS.entries()) {
      expect(keyringLinkBadge(link, index)).toContain(link.code);
    }
  });
});
