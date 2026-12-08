import { z } from "zod";
import { DEAL_CATEGORIES, PARTNER_URL_HOSTS } from "./deals.ts";

/**
 * 데이터 파일 검증 스키마.
 *
 * data/*.json 은 자동 루틴이 직접 고치는 파일이므로, 사람이 눈으로 보기 전에
 * 형식 오류를 여기서 먼저 막는다. `npm run verify` 가 이 스키마를 실행한다.
 */

/** 실제 달력에 존재하는 YYYY-MM-DD */
export function isRealIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return false;
  return date.toISOString().slice(0, 10) === value;
}

const isoDate = z
  .string()
  .refine(isRealIsoDate, "YYYY-MM-DD 형식의 실제 날짜여야 합니다");

const isoDateTime = z
  .string()
  .regex(
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/,
    "ISO 8601 날짜·시간(시간대 포함)이어야 합니다",
  );

/** https + 도메인 형태만 공식 링크로 인정한다. */
export const httpsUrl = z.string().refine((value) => {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      url.hostname.includes(".") &&
      !url.hostname.endsWith(".local") &&
      !/^\d+\.\d+\.\d+\.\d+$/.test(url.hostname)
    );
  } catch {
    return false;
  }
}, "https:// 로 시작하는 공식 링크여야 합니다");

const shortText = z.string().trim().min(2).max(300);
const longText = z.string().trim().min(5).max(1200);
const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "영소문자·숫자·하이픈만 씁니다");

const stringList = (min = 1, max = 12) =>
  z.array(z.string().trim().min(1).max(200)).min(min).max(max);

/**
 * 공식 페이지에서 직접 확인한 정답 한 줄.
 * 확인하지 못한 문항은 넣지 않는다(추측 금지).
 */
const quizAnswerSchema = z
  .object({
    question: z.string().trim().min(2).max(160),
    answer: z.string().trim().min(1).max(120),
  })
  .strict();

/* ------------------------------------------------------------------ */
/* 퀴즈·설문 데이터                                                     */
/* ------------------------------------------------------------------ */

export const quizItemSchema = z
  .object({
    id: slug,
    /**
     * 이벤트 고유 번호. 화면에는 `#001` 처럼 보인다.
     * 1부터 빠짐없이 이어지고 겹치지 않아야 한다(아래 superRefine).
     */
    eventNo: z
      .number()
      .int("eventNo 는 정수여야 합니다")
      .positive("eventNo 는 1 이상이어야 합니다")
      .max(9999, "eventNo 는 9999 이하로 유지하세요"),
    title: shortText,
    host: shortText,
    hostType: z.enum(["공공기관", "지자체", "중앙부처"]),
    category: z.enum(["퀴즈", "설문"]),
    prize: shortText,
    prizeType: z.enum(["네이버페이", "모바일 상품권", "커피·기프티콘"]),
    prizeAmount: z.number().int().nonnegative().optional(),
    winners: z.number().int().positive().nullable().optional(),
    entryType: shortText,
    estimatedMinutes: z.number().int().positive().max(600).nullable().optional(),
    startDate: isoDate,
    endDate: isoDate,
    /**
     * 공지에 마감 **시각**이 적힌 경우의 24시간 표기(HH:MM).
     * 없으면 그날의 끝(23:59)을 마감으로 보고, 화면도 시각을 단정하지 않는다.
     */
    endTime: z
      .string()
      .regex(
        /^([01]\d|2[0-3]):[0-5]\d$/,
        "마감 시각은 24시간 표기 HH:MM 이어야 합니다 (예: 18:00)",
      )
      .optional(),
    announceDate: isoDate.nullable().optional(),
    eligibility: shortText,
    summary: longText,
    howTo: stringList(1, 8),
    link: httpsUrl,
    linkLabel: shortText,
    sourceLink: httpsUrl.optional(),
    tags: stringList(1, 10).optional(),
    /**
     * 공식 공지·응모 페이지에서 눈으로 확인한 정답만 적는다.
     * 확인 전에는 비워 두고, 상세 페이지는 기존 "직접 확인" 안내를 그대로 쓴다.
     */
    answers: z.array(quizAnswerSchema).min(1).max(8).optional(),
    /** 정답의 근거와 확인 시점 메모 */
    answerNote: z.string().trim().min(2).max(300).optional(),
  })
  .strict();

export const quizFileSchema = z
  .object({
    updatedAt: isoDateTime,
    note: z.string().trim().max(500).optional(),
    items: z.array(quizItemSchema).min(1),
  })
  .strict()
  .superRefine((file, ctx) => {
    const ids = new Set<string>();
    const eventNos = new Set<number>();
    for (const [index, item] of file.items.entries()) {
      if (ids.has(item.id)) {
        ctx.addIssue({
          code: "custom",
          path: ["items", index, "id"],
          message: `중복된 id 입니다: ${item.id}`,
        });
      }
      ids.add(item.id);

      if (eventNos.has(item.eventNo)) {
        ctx.addIssue({
          code: "custom",
          path: ["items", index, "eventNo"],
          message: `중복된 eventNo 입니다: ${item.eventNo}`,
        });
      }
      eventNos.add(item.eventNo);

      if (item.endDate < item.startDate) {
        ctx.addIssue({
          code: "custom",
          path: ["items", index, "endDate"],
          message: "endDate 가 startDate 보다 빠릅니다",
        });
      }
      if (item.announceDate && item.announceDate < item.endDate) {
        ctx.addIssue({
          code: "custom",
          path: ["items", index, "announceDate"],
          message: "announceDate 가 endDate 보다 빠릅니다",
        });
      }
    }

    // 번호는 1부터 빠짐없이 이어져야 한다. 새 이벤트는 마지막 번호 + 1 로 붙인다
    // (번호가 비면 상세 페이지 주소와 목록 번호가 어긋난다).
    for (let no = 1; no <= file.items.length; no += 1) {
      if (!eventNos.has(no)) {
        ctx.addIssue({
          code: "custom",
          path: ["items"],
          message: `eventNo ${no} 이 비어 있습니다. 1부터 ${file.items.length}까지 빠짐없이 부여하세요`,
        });
      }
    }
    for (const no of eventNos) {
      if (no > file.items.length) {
        ctx.addIssue({
          code: "custom",
          path: ["items"],
          message: `eventNo ${no} 이 항목 수(${file.items.length})보다 큽니다`,
        });
      }
    }
  });

/* ------------------------------------------------------------------ */
/* AI 구독·API 요금 데이터                                              */
/* ------------------------------------------------------------------ */

export const AI_PROVIDERS = [
  "google",
  "anthropic",
  "openai",
  "opencode",
  "nanogpt",
  "chutes",
  "zai",
  "kiro",
] as const;

/** 제공자별 공식 링크 도메인. 여기에 없는 도메인은 공식 링크로 보지 않는다. */
export const AI_PROVIDER_DOMAINS: Record<
  (typeof AI_PROVIDERS)[number],
  string[]
> = {
  google: ["google.com", "one.google.com", "gemini.google.com"],
  anthropic: ["claude.com", "anthropic.com"],
  openai: ["openai.com", "chatgpt.com"],
  opencode: ["opencode.ai"],
  nanogpt: ["nano-gpt.com"],
  chutes: ["chutes.ai"],
  zai: ["z.ai"],
  kiro: ["kiro.dev"],
};

export const AI_USES = ["chat", "cli", "api", "share"] as const;
export type AiUse = (typeof AI_USES)[number];

const priceSchema = z
  .object({
    amount: z.number().positive().max(10_000_000),
    currency: z.enum(["KRW", "USD"]),
    period: z.enum(["month", "year"]),
    vatIncluded: z.boolean(),
    note: z.string().trim().min(3).max(300),
  })
  .strict();

export const aiPlanSchema = z
  .object({
    id: slug,
    provider: z.enum(AI_PROVIDERS),
    providerName: shortText,
    name: shortText,
    tier: z.enum(["기본", "최상위", "가성비"]),
    group: z.enum(["bigtech", "value"]),
    tagline: shortText,
    price: priceSchema,
    annualPrice: priceSchema.nullable(),
    usdListPrice: z.number().positive().optional(),
    usdListNote: z.string().trim().max(200).optional(),
    uses: z
      .array(z.enum(AI_USES))
      .min(1)
      .max(AI_USES.length)
      .refine(
        (uses) => new Set(uses).size === uses.length,
        "uses 에 중복 값이 있습니다",
      ),
    apiKey: z.boolean(),
    apiKeyNote: z.string().trim().max(200).optional(),
    familyShare: z.boolean(),
    familyShareNote: shortText,
    cliTools: stringList(1, 10),
    models: stringList(1, 12),
    included: z.string().trim().min(5).max(400),
    strengths: stringList(2, 6),
    limits: stringList(2, 6),
    bestFor: shortText,
    officialUrl: httpsUrl,
    sourceLabel: shortText,
    verifiedAt: isoDate,
    status: z.enum(["available", "ended"]),
    statusNote: z.string().trim().max(400).nullable(),
    /** 제휴 링크. 제휴 승인 전에는 null 로 두고, 승인되면 URL 만 넣는다. */
    affiliateUrl: httpsUrl.nullable().optional(),
    /** 제휴 링크에 대가성 고지를 함께 붙여야 하는지 */
    disclosureRequired: z.boolean().optional(),
  })
  .strict()
  .superRefine((plan, ctx) => {
    if (plan.disclosureRequired && !plan.affiliateUrl) {
      ctx.addIssue({
        code: "custom",
        path: ["disclosureRequired"],
        message:
          "대가성 고지 대상이면 affiliateUrl 로 실제 링크를 함께 넣어야 합니다",
      });
    }
    if (plan.status === "ended" && !plan.statusNote) {
      ctx.addIssue({
        code: "custom",
        path: ["statusNote"],
        message: "판매 종료 플랜은 statusNote 로 근거를 남겨야 합니다",
      });
    }
    if (plan.status === "available" && plan.statusNote) {
      ctx.addIssue({
        code: "custom",
        path: ["statusNote"],
        message: "판매 중 플랜의 statusNote 는 null 이어야 합니다",
      });
    }
    if (plan.apiKey && !plan.apiKeyNote) {
      ctx.addIssue({
        code: "custom",
        path: ["apiKeyNote"],
        message: "API 키 발급 플랜은 apiKeyNote 로 범위를 적어야 합니다",
      });
    }
    const allowed = AI_PROVIDER_DOMAINS[plan.provider];
    try {
      const host = new URL(plan.officialUrl).hostname.replace(/^www\./, "");
      const ok = allowed.some(
        (domain) => host === domain || host.endsWith(`.${domain}`),
      );
      if (!ok) {
        ctx.addIssue({
          code: "custom",
          path: ["officialUrl"],
          message: `${plan.provider} 공식 도메인이 아닙니다: ${host}`,
        });
      }
    } catch {
      // httpsUrl 에서 이미 걸러진다.
    }
  });

export const aiPlanFileSchema = z
  .object({
    updatedAt: isoDateTime,
    verifiedAt: isoDate,
    note: z.string().trim().min(10).max(600),
    fx: z
      .object({
        usdKrw: z.number().positive().max(10_000),
        asOf: isoDate,
        source: shortText,
        url: httpsUrl,
      })
      .strict(),
    apiBaselineUsdPerMillionTokens: z.number().positive().max(1_000),
    apiBaselineNote: z.string().trim().min(10).max(400),
    plans: z.array(aiPlanSchema).min(1),
  })
  .strict()
  .superRefine((file, ctx) => {
    const ids = new Set<string>();
    for (const [index, plan] of file.plans.entries()) {
      if (ids.has(plan.id)) {
        ctx.addIssue({
          code: "custom",
          path: ["plans", index, "id"],
          message: `중복된 id 입니다: ${plan.id}`,
        });
      }
      ids.add(plan.id);

      if (plan.verifiedAt > file.verifiedAt) {
        ctx.addIssue({
          code: "custom",
          path: ["plans", index, "verifiedAt"],
          message: "플랜 확인일이 파일 확인일보다 늦습니다",
        });
      }
    }
  });

/* ------------------------------------------------------------------ */
/* /deals 핫딜 큐레이션                                                 */
/* ------------------------------------------------------------------ */

/** 카드에 보이는 구매 기준가 — "롤 1개당 300원 이하" */
const dealCriteriaSchema = z
  .object({
    unitLabel: z.string().trim().min(1).max(20),
    buyBelow: z.number().int().positive().max(10_000_000),
  })
  .strict();

/** 확인한 가격. 정가(list)가 없으면 할인율을 계산하지 않는다. */
const dealPriceSchema = z
  .object({
    now: z.number().int().positive().max(10_000_000),
    list: z.number().int().positive().max(10_000_000).nullable(),
    checkedAt: isoDate,
  })
  .strict();

/** 사이트 안 페이지 주소(`/quiz`, `/calc#unit-price`)만 내부 링크로 인정한다. */
const dealInternalHref = z
  .string()
  .trim()
  .max(80)
  .regex(
    /^\/[a-z0-9][a-z0-9\-/]*(?:#[a-z0-9\-]+)?$/,
    "사이트 안 경로(/quiz 같은 형식)여야 합니다",
  );

export const dealItemSchema = z
  .object({
    id: slug,
    category: z.enum(DEAL_CATEGORIES),
    title: z.string().trim().min(4).max(60),
    /** 카드 한 줄 요약 — "왜 지금 사야 하는지" */
    hook: z.string().trim().min(10).max(160),
    emoji: z.string().trim().min(1).max(8),
    tags: z.array(z.string().trim().min(1).max(14)).max(4),
    criteria: dealCriteriaSchema.nullable(),
    price: dealPriceSchema.nullable(),
    store: z.enum(["쿠팡", "실속허브"]),
    /** 제휴 링크가 없을 때 넘길 쿠팡 검색어 */
    searchQuery: z.string().trim().min(2).max(60).nullable(),
    /** 사이트 안 페이지 (무료 혜택 카드) */
    href: dealInternalHref.nullable(),
    /** 쿠팡 파트너스 링크 슬롯 — 지금은 모두 null */
    partnerUrl: httpsUrl.nullable(),
    featured: z.boolean(),
  })
  .strict()
  .superRefine((item, ctx) => {
    const internal = item.store === "실속허브";

    if (internal) {
      if (!item.href) {
        ctx.addIssue({
          code: "custom",
          path: ["href"],
          message: "사이트 안 카드는 href 가 있어야 합니다",
        });
      }
      if (item.searchQuery) {
        ctx.addIssue({
          code: "custom",
          path: ["searchQuery"],
          message: "사이트 안 카드에는 쿠팡 검색어를 넣지 않습니다",
        });
      }
      if (item.partnerUrl) {
        ctx.addIssue({
          code: "custom",
          path: ["partnerUrl"],
          message: "사이트 안 카드에는 제휴 링크를 넣지 않습니다",
        });
      }
      if (item.price) {
        ctx.addIssue({
          code: "custom",
          path: ["price"],
          message: "사이트 안 카드에는 가격을 넣지 않습니다(가격은 /quiz 데이터가 원본)",
        });
      }
    } else {
      if (item.href) {
        ctx.addIssue({
          code: "custom",
          path: ["href"],
          message: "쿠팡 카드에는 사이트 안 경로를 넣지 않습니다",
        });
      }
      if (!item.searchQuery) {
        ctx.addIssue({
          code: "custom",
          path: ["searchQuery"],
          message:
            "쿠팡 카드는 제휴 링크가 없을 때 쓸 검색어(searchQuery)가 있어야 합니다",
        });
      }
    }

    // 제휴 링크는 쿠팡 파트너스 단축 도메인만 인정한다(임의 URL 금지).
    if (item.partnerUrl) {
      try {
        const host = new URL(item.partnerUrl).hostname.replace(/^www\./, "");
        if (!PARTNER_URL_HOSTS.some((allowed) => host === allowed)) {
          ctx.addIssue({
            code: "custom",
            path: ["partnerUrl"],
            message: `쿠팡 파트너스 링크 도메인이 아닙니다: ${host}`,
          });
        }
      } catch {
        // httpsUrl 에서 이미 걸러진다.
      }
    }

    if (item.price && item.price.list !== null && item.price.list < item.price.now) {
      ctx.addIssue({
        code: "custom",
        path: ["price", "list"],
        message: "정가(list)가 판매가(now)보다 낮습니다",
      });
    }

    // `/go/deal-<id>` 슬러그가 클릭 집계 형식(최대 40자)을 넘지 않게 한다.
    if (`deal-${item.id}`.length > 40) {
      ctx.addIssue({
        code: "custom",
        path: ["id"],
        message: "id 가 길어 /go/deal-<id> 슬러그가 40자를 넘습니다",
      });
    }
  });

export const dealCuratedSchema = z
  .object({
    updatedAt: isoDate,
    note: z.string().trim().max(400).optional(),
    /** 제휴 카드 영역에 항상 보이는 대가성 문구 */
    disclosure: z.string().trim().min(20).max(200),
    items: z.array(dealItemSchema).min(3),
  })
  .strict()
  .superRefine((curated, ctx) => {
    // 쿠팡 파트너스 규정상 필요한 문구가 빠지면 배포하지 않는다.
    for (const phrase of ["쿠팡 파트너스", "수수료"]) {
      if (!curated.disclosure.includes(phrase)) {
        ctx.addIssue({
          code: "custom",
          path: ["disclosure"],
          message: `대가성 문구에 "${phrase}" 가 들어가야 합니다`,
        });
      }
    }

    const ids = new Set<string>();
    for (const [index, item] of curated.items.entries()) {
      if (ids.has(item.id)) {
        ctx.addIssue({
          code: "custom",
          path: ["items", index, "id"],
          message: `중복된 id 입니다: ${item.id}`,
        });
      }
      ids.add(item.id);
    }
  });

const dealChecklistGroupSchema = z
  .object({
    id: slug,
    title: shortText,
    description: shortText,
    items: stringList(1, 8),
  })
  .strict();

const dealExampleSchema = z
  .object({
    label: shortText,
    price: z.number().positive().max(10_000_000),
    amount: z.number().positive().max(1_000_000),
    unit: z.enum(["ml", "개", "g"]),
  })
  .strict();

export const dealFileSchema = z
  .object({
    updatedAt: isoDateTime,
    intro: z.string().trim().min(20).max(400),
    curated: dealCuratedSchema,
    groups: z.array(dealChecklistGroupSchema).min(1),
    examples: z.array(dealExampleSchema).min(1),
  })
  .strict();

export type QuizFile = z.infer<typeof quizFileSchema>;
export type QuizItem = z.infer<typeof quizItemSchema>;
export type AiPlanFile = z.infer<typeof aiPlanFileSchema>;
export type AiPlan = z.infer<typeof aiPlanSchema>;
export type DealFile = z.infer<typeof dealFileSchema>;
export type DealItem = z.infer<typeof dealItemSchema>;
