/**
 * 데이터 무결성 검사 (자율 실행 가드레일).
 *
 * `npm run verify` 의 두 번째 단계로 실행되며, 아래를 확인한다.
 *  1) data/quizzes.json  — Zod 스키마(필수 필드·날짜·URL·null 규칙)
 *  2) data/ai-plans.json — Zod 스키마 + 제공자별 공식 도메인
 *  3) data/ 전체         — https 공식 링크 형식, 단축 URL 금지
 *  4) data/ 전체         — 개인정보(이메일·휴대전화·주민번호·이름) 0건
 *  5) 데이터 신선도      — 오래된 데이터(120일)와 미래 날짜 차단
 *
 * 실패하면 종료 코드 1로 끝나 커밋·푸시를 막는다.
 * 실행: node scripts/validate-data.ts
 */
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { aiPlanFileSchema, quizFileSchema, dealFileSchema } from "../lib/schemas.ts";
import { dealTargetUrl } from "../lib/deals.ts";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const DATA_DIR = join(ROOT, "data");

/** 데이터가 이 일수보다 오래되면 공식 페이지를 다시 확인하라는 뜻으로 실패한다. */
const STALE_LIMIT_DAYS = 120;

/** 공식 출처로 쓰면 안 되는 단축·제휴 링크 도메인 */
const FORBIDDEN_HOSTS = [
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "vo.la",
  "me2.do",
  "buly.kr",
  "link.coupang.com",
];

const errors: string[] = [];
const notes: string[] = [];

function fail(message: string) {
  errors.push(message);
}

function readJson(relativePath: string): unknown {
  const fullPath = join(ROOT, relativePath);
  try {
    return JSON.parse(readFileSync(fullPath, "utf8")) as unknown;
  } catch (error) {
    fail(`${relativePath} 를 읽거나 파싱하지 못했습니다: ${String(error)}`);
    return null;
  }
}

function formatIssues(issues: z.core.$ZodIssue[]): string[] {
  return issues.map((issue) => {
    const path = issue.path.length > 0 ? issue.path.join(".") : "(root)";
    return `  · ${path}: ${issue.message}`;
  });
}

/** 스키마 하나를 검사하고, 실패하면 사람이 읽을 수 있는 줄로 남긴다. */
function validateWith<T>(
  schema: z.ZodType<T>,
  value: unknown,
  label: string,
): T | null {
  const result = schema.safeParse(value);
  if (!result.success) {
    fail(`${label} 스키마 검증 실패`);
    errors.push(...formatIssues(result.error.issues));
    return null;
  }
  return result.data;
}

/** JSON 안의 모든 URL 문자열을 찾는다. */
function collectUrls(value: unknown, path = ""): { path: string; url: string }[] {
  if (typeof value === "string") {
    return /^https?:\/\//i.test(value.trim())
      ? [{ path: path || "(root)", url: value.trim() }]
      : [];
  }
  if (Array.isArray(value)) {
    return value.flatMap((item, index) =>
      collectUrls(item, `${path}[${index}]`),
    );
  }
  if (value && typeof value === "object") {
    return Object.entries(value as Record<string, unknown>).flatMap(
      ([key, item]) => collectUrls(item, path ? `${path}.${key}` : key),
    );
  }
  return [];
}

function checkUrlFormat(relativePath: string, value: unknown) {
  let count = 0;
  for (const { path, url } of collectUrls(value)) {
    count += 1;
    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      fail(`${relativePath} ${path}: URL 형식이 아닙니다 (${url})`);
      continue;
    }
    if (parsed.protocol !== "https:") {
      fail(`${relativePath} ${path}: https 가 아닙니다 (${url})`);
    }
    if (/^\d+\.\d+\.\d+\.\d+$/.test(parsed.hostname)) {
      fail(`${relativePath} ${path}: IP 주소 링크는 공식 출처로 쓸 수 없습니다`);
    }
    const host = parsed.hostname.replace(/^www\./, "");
    // 제휴 링크(partnerUrl·affiliateUrl)는 단축 도메인을 쓰는 것이 정상이라
    // 공식 출처 검사에서만 빼고, https 형식은 그대로 확인한다.
    const isPartnerSlot = /(?:^|\.)(?:partnerUrl|affiliateUrl)$/.test(path);
    if (
      !isPartnerSlot &&
      FORBIDDEN_HOSTS.some((bad) => host === bad || host.endsWith(`.${bad}`))
    ) {
      fail(`${relativePath} ${path}: 단축·제휴 링크는 공식 출처가 아닙니다 (${host})`);
    }
  }
  notes.push(`${relativePath}: 링크 ${count}개 형식 확인`);
}

/**
 * 개인정보 검사.
 * 이름은 저장소에 평문으로 남기지 않도록 유니코드 이스케이프로만 적는다.
 */
const PRIVATE_NAME_TOKENS = [
  "\uC815\uD638\uC601", // 이름 (성 포함)
  "\uD638\uC601", // 이름 (이름만)
];

function checkPersonalInfo(relativePath: string, raw: string) {
  const email = raw.match(
    /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/g,
  );
  if (email) {
    fail(`${relativePath}: 이메일 주소가 들어 있습니다 (${email[0]})`);
  }

  const mobile = raw.match(
    /(?<!\d)(?:\+?82[-.\s]?)?0?1[016789][-.\s]?\d{3,4}[-.\s]?\d{4}(?!\d)/g,
  );
  if (mobile) {
    fail(`${relativePath}: 휴대전화 번호로 보이는 값이 들어 있습니다 (${mobile[0]})`);
  }

  const rrn = raw.match(/\b\d{6}[-]\d{7}\b/g);
  if (rrn) {
    fail(`${relativePath}: 주민등록번호 형식의 값이 들어 있습니다`);
  }

  for (const token of PRIVATE_NAME_TOKENS) {
    if (raw.includes(token)) {
      fail(`${relativePath}: 운영자 이름으로 보이는 값이 들어 있습니다`);
    }
  }
}

/** 오늘(한국 시간)과 기준일의 차이(일). 미래면 음수. */
function daysSince(isoDate: string): number {
  const today = new Date(Date.now() + 9 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
  const a = Date.parse(`${today}T00:00:00Z`);
  const b = Date.parse(`${isoDate.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(b)) return Number.NaN;
  return Math.round((a - b) / 86_400_000);
}

function checkFreshness(label: string, isoDate: string) {
  const age = daysSince(isoDate);
  if (Number.isNaN(age)) {
    fail(`${label}: 확인일을 읽을 수 없습니다 (${isoDate})`);
    return;
  }
  if (age < -1) {
    fail(`${label}: 확인일이 미래입니다 (${isoDate})`);
    return;
  }
  if (age > STALE_LIMIT_DAYS) {
    fail(
      `${label}: ${age}일 지났습니다. 공식 페이지를 다시 확인하고 날짜를 갱신하세요 (기준 ${STALE_LIMIT_DAYS}일)`,
    );
    return;
  }
  notes.push(`${label}: ${age}일 전 확인`);
}

/* ------------------------------------------------------------------ */

const dataFiles = readdirSync(DATA_DIR)
  .filter((file) => file.endsWith(".json"))
  .sort();

if (dataFiles.length === 0) {
  fail("data/ 에 JSON 파일이 없습니다");
}

const parsed = new Map<string, unknown>();
for (const file of dataFiles) {
  const relativePath = `data/${file}`;
  const raw = (() => {
    try {
      return readFileSync(join(DATA_DIR, file), "utf8");
    } catch (error) {
      fail(`${relativePath} 를 읽지 못했습니다: ${String(error)}`);
      return "";
    }
  })();

  checkPersonalInfo(relativePath, raw);

  const value = readJson(relativePath);
  if (value !== null) {
    parsed.set(relativePath, value);
    checkUrlFormat(relativePath, value);
  }
}

const quizFile = parsed.get("data/quizzes.json");
if (!quizFile) {
  fail("data/quizzes.json 이 없습니다");
} else {
  const data = validateWith(quizFileSchema, quizFile, "data/quizzes.json");
  if (data) {
    const numbers = data.items.map((item) => item.eventNo).sort((a, b) => a - b);
    notes.push(
      `data/quizzes.json: 퀴즈·설문 ${data.items.length}건 통과 (eventNo #${String(
        numbers[0],
      ).padStart(3, "0")}~#${String(numbers[numbers.length - 1]).padStart(
        3,
        "0",
      )})`,
    );
    notes.push(
      `data/quizzes.json: 상세 페이지 ${data.items.length}개 (${data.items
        .map((item) => `/quiz/${item.id}`)
        .slice(0, 3)
        .join(", ")} …)`,
    );
    checkFreshness("data/quizzes.json", data.updatedAt);
  }
}

const aiFile = parsed.get("data/ai-plans.json");
if (!aiFile) {
  fail("data/ai-plans.json 이 없습니다");
} else {
  const data = validateWith(aiPlanFileSchema, aiFile, "data/ai-plans.json");
  if (data) {
    notes.push(`data/ai-plans.json: AI 플랜 ${data.plans.length}건 통과`);
    checkFreshness("data/ai-plans.json(파일)", data.updatedAt);
    checkFreshness("data/ai-plans.json(요금)", data.verifiedAt);

    const ended = data.plans.filter((plan) => plan.status === "ended");
    if (ended.length > 0) {
      notes.push(
        `data/ai-plans.json: 판매 종료 플랜 ${ended.length}건 (${ended
          .map((plan) => plan.name)
          .join(", ")})`,
      );
    }

    for (const plan of data.plans) {
      checkFreshness(`data/ai-plans.json ${plan.id}`, plan.verifiedAt);
    }
  }
}

/* ------------------------------------------------------------------ */

const dealsFile = parsed.get("data/deals.json");
if (!dealsFile) {
  fail("data/deals.json 이 없습니다");
} else {
  const data = validateWith(dealFileSchema, dealsFile, "data/deals.json");
  if (data) {
    notes.push(
      `data/deals.json: 큐레이션 카드 ${data.curated.items.length}건 통과`,
    );
    checkFreshness("data/deals.json(파일)", data.updatedAt);
    checkFreshness("data/deals.json(큐레이션)", data.curated.updatedAt);

    let withPartner = 0;
    let fallbackSearch = 0;
    let internal = 0;
    let priced = 0;
    for (const item of data.curated.items) {
      // 카드가 향할 주소가 하나도 없으면 방문자는 빈 버튼을 만난다.
      if (!dealTargetUrl(item, "https://silssok.vercel.app")) {
        fail(`data/deals.json ${item.id}: 연결할 주소가 없습니다`);
      }
      if (item.partnerUrl) withPartner += 1;
      else if (item.href) internal += 1;
      else fallbackSearch += 1;
      if (item.price) {
        priced += 1;
        checkFreshness(`data/deals.json ${item.id} 가격`, item.price.checkedAt);
      }
    }
    notes.push(
      `data/deals.json: 제휴 링크 ${withPartner}건 · 쿠팡 검색 대체 ${fallbackSearch}건 · 사이트 안 카드 ${internal}건 · 확인 가격 ${priced}건`,
    );
  }
}

/* ------------------------------------------------------------------ */

console.log("[verify:data] 실속허브 데이터 가드레일");
for (const note of notes) console.log(`  ✓ ${note}`);

if (errors.length > 0) {
  console.error(`\n[verify:data] 실패 ${errors.length}건`);
  for (const error of errors) console.error(`  ✗ ${error}`);
  process.exit(1);
}

console.log("\n[verify:data] 모든 검사를 통과했습니다.");
