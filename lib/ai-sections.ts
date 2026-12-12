/**
 * `/ai` 페이지의 섹션 바로가기 목차.
 *
 * 2026-12-12 현재 `/ai` 는 위에서부터 피클(6)·키링(4)·뮤즈(2) 초대 게시물 세 개가
 * 이어지고, 그 아래에 요금 비교표·계산기가 온다. 게시물이 늘면서 모바일에서
 * 첫 화면을 지나 원하는 곳까지 스크롤이 길어져, 페이지 위쪽에 섹션 칩을 두고
 * 바로 뛰어갈 수 있게 한다.
 *
 * 칩에 적는 개수는 각 목록에서 파생한다 — 초대장을 더 넣거나 빼도 문구가
 * 어긋나지 않게 하려는 것이고, 그래서 숫자를 화면 코드에 직접 쓰지 않는다.
 */
import { keyringInviteCodes } from "./keyring";
import { museInviteCodes } from "./muse";
import { PICKLE_INVITE_LINKS } from "./pickle";

export type AiSectionShortcut = {
  /** 앵커 id — 화면의 `#<id>` 로 뛴다 */
  id: string;
  /** 칩에 보이는 짧은 이름 */
  label: string;
  /** 칩 아래 작은 글씨 — 무엇이 몇 개 있는지 */
  hint: string;
};

/** 초대 게시물 세 개의 순서 — 화면에 놓인 순서와 같다. */
export const AI_INVITE_SECTION_IDS = ["pickle", "keyring", "muse"] as const;

/** 초대 게시물 아래 도구 섹션. 지금은 둘이다(비교표·계산기). */
export const AI_TOOL_SHORTCUTS: AiSectionShortcut[] = [
  { id: "ai-plans", label: "요금 비교표", hint: "본사 구독 · API형 구독" },
  { id: "ai-calc", label: "구독 vs API 계산기", hint: "내 사용량으로 손익분기" },
];

/** 앵커 id → 주소. 칩이 실제로 쓰는 형태로 한 곳에서 만든다. */
export function aiSectionHref(id: string): string {
  return `#${id}`;
}

/**
 * 초대 게시물 칩 세 개. 개수는 각 목록의 **중복 없는 코드 수**로 센다.
 * (키링은 링크가 여러 개여도 코드가 같을 수 있어 링크 수와 다르다.)
 */
export function aiInviteShortcuts(): AiSectionShortcut[] {
  const pickleCount = PICKLE_INVITE_LINKS.length;
  const keyringCount = keyringInviteCodes().length;
  const museCount = museInviteCodes().length;

  return [
    {
      id: "pickle",
      label: "피클 초대장",
      hint: `무료 AI 비서 · 초대장 ${pickleCount}개`,
    },
    {
      id: "keyring",
      label: "키링 추천인",
      hint: `추천인 코드 ${keyringCount}개`,
    },
    {
      id: "muse",
      label: "뮤즈 초대 코드",
      hint: `초대 코드 ${museCount}개`,
    },
  ];
}

/** 화면 위 목차에 놓는 칩 전체 — 초대 게시물 다음에 도구 섹션. */
export function aiSectionShortcuts(): AiSectionShortcut[] {
  return [...aiInviteShortcuts(), ...AI_TOOL_SHORTCUTS];
}

/**
 * 목차에 실제로 걸 수 있는 앵커인지 확인할 때 쓰는 목록.
 * (`/ai` 화면의 section/div id 와 같은 값이어야 한다 — 테스트가 지킨다.)
 */
export function aiAnchorExists(id: string): boolean {
  return aiSectionShortcuts().some((shortcut) => shortcut.id === id);
}
