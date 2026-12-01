/**
 * 피클 초대 링크 클릭 수 집계.
 *
 * 방문자가 `/go/pickle-1` 같은 내부 경로를 누르면 서버가 목적지로 307 리다이렉트를
 * 보내고, 그 옆에서 카운터를 하나 올린다. 집계는 호영님 개인 Supabase 의 기존
 * `api_unified_cache` 테이블(키·값 캐시)에 `silssok:click:<slug>` 행으로 남긴다.
 *
 * 원칙 두 가지:
 *  1) 리다이렉트는 절대 막지 않는다. 환경변수가 없거나 Supabase 가 느려도 아래
 *     함수는 null 을 돌려줄 뿐 예외를 던지지 않는다. 호출하는 쪽은 결과를 기다리지
 *     않고 응답을 먼저 보낸다.
 *  2) 저장소를 새로 만들지 않는다. 이미 쓰고 있는 테이블에 접두사가 붙은 행만 더한다.
 */

/** 카운터 행의 api_id 접두사 — 이 접두사가 붙은 행만 우리 집계로 읽는다. */
export const CLICK_KEY_PREFIX = "silssok:click:";

/** Supabase 응답을 기다리는 시간. 넘기면 집계를 포기하고 리다이렉트를 계속한다. */
export const CLICK_TIMEOUT_MS = 1_500;

/** 테이블 이름 (개인 Supabase 의 기존 범용 캐시 테이블) */
const TABLE = "api_unified_cache";

export type ClickCount = {
  slug: string;
  count: number;
  /** 마지막으로 집계된 시각(ISO). 아직 행이 없으면 null */
  updatedAt: string | null;
};

type FetchLike = typeof fetch;

/** 카운터 행의 api_id */
export function clickCountKey(slug: string): string {
  return `${CLICK_KEY_PREFIX}${slug}`;
}

/** `/go/[slug]` 로 들어온 slug 가 집계 대상 이름으로 쓸 수 있는 형식인지. */
export function isClickSlug(slug: string): boolean {
  return /^[a-z0-9][a-z0-9-]{0,39}$/.test(slug);
}

type SupabaseConfig = { url: string; key: string };

/**
 * 환경변수에서 Supabase 접속 정보를 읽는다.
 * 둘 중 하나라도 비어 있으면 null — 이때는 집계를 조용히 건너뛴다.
 */
export function readSupabaseConfig(
  env: Record<string, string | undefined> = process.env,
): SupabaseConfig | null {
  const url = env.SILSSOK_SUPABASE_URL?.trim();
  const key = env.SILSSOK_SUPABASE_ANON_KEY?.trim();
  if (!url || !key) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return null;
    return { url: url.replace(/\/+$/, ""), key };
  } catch {
    return null;
  }
}

/**
 * `raw`(jsonb)에서 count 를 꺼낸다.
 * 같은 테이블을 다른 기기·서비스도 쓰므로 어떤 모양이 와도 예외를 내지 않고
 * 0 으로 읽는다.
 */
export function parseClickCount(raw: unknown): number {
  if (!raw || typeof raw !== "object") return 0;
  const value = (raw as Record<string, unknown>).count;
  const numeric =
    typeof value === "number"
      ? value
      : typeof value === "string"
        ? Number(value)
        : Number.NaN;
  if (!Number.isFinite(numeric) || numeric < 0) return 0;
  return Math.floor(numeric);
}

function requestHeaders(key: string): Record<string, string> {
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
  };
}

/**
 * 마지막 집계 시각.
 * 같은 테이블의 `updated_at` 은 행을 처음 넣을 때만 채워지는 경우가 있어,
 * 우리가 매번 갱신하는 `raw.last_up` 을 먼저 본다.
 */
function parseLastActivity(row: Record<string, unknown>): string | null {
  const raw = row.raw;
  if (raw && typeof raw === "object") {
    const lastUp = (raw as Record<string, unknown>).last_up;
    if (typeof lastUp === "string" && lastUp.trim()) return lastUp;
  }
  return typeof row.updated_at === "string" ? row.updated_at : null;
}

/**
 * 한 카운터의 현재 값. 행이 없으면 count 0.
 * 접속 정보가 없거나 요청이 실패하면 null(집계 불가).
 */
export async function readClickCount(
  slug: string,
  fetchImpl: FetchLike = fetch,
  env: Record<string, string | undefined> = process.env,
): Promise<ClickCount | null> {
  const config = readSupabaseConfig(env);
  if (!config || !isClickSlug(slug)) return null;

  const query = new URLSearchParams({
    api_id: `eq.${clickCountKey(slug)}`,
    select: "api_id,raw,updated_at",
    limit: "1",
  });

  try {
    const response = await fetchImpl(`${config.url}/rest/v1/${TABLE}?${query}`, {
      method: "GET",
      headers: requestHeaders(config.key),
      cache: "no-store",
      signal: AbortSignal.timeout(CLICK_TIMEOUT_MS),
    });
    if (!response.ok) return null;

    const rows = (await response.json()) as unknown;
    if (!Array.isArray(rows) || rows.length === 0) {
      return { slug, count: 0, updatedAt: null };
    }
    const row = rows[0] as Record<string, unknown>;
    return {
      slug,
      count: parseClickCount(row.raw),
      updatedAt: parseLastActivity(row),
    };
  } catch {
    return null;
  }
}

/**
 * 카운터를 1 올린다(읽고 → 더해서 쓰기).
 *
 * 성공하면 새 값을 돌려주고, 접속 정보가 없거나 응답이 실패하면 null.
 * 같은 순간에 두 명이 눌러 한 번이 겹칠 수 있는 대신, 함수 하나로 끝나고
 * Supabase 에 SQL 함수를 새로 만들지 않아도 된다(집계는 참고용 수치다).
 */
export async function recordClick(
  slug: string,
  fetchImpl: FetchLike = fetch,
  env: Record<string, string | undefined> = process.env,
): Promise<number | null> {
  const config = readSupabaseConfig(env);
  if (!config || !isClickSlug(slug)) return null;

  const current = await readClickCount(slug, fetchImpl, env);
  if (current === null) return null;
  const next = current.count + 1;

  try {
    const response = await fetchImpl(`${config.url}/rest/v1/${TABLE}`, {
      method: "POST",
      headers: {
        ...requestHeaders(config.key),
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      body: JSON.stringify([
        {
          api_id: clickCountKey(slug),
          data_type: "json",
          is_public: true,
          raw: { count: next },
          last_up: new Date().toISOString(),
        },
      ]),
      cache: "no-store",
      signal: AbortSignal.timeout(CLICK_TIMEOUT_MS),
    });
    return response.ok ? next : null;
  } catch {
    return null;
  }
}

/**
 * 여러 슬러그의 현재 값. 행이 없는 슬러그는 0 으로 채운다.
 * 접속 정보가 없으면 null(아직 설정되지 않음).
 */
export async function readClickCounts(
  slugs: readonly string[],
  fetchImpl: FetchLike = fetch,
  env: Record<string, string | undefined> = process.env,
): Promise<ClickCount[] | null> {
  const config = readSupabaseConfig(env);
  if (!config) return null;

  const query = new URLSearchParams({
    api_id: `like.${CLICK_KEY_PREFIX}*`,
    select: "api_id,raw,updated_at",
    order: "api_id.asc",
  });

  try {
    const response = await fetchImpl(`${config.url}/rest/v1/${TABLE}?${query}`, {
      method: "GET",
      headers: requestHeaders(config.key),
      cache: "no-store",
      signal: AbortSignal.timeout(CLICK_TIMEOUT_MS),
    });
    if (!response.ok) return null;

    const rows = (await response.json()) as unknown;
    const byKey = new Map<string, { count: number; updatedAt: string | null }>();
    if (Array.isArray(rows)) {
      for (const row of rows as Record<string, unknown>[]) {
        if (typeof row.api_id !== "string") continue;
        byKey.set(row.api_id, {
          count: parseClickCount(row.raw),
          updatedAt: parseLastActivity(row),
        });
      }
    }

    return slugs.map((slug) => {
      const found = byKey.get(clickCountKey(slug));
      return {
        slug,
        count: found?.count ?? 0,
        updatedAt: found?.updatedAt ?? null,
      };
    });
  } catch {
    return null;
  }
}
