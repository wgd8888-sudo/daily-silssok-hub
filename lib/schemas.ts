import { z } from "zod";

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

/* ------------------------------------------------------------------ */
/* 퀴즈·설문 데이터                                                     */
/* ------------------------------------------------------------------ */

export const quizItemSchema = z
  .object({
    id: slug,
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
    announceDate: isoDate.nullable().optional(),
    eligibility: shortText,
    summary: longText,
    howTo: stringList(1, 8),
    link: httpsUrl,
    linkLabel: shortText,
    sourceLink: httpsUrl.optional(),
    tags: stringList(1, 10).optional(),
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
    for (const [index, item] of file.items.entries()) {
      if (ids.has(item.id)) {
        ctx.addIssue({
          code: "custom",
          path: ["items", index, "id"],
          message: `중복된 id 입니다: ${item.id}`,
        });
      }
      ids.add(item.id);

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

export type QuizFile = z.infer<typeof quizFileSchema>;
export type QuizItem = z.infer<typeof quizItemSchema>;
export type AiPlanFile = z.infer<typeof aiPlanFileSchema>;
export type AiPlan = z.infer<typeof aiPlanSchema>;
