import { describe, expect, it } from "vitest";
import {
  findPickleInvite,
  PICKLE_HOME_URL,
  PICKLE_INVITE_LINKS,
  PICKLE_TIPS,
  pickleGoPath,
} from "./pickle";

/**
 * 피클 소개 카드의 초대 링크 가드레일.
 *
 * 링크는 외부로 나가는 유일한 버튼이라, 도메인이 바뀌거나 하나가 빠지면
 * 방문자가 빈 화면을 만난다. 화면을 고칠 때 여기서 먼저 막는다.
 */
describe("피클 초대 링크", () => {
  it("여섯 개의 링크를 모두 갖고 있다", () => {
    expect(PICKLE_INVITE_LINKS).toHaveLength(6);
  });

  it("번호 순서대로 나온다", () => {
    expect(PICKLE_INVITE_LINKS.map((link) => link.id)).toEqual([
      "invite-1",
      "invite-2",
      "invite-3",
      "invite-4",
      "invite-5",
      "invite-6",
    ]);
  });

  it("https 로 시작하는 pickle.com 초대 주소다", () => {
    for (const link of PICKLE_INVITE_LINKS) {
      const url = new URL(link.url);
      expect(url.protocol).toBe("https:");
      expect(url.hostname).toBe("pickle.com");
      expect(url.pathname.startsWith("/i/")).toBe(true);
    }
  });

  it("링크 주소와 id 가 서로 겹치지 않는다", () => {
    const urls = new Set(PICKLE_INVITE_LINKS.map((link) => link.url));
    const ids = new Set(PICKLE_INVITE_LINKS.map((link) => link.id));
    expect(urls.size).toBe(PICKLE_INVITE_LINKS.length);
    expect(ids.size).toBe(PICKLE_INVITE_LINKS.length);
  });

  it("홈 주소도 https 다", () => {
    expect(new URL(PICKLE_HOME_URL).protocol).toBe("https:");
  });

  it("각 초대장은 클릭 집계 경로(/go/<slug>)를 갖는다", () => {
    expect(PICKLE_INVITE_LINKS.map((link) => link.slug)).toEqual([
      "pickle-1",
      "pickle-2",
      "pickle-3",
      "pickle-4",
      "pickle-5",
      "pickle-6",
    ]);
    for (const link of PICKLE_INVITE_LINKS) {
      expect(pickleGoPath(link.slug)).toBe(`/go/${link.slug}`);
    }
  });

  it("slug 로 목적지 초대 주소를 찾는다", () => {
    expect(findPickleInvite("pickle-1")?.url).toBe(
      "https://pickle.com/i/TJ9RDYFJZYVG",
    );
    expect(findPickleInvite("pickle-3")?.url).toBe(
      "https://pickle.com/i/Z9MJQMQSLPWR",
    );
    expect(findPickleInvite("pickle-4")?.url).toBe(
      "https://pickle.com/i/RGMZNBLV5MZK",
    );
    expect(findPickleInvite("pickle-5")?.url).toBe(
      "https://pickle.com/i/MWFJ5246MWLJ",
    );
    expect(findPickleInvite("pickle-6")?.url).toBe(
      "https://pickle.com/i/6VQVKBYT96BK",
    );
    expect(findPickleInvite("pickle-9")).toBeUndefined();
    expect(findPickleInvite("")).toBeUndefined();
  });

  it("활용 팁은 제목과 설명을 함께 갖는다", () => {
    expect(PICKLE_TIPS.length).toBeGreaterThanOrEqual(3);
    for (const tip of PICKLE_TIPS) {
      expect(tip.title.trim().length).toBeGreaterThan(0);
      expect(tip.body.trim().length).toBeGreaterThan(0);
    }
  });
});
