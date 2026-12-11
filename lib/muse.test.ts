import { describe, expect, it } from "vitest";
import {
  findMuseInvite,
  MUSE_INVITE_CODES,
  MUSE_INVITE_NOTICE,
  MUSE_JOIN_URL,
  MUSE_TAGLINE,
  museCodeBadge,
  museCountWord,
  museGoPath,
  museInviteCodes,
} from "./muse";
import { findKeyringInvite } from "./keyring";
import { findPickleInvite } from "./pickle";
import { isClickSlug } from "./clicks";

/**
 * 뮤즈 초대 코드 가드레일.
 *
 * 코드는 그대로 옮겨 적어야 혜택이 이어진다. 한 글자만 틀려도 코드가 먹지
 * 않으므로, 운영자가 받은 값을 여기서 고정한다. 가입 주소도 외부로 나가는
 * 버튼이라 도메인이 어긋나면 엉뚱한 곳으로 보내진다.
 */
describe("뮤즈 초대 코드", () => {
  it("코드 두 개를 모두 갖고 있다", () => {
    expect(MUSE_INVITE_CODES).toHaveLength(2);
    expect(MUSE_INVITE_CODES.map((invite) => invite.id)).toEqual(["muse-1", "muse-2"]);
  });

  it("코드는 운영자가 받은 값 그대로다", () => {
    expect(MUSE_INVITE_CODES.map((invite) => invite.code)).toEqual([
      "EL7LWD",
      "X9THTI",
    ]);
  });

  it("코드는 여섯 자리 영문·숫자이고 서로 다르다", () => {
    const codes = MUSE_INVITE_CODES.map((invite) => invite.code);
    for (const code of codes) {
      expect(code).toMatch(/^[A-Z0-9]{6}$/);
    }
    expect(new Set(codes).size).toBe(codes.length);
  });

  it("가입 주소는 https muse.ai/join 이다", () => {
    const url = new URL(MUSE_JOIN_URL);
    expect(url.protocol).toBe("https:");
    expect(url.hostname).toBe("muse.ai");
    expect(url.pathname).toBe("/join");
  });

  it("혜택 안내는 48시간과 토큰 10억 개를 담고 있다", () => {
    expect(MUSE_INVITE_NOTICE).toContain("48시간");
    expect(MUSE_INVITE_NOTICE).toContain("10억");
  });

  it("한 줄 소개는 개인 AI 에이전트로 적는다", () => {
    expect(MUSE_TAGLINE).toContain("Muse");
  });

  it("링크 주소와 id·slug 가 겹치지 않는다", () => {
    const ids = new Set(MUSE_INVITE_CODES.map((invite) => invite.id));
    const slugs = new Set(MUSE_INVITE_CODES.map((invite) => invite.slug));
    expect(ids.size).toBe(MUSE_INVITE_CODES.length);
    expect(slugs.size).toBe(MUSE_INVITE_CODES.length);
  });

  it("각 코드는 클릭 집계 경로(/go/<slug>)를 갖는다", () => {
    expect(MUSE_INVITE_CODES.map((invite) => invite.slug)).toEqual([
      "muse-1",
      "muse-2",
    ]);
    for (const invite of MUSE_INVITE_CODES) {
      expect(museGoPath(invite.slug)).toBe(`/go/${invite.slug}`);
      expect(isClickSlug(invite.slug)).toBe(true);
      expect(invite.label.trim().length).toBeGreaterThan(0);
    }
  });

  it("slug 로 코드를 찾는다", () => {
    expect(findMuseInvite("muse-1")?.code).toBe("EL7LWD");
    expect(findMuseInvite("muse-2")?.code).toBe("X9THTI");
    expect(findMuseInvite("muse-3")).toBeUndefined();
    expect(findMuseInvite("")).toBeUndefined();
  });

  it("피클·키링 경로와 섞이지 않는다", () => {
    expect(findMuseInvite("pickle-1")).toBeUndefined();
    expect(findMuseInvite("keyring-1")).toBeUndefined();
    expect(findPickleInvite("muse-1")).toBeUndefined();
    expect(findKeyringInvite("muse-1")).toBeUndefined();
  });
});

/**
 * 화면 문구·버튼에 쓰는 계산.
 * 코드 개수가 바뀔 때 설명("아래 두 코드")과 번호가 어긋나는 것을 막는다.
 */
describe("뮤즈 게시물 문구 계산", () => {
  it("코드 개수를 우리말 수사로 돌려준다", () => {
    expect(museCountWord()).toBe("두");
    expect(museCountWord(MUSE_INVITE_CODES.length)).toBe("두");
    expect(museCountWord(1)).toBe("한");
    expect(museCountWord(3)).toBe("세");
  });

  it("사전에 없는 수는 숫자로 돌려준다", () => {
    expect(museCountWord(0)).toBe("0");
    expect(museCountWord(11)).toBe("11");
  });

  it("코드 목록은 순서를 따르고 중복이 없다", () => {
    const codes = museInviteCodes();
    expect(codes).toEqual(MUSE_INVITE_CODES.map((invite) => invite.code));
    expect(new Set(codes).size).toBe(codes.length);
  });

  it("버튼 표시는 번호와 코드를 함께 보여 준다", () => {
    const badges = MUSE_INVITE_CODES.map((invite, index) =>
      museCodeBadge(invite, index),
    );
    expect(badges).toEqual(["1번 코드 · EL7LWD", "2번 코드 · X9THTI"]);
    expect(new Set(badges).size).toBe(badges.length);
  });
});
