import { describe, expect, it } from "vitest";
import {
  AI_INVITE_SECTION_IDS,
  AI_TOOL_SHORTCUTS,
  aiAnchorExists,
  aiInviteShortcuts,
  aiSectionHref,
  aiSectionShortcuts,
} from "./ai-sections";
import { keyringInviteCodes } from "./keyring";
import { museInviteCodes } from "./muse";
import { PICKLE_INVITE_LINKS } from "./pickle";

/**
 * `/ai` 섹션 목차 가드레일.
 *
 * 목차 칩은 화면의 실제 앵커로 걸리므로, id 가 하나라도 어긋나면 눌렀을 때
 * 아무 데도 가지 않는다. 개수 문구도 각 목록에서 파생되는 값이라 여기서
 * 고정해 둔다 — 목록을 고치면 이 테스트가 먼저 알려 준다.
 */
describe("/ai 섹션 바로가기 목차", () => {
  it("초대 게시물 세 개가 화면 순서대로 들어 있다", () => {
    expect(aiInviteShortcuts().map((shortcut) => shortcut.id)).toEqual([
      ...AI_INVITE_SECTION_IDS,
    ]);
    expect(AI_INVITE_SECTION_IDS).toEqual(["pickle", "keyring", "muse"]);
  });

  it("개수는 각 목록에서 파생된다 — 피클은 초대장 수, 키링·뮤즈는 중복 없는 코드 수", () => {
    const [pickle, keyring, muse] = aiInviteShortcuts();
    expect(pickle.hint).toContain(`${PICKLE_INVITE_LINKS.length}개`);
    expect(keyring.hint).toContain(`${keyringInviteCodes().length}개`);
    expect(muse.hint).toContain(`${museInviteCodes().length}개`);
  });

  it("개수 문구를 화면에 박아 둔 숫자에 기대지 않는다", () => {
    // 목록이 늘어도 힌트가 따라온다: 계산 결과와 실제 표기가 같아야 한다.
    expect(aiInviteShortcuts()[0].hint).toBe(
      `무료 AI 비서 · 초대장 ${PICKLE_INVITE_LINKS.length}개`,
    );
    expect(aiInviteShortcuts()[1].hint).toBe(
      `추천인 코드 ${keyringInviteCodes().length}개`,
    );
    expect(aiInviteShortcuts()[2].hint).toBe(
      `초대 코드 ${museInviteCodes().length}개`,
    );
  });

  it("도구 섹션 칩이 비교표·계산기 두 개다", () => {
    expect(AI_TOOL_SHORTCUTS.map((shortcut) => shortcut.id)).toEqual([
      "ai-plans",
      "ai-calc",
    ]);
    for (const shortcut of AI_TOOL_SHORTCUTS) {
      expect(shortcut.label.length).toBeGreaterThan(1);
      expect(shortcut.hint.length).toBeGreaterThan(1);
    }
  });

  it("전체 목차는 초대 게시물 다음에 도구 섹션이 온다", () => {
    expect(aiSectionShortcuts().map((shortcut) => shortcut.id)).toEqual([
      "pickle",
      "keyring",
      "muse",
      "ai-plans",
      "ai-calc",
    ]);
  });

  it("id 는 겹치지 않고 모두 앵커로 걸린다", () => {
    const ids = aiSectionShortcuts().map((shortcut) => shortcut.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(aiAnchorExists(id)).toBe(true);
      expect(aiSectionHref(id)).toBe(`#${id}`);
    }
    expect(aiAnchorExists("faq-title")).toBe(false);
  });

  it("label·hint 는 비어 있지 않다", () => {
    for (const shortcut of aiSectionShortcuts()) {
      expect(shortcut.label.trim().length).toBeGreaterThan(1);
      expect(shortcut.hint.trim().length).toBeGreaterThan(1);
    }
  });
});
