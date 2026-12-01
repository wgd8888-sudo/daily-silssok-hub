import { describe, expect, it } from "vitest";
import {
  CLICK_KEY_PREFIX,
  clickCountKey,
  isClickSlug,
  parseClickCount,
  readClickCount,
  readClickCounts,
  readSupabaseConfig,
  recordClick,
} from "./clicks";

/**
 * `/go/<slug>` 클릭 집계 가드레일.
 *
 * 이 코드는 응답을 보낸 뒤에 도는 부수 작업이라, 여기서 예외가 나면 리다이렉트까지
 * 함께 죽는다. 그래서 "실패하면 null"이라는 계약을 테스트로 고정한다.
 */

const ENV = {
  SILSSOK_SUPABASE_URL: "https://supabase.example.test",
  SILSSOK_SUPABASE_ANON_KEY: "test-anon-key",
};

type Call = { url: string; init?: RequestInit };

/** 호출을 기록하면서 정해진 응답을 돌려주는 가짜 fetch */
function fakeFetch(
  handler: (url: string, init?: RequestInit) => Response | Promise<Response>,
) {
  const calls: Call[] = [];
  const impl = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    calls.push({ url, init });
    return handler(url, init);
  }) as unknown as typeof fetch;
  return { impl, calls };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("클릭 집계 키", () => {
  it("api_id 는 정해진 접두사 뒤에 슬러그를 붙인다", () => {
    expect(clickCountKey("pickle-1")).toBe("silssok:click:pickle-1");
    expect(clickCountKey("pickle-1").startsWith(CLICK_KEY_PREFIX)).toBe(true);
  });

  it.each(["pickle-1", "pickle-2", "a", "calc-salary"])(
    "쓸 수 있는 슬러그(%s)",
    (slug) => {
      expect(isClickSlug(slug)).toBe(true);
    },
  );

  it.each(["", "-lead", "Pickle-1", "pickle 1", "pickle/1", "a".repeat(41)])(
    "테이블 키로 쓸 수 없는 슬러그(%s)",
    (slug) => {
      expect(isClickSlug(slug)).toBe(false);
    },
  );
});

describe("Supabase 접속 정보", () => {
  it("두 환경변수가 모두 있으면 주소 끝 슬래시를 지우고 돌려준다", () => {
    expect(
      readSupabaseConfig({
        SILSSOK_SUPABASE_URL: "https://supabase.example.test///",
        SILSSOK_SUPABASE_ANON_KEY: " key ",
      }),
    ).toEqual({ url: "https://supabase.example.test", key: "key" });
  });

  it("하나라도 비어 있으면 null — 집계를 건너뛴다는 뜻", () => {
    expect(readSupabaseConfig({})).toBeNull();
    expect(
      readSupabaseConfig({ SILSSOK_SUPABASE_ANON_KEY: "key" }),
    ).toBeNull();
    expect(
      readSupabaseConfig({ SILSSOK_SUPABASE_URL: "https://x.test" }),
    ).toBeNull();
  });

  it("https 가 아니거나 주소 형식이 아니면 쓰지 않는다", () => {
    expect(
      readSupabaseConfig({
        SILSSOK_SUPABASE_URL: "http://supabase.example.test",
        SILSSOK_SUPABASE_ANON_KEY: "key",
      }),
    ).toBeNull();
    expect(
      readSupabaseConfig({
        SILSSOK_SUPABASE_URL: "not a url",
        SILSSOK_SUPABASE_ANON_KEY: "key",
      }),
    ).toBeNull();
  });
});

describe("저장된 count 읽기", () => {
  it.each([
    [{ count: 3 }, 3],
    [{ count: "7" }, 7],
    [{ count: 2.9 }, 2],
    [{ count: -1 }, 0],
    [{ count: "abc" }, 0],
    [{}, 0],
    [null, 0],
    ["12", 0],
  ])("raw=%j 이면 %i", (raw, expected) => {
    expect(parseClickCount(raw)).toBe(expected);
  });
});

describe("readClickCount", () => {
  it("행이 없으면 0 으로 본다", async () => {
    const { impl, calls } = fakeFetch(() => jsonResponse([]));
    const result = await readClickCount("pickle-1", impl, ENV);

    expect(result).toEqual({ slug: "pickle-1", count: 0, updatedAt: null });
    expect(calls[0].url).toContain(
      "api_id=eq.silssok%3Aclick%3Apickle-1",
    );
    expect(calls[0].init?.method).toBe("GET");
  });

  it("저장된 값을 슬러그와 함께 돌려준다", async () => {
    const { impl } = fakeFetch(() =>
      jsonResponse([
        {
          api_id: "silssok:click:pickle-2",
          raw: { count: 41 },
          updated_at: "2026-12-01T04:00:00.000Z",
        },
      ]),
    );
    const result = await readClickCount("pickle-2", impl, ENV);
    expect(result).toEqual({
      slug: "pickle-2",
      count: 41,
      updatedAt: "2026-12-01T04:00:00.000Z",
    });
  });

  it("마지막 집계 시각은 raw.last_up 을 먼저 본다(updated_at 은 처음 값 그대로일 수 있다)", async () => {
    const { impl } = fakeFetch(() =>
      jsonResponse([
        {
          api_id: "silssok:click:pickle-1",
          raw: { count: 9, last_up: "2026-12-01T05:30:00.000Z" },
          updated_at: "2026-11-30T00:00:00.000Z",
        },
      ]),
    );
    const result = await readClickCount("pickle-1", impl, ENV);
    expect(result?.updatedAt).toBe("2026-12-01T05:30:00.000Z");
  });

  it("응답이 실패(500)하거나 예외가 나면 null", async () => {
    const failing = fakeFetch(() => jsonResponse({ message: "boom" }, 500));
    expect(await readClickCount("pickle-1", failing.impl, ENV)).toBeNull();

    const throwing = fakeFetch(() => {
      throw new Error("network down");
    });
    expect(await readClickCount("pickle-1", throwing.impl, ENV)).toBeNull();
  });

  it("환경변수가 없으면 요청조차 보내지 않는다", async () => {
    const { impl, calls } = fakeFetch(() => jsonResponse([]));
    expect(await readClickCount("pickle-1", impl, {})).toBeNull();
    expect(calls).toHaveLength(0);
  });
});

describe("recordClick", () => {
  it("기존 값에 1을 더해 저장한다", async () => {
    const { impl, calls } = fakeFetch((url, init) => {
      if (init?.method === "GET") {
        return jsonResponse([{ api_id: "silssok:click:pickle-1", raw: { count: 4 } }]);
      }
      return new Response(null, { status: 201 });
    });

    expect(await recordClick("pickle-1", impl, ENV)).toBe(5);

    const post = calls.find((call) => call.init?.method === "POST");
    expect(post).toBeDefined();
    expect(post?.url).toBe("https://supabase.example.test/rest/v1/api_unified_cache");
    expect(String(post?.init?.headers && JSON.stringify(post.init.headers))).toContain(
      "merge-duplicates",
    );

    const body = JSON.parse(String(post?.init?.body)) as Record<string, unknown>[];
    expect(body[0]).toMatchObject({
      api_id: "silssok:click:pickle-1",
      data_type: "json",
      is_public: true,
      raw: { count: 5 },
    });
  });

  it("행이 없으면 1부터 시작한다", async () => {
    const { impl } = fakeFetch((_url, init) =>
      init?.method === "GET" ? jsonResponse([]) : new Response(null, { status: 201 }),
    );
    expect(await recordClick("pickle-3", impl, ENV)).toBe(1);
  });

  it("저장이 실패하면 null 이고, 예외를 밖으로 던지지 않는다", async () => {
    const { impl } = fakeFetch((_url, init) =>
      init?.method === "GET"
        ? jsonResponse([])
        : jsonResponse({ message: "denied" }, 403),
    );
    expect(await recordClick("pickle-1", impl, ENV)).toBeNull();
  });

  it("현재 값을 읽지 못하면 덮어쓰지 않는다", async () => {
    const { impl, calls } = fakeFetch((_url, init) =>
      init?.method === "GET" ? jsonResponse({ message: "boom" }, 500) : new Response(null, { status: 201 }),
    );
    expect(await recordClick("pickle-1", impl, ENV)).toBeNull();
    expect(calls.some((call) => call.init?.method === "POST")).toBe(false);
  });

  it("환경변수가 없으면 null (리다이렉트는 계속된다)", async () => {
    const { impl, calls } = fakeFetch(() => new Response(null, { status: 201 }));
    expect(await recordClick("pickle-1", impl, {})).toBeNull();
    expect(calls).toHaveLength(0);
  });
});

describe("readClickCounts", () => {
  it("행이 있는 슬러그는 값을, 없는 슬러그는 0 을 채운다", async () => {
    const { impl, calls } = fakeFetch(() =>
      jsonResponse([
        {
          api_id: "silssok:click:pickle-1",
          raw: { count: 12 },
          updated_at: "2026-12-01T05:00:00.000Z",
        },
        {
          api_id: "silssok:click:pickle-3",
          raw: { count: 2 },
          updated_at: "2026-12-01T06:00:00.000Z",
        },
      ]),
    );

    const result = await readClickCounts(["pickle-1", "pickle-2", "pickle-3"], impl, ENV);
    expect(result).toEqual([
      { slug: "pickle-1", count: 12, updatedAt: "2026-12-01T05:00:00.000Z" },
      { slug: "pickle-2", count: 0, updatedAt: null },
      { slug: "pickle-3", count: 2, updatedAt: "2026-12-01T06:00:00.000Z" },
    ]);
    expect(decodeURIComponent(calls[0].url)).toContain("like.silssok:click:*");
  });

  it("접속 정보가 없으면 null", async () => {
    const { impl } = fakeFetch(() => jsonResponse([]));
    expect(await readClickCounts(["pickle-1"], impl, {})).toBeNull();
  });
});
