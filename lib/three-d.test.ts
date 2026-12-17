import { describe, expect, it } from "vitest";
import {
  MATERIAL_GUIDE,
  MEASURE_STEPS,
  PRINT_SHOPS,
  PRINT_SHOP_DETAILS_VERIFIED_AT,
  PRINT_TIPS,
  STL_IDEAS,
  STL_PLATFORMS,
  THREE_D_VERIFIED_AT,
  stlSearchUrl,
} from "./three-d";

/**
 * `/3d` 가드레일.
 *
 * 이 페이지는 외부 링크로 사람을 내보내는 화면이라, 링크가 https 공식 주소인지,
 * 검색어가 주소에 실제로 들어갔는지, 확인일이 적혀 있는지를 고정한다.
 * (사이트 자체의 생존 여부는 테스트가 아니라 `THREE_D_VERIFIED_AT` 로 관리한다.)
 */

const expectedHosts: Record<string, string> = {
  makerworld: "makerworld.com",
  thingiverse: "thingiverse.com",
  thangs: "thangs.com",
  printables: "printables.com",
};

/**
 * 2026-12-11에 플랫폼에서 결과가 나온 것을 확인한 검색어.
 * 짧은 명사(`plant saucer` 등)는 MakerWorld 에서 0건이 되므로 고정해 둔다.
 */
const expectedQueries: Record<string, string> = {
  "water-dispenser-tray": "water dispenser drip tray",
  "detergent-drip-tray": "laundry detergent drip tray",
  "sink-drip-tray": "sink drip tray",
  "plant-saucer": "plant drip tray",
};

function hostOf(url: string): string {
  return new URL(url).hostname.replace(/^www\./, "");
}

describe("무료 도안 플랫폼", () => {
  it("확인일이 실제 날짜 형식이고, 마지막으로 확인한 날(2026-12-11)보다 앞서지 않는다", () => {
    expect(THREE_D_VERIFIED_AT).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    // 루틴이 확인일을 갱신할 수는 있어도, 예전 날짜로 되돌리지는 않는다.
    expect(THREE_D_VERIFIED_AT >= "2026-12-11").toBe(true);
  });

  it("업체 조건 확인일은 링크 확인일보다 뒤가 아니다", () => {
    expect(PRINT_SHOP_DETAILS_VERIFIED_AT).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(PRINT_SHOP_DETAILS_VERIFIED_AT <= THREE_D_VERIFIED_AT).toBe(true);
  });

  it("플랫폼마다 https 공식 도메인과 안내 문구가 있다", () => {
    expect(STL_PLATFORMS.length).toBeGreaterThanOrEqual(4);
    for (const platform of STL_PLATFORMS) {
      expect(platform.host).toBe(expectedHosts[platform.id]);
      expect(hostOf(platform.homeUrl)).toBe(platform.host);
      expect(platform.note.length).toBeGreaterThan(10);
    }
  });

  it("검색 주소가 그 플랫폼의 도메인으로 가고 검색어를 담는다", () => {
    for (const platform of STL_PLATFORMS) {
      const url = stlSearchUrl(platform, "drip tray");
      expect(url.startsWith("https://")).toBe(true);
      expect(hostOf(url)).toBe(platform.host);
      // 공백은 인코딩되지만 검색어 조각은 남아 있어야 한다.
      expect(decodeURIComponent(url)).toContain("drip tray");
    }
  });

  it("모든 실속템이 세 플랫폼에서 검색 가능한 영어 검색어를 갖는다", () => {
    const ids = new Set<string>();
    for (const idea of STL_IDEAS) {
      expect(ids.has(idea.id)).toBe(false);
      ids.add(idea.id);
      expect(idea.query).toMatch(/^[a-z][a-z ]+$/);
      // 플랫폼에서 결과가 나온 검색어로 고정한다(짧은 명사는 0건이 되는 곳이 있다).
      expect(expectedQueries[idea.id]).toBe(idea.query);
      expect(idea.why.length).toBeGreaterThan(10);
      for (const platform of STL_PLATFORMS) {
        const url = stlSearchUrl(platform, idea.query);
        expect(url).not.toContain(" ");
        expect(hostOf(url)).toBe(platform.host);
      }
    }
  });
});

describe("출력 대행 업체", () => {
  it("모두 https 주소와 확인 가능한 조건을 갖는다", () => {
    expect(PRINT_SHOPS.length).toBeGreaterThanOrEqual(4);
    for (const shop of PRINT_SHOPS) {
      expect(shop.url.startsWith("https://")).toBe(true);
      expect(shop.name.length).toBeGreaterThan(1);
      expect(shop.orderFlow.length).toBeGreaterThan(5);
      expect(shop.minimum.length).toBeGreaterThan(2);
      expect(shop.caution.length).toBeGreaterThan(10);
    }
  });

  it("업체 id 와 주소가 겹치지 않는다", () => {
    expect(new Set(PRINT_SHOPS.map((shop) => shop.id)).size).toBe(
      PRINT_SHOPS.length,
    );
    expect(new Set(PRINT_SHOPS.map((shop) => shop.url)).size).toBe(
      PRINT_SHOPS.length,
    );
  });

  it("국내 업체 도메인만 쓴다", () => {
    for (const shop of PRINT_SHOPS) {
      expect(hostOf(shop.url)).toMatch(/\.(co\.kr|kr|shop|com)$/);
    }
  });
});

describe("소재·사이즈·팁", () => {
  it("물이 닿는 물건의 소재 추천이 비어 있지 않다", () => {
    expect(MATERIAL_GUIDE.length).toBeGreaterThanOrEqual(3);
    expect(MATERIAL_GUIDE.some((entry) => entry.water === "추천")).toBe(true);
    for (const entry of MATERIAL_GUIDE) {
      expect(entry.comment.length).toBeGreaterThan(10);
      expect(["추천", "보통", "비추천"]).toContain(entry.water);
    }
  });

  it("사이즈 재는 단계와 팁이 화면에 넣을 만큼 있다", () => {
    expect(MEASURE_STEPS.length).toBeGreaterThanOrEqual(3);
    expect(PRINT_TIPS.length).toBeGreaterThanOrEqual(3);
    for (const step of MEASURE_STEPS) {
      expect(step.title.length).toBeGreaterThan(2);
      expect(step.detail.length).toBeGreaterThan(10);
    }
  });
});
