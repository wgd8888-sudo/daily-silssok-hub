"use client";

import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowUpRight,
  BadgeCheck,
  Check,
  Layers,
  Search,
  Share2,
  SlidersHorizontal,
  Users,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { PillTabs } from "@/components/ui/Tabs";
import {
  AffiliateBadge,
  AffiliateDisclosure,
} from "@/components/ai/AffiliateDisclosure";
import { cn } from "@/lib/utils";
import type { AiPlan } from "@/lib/schemas";
import {
  AI_USE_TABS,
  aiFx,
  approxMonthlyKrw,
  countPlansByUse,
  filterAiPlans,
  formatMonthlyPrice,
  planCtaUrl,
  planMonthlyKrw,
  planUseLabels,
  sortAiPlans,
  type AiSort,
  type AiUseFilter,
} from "@/lib/ai";

const providerAccent: Record<string, string> = {
  google:
    "from-sky-500/20 to-blue-500/5 text-sky-700 ring-sky-200/60 dark:text-sky-300 dark:ring-sky-500/25",
  anthropic:
    "from-amber-400/25 to-orange-500/5 text-amber-700 ring-amber-200/60 dark:text-amber-300 dark:ring-amber-400/25",
  openai:
    "from-zinc-700/15 to-zinc-500/5 text-zinc-700 ring-zinc-300/60 dark:text-zinc-200 dark:ring-zinc-600/50",
  opencode:
    "from-violet-500/20 to-indigo-500/5 text-violet-700 ring-violet-200/60 dark:text-violet-300 dark:ring-violet-500/25",
  nanogpt:
    "from-teal-500/20 to-emerald-500/5 text-teal-700 ring-teal-200/60 dark:text-teal-300 dark:ring-teal-500/25",
  chutes:
    "from-rose-500/20 to-pink-500/5 text-rose-600 ring-rose-200/60 dark:text-rose-300 dark:ring-rose-500/25",
  zai: "from-indigo-500/20 to-blue-500/5 text-indigo-700 ring-indigo-200/60 dark:text-indigo-300 dark:ring-indigo-500/25",
  kiro: "from-orange-500/20 to-amber-500/5 text-orange-700 ring-orange-200/60 dark:text-orange-300 dark:ring-orange-500/25",
};

const providerMark: Record<string, string> = {
  google: "G",
  anthropic: "A",
  openai: "O",
  opencode: "OC",
  nanogpt: "N",
  chutes: "C",
  zai: "Z",
  kiro: "K",
};

const tierTone = {
  기본: "brand",
  최상위: "violet",
  가성비: "amber",
} as const;

function wonShort(value: number): string {
  return `${Math.round(value).toLocaleString("ko-KR")}원`;
}

export default function AiPlansExplorer({ plans }: { plans: AiPlan[] }) {
  const [use, setUse] = useState<AiUseFilter>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<AiSort>("cost-asc");
  const reduceMotion = useReducedMotion();

  const tabs = useMemo(
    () =>
      AI_USE_TABS.map((tab) => ({
        value: tab.value,
        label: tab.label,
        count: countPlansByUse(plans, tab.value),
      })),
    [plans],
  );

  const visible = useMemo(
    () => sortAiPlans(filterAiPlans(plans, { use, query }), sort, aiFx.usdKrw),
    [plans, use, query, sort],
  );

  const filtered = use !== "all" || query.trim() !== "";

  return (
    <section aria-labelledby="ai-plans-title" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id="ai-plans-title"
            className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white"
          >
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-300">
              <Layers className="h-4 w-4" aria-hidden />
            </span>
            요금제 {plans.length}개 한눈에 비교
          </h2>
          <p className="mt-1.5 text-[13px] text-zinc-500 dark:text-zinc-400">
            2026-11-28 공식 요금 페이지 기준 · 용도로 걸러보고 월 비용순으로
            정렬하세요.
          </p>
        </div>

        <label className="flex items-center gap-2 text-[12px] font-semibold text-zinc-500 dark:text-zinc-400">
          <SlidersHorizontal className="h-4 w-4" aria-hidden />
          <span className="sr-only">정렬 기준</span>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as AiSort)}
            className="h-9 rounded-xl border border-zinc-200 bg-white px-2.5 text-[12.5px] font-semibold text-zinc-700 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <option value="cost-asc">월 비용 낮은 순</option>
            <option value="cost-desc">월 비용 높은 순</option>
          </select>
        </label>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <PillTabs
          options={tabs}
          value={use}
          onChange={setUse}
          ariaLabel="용도별 AI 구독 필터"
          className="max-w-full overflow-x-auto"
        />

        <div className="relative w-full lg:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="모델·제공자·기능 검색 (예: GLM, 가족, Codex)"
            aria-label="AI 요금제 검색"
            className="h-10 w-full rounded-xl border border-zinc-200 bg-white pl-9 pr-9 text-[13px] font-medium text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="검색어 지우기"
              className="absolute right-2 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              <X className="h-3.5 w-3.5" aria-hidden />
            </button>
          ) : null}
        </div>
      </div>

      <p className="text-[11.5px] text-zinc-400">
        {visible.length}개 표시
        {filtered ? " · 필터 적용됨" : ""} · 판매가 끝난 플랜은 맨 뒤에
        표시합니다.
      </p>

      {visible.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-zinc-300 bg-white/60 p-10 text-center dark:border-zinc-700 dark:bg-zinc-900/40">
          <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">
            조건에 맞는 요금제가 없습니다
          </p>
          <p className="mt-1 text-[12.5px] text-zinc-500 dark:text-zinc-400">
            검색어를 줄이거나 다른 용도 탭을 눌러 보세요.
          </p>
          <button
            type="button"
            onClick={() => {
              setUse("all");
              setQuery("");
            }}
            className="mt-4 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-[12.5px] font-semibold text-zinc-700 transition hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            필터 초기화
          </button>
        </div>
      ) : null}

      {/* 비교 테이블 (데스크톱) */}
      {visible.length > 0 ? (
        <div className="hidden overflow-hidden rounded-3xl border border-zinc-200/80 bg-white shadow-[var(--shadow-card)] dark:border-zinc-800/80 dark:bg-zinc-900/60 lg:block">
          <table className="w-full text-[12.5px]">
            <caption className="sr-only">
              AI 구독 요금제 월 비용·용도·API 키·공유·포함 한도 비교
            </caption>
            <thead className="bg-zinc-50/80 text-[11px] text-zinc-500 dark:bg-zinc-800/40 dark:text-zinc-400">
              <tr>
                <th scope="col" className="px-4 py-3 text-left font-semibold">
                  요금제
                </th>
                <th scope="col" className="px-3 py-3 text-right font-semibold">
                  월 비용
                </th>
                <th scope="col" className="px-3 py-3 text-left font-semibold">
                  용도
                </th>
                <th scope="col" className="px-3 py-3 text-center font-semibold">
                  API 키
                </th>
                <th scope="col" className="px-3 py-3 text-center font-semibold">
                  공유
                </th>
                <th scope="col" className="px-3 py-3 text-left font-semibold">
                  포함 한도
                </th>
                <th scope="col" className="px-3 py-3 text-right font-semibold">
                  공식
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {visible.map((plan) => (
                <tr
                  key={plan.id}
                  className={cn(
                    "transition-colors hover:bg-zinc-50/70 dark:hover:bg-zinc-800/30",
                    plan.status === "ended" && "opacity-60",
                  )}
                >
                  <th scope="row" className="px-4 py-3 text-left">
                    <span className="flex items-center gap-2.5">
                      <span
                        className={cn(
                          "grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-[11px] font-extrabold ring-1 ring-inset",
                          providerAccent[plan.provider] ??
                            "from-zinc-500/15 to-zinc-500/5 text-zinc-600 ring-zinc-200/60 dark:text-zinc-300 dark:ring-zinc-700",
                        )}
                        aria-hidden
                      >
                        {providerMark[plan.provider] ?? plan.providerName[0]}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[12.5px] font-bold text-zinc-900 dark:text-white">
                          {plan.name}
                        </span>
                        <span className="block text-[10.5px] font-medium text-zinc-400">
                          {plan.providerName} · {plan.tier}
                        </span>
                      </span>
                    </span>
                  </th>
                  <td className="px-3 py-3 text-right">
                    <span className="block font-bold tabular-nums text-zinc-900 dark:text-white">
                      {formatMonthlyPrice(plan)}
                    </span>
                    <span className="block text-[10.5px] text-zinc-400">
                      {approxMonthlyKrw(plan) ?? "부가세 포함"}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-[11.5px] text-zinc-500 dark:text-zinc-400">
                    {planUseLabels(plan)}
                  </td>
                  <td className="px-3 py-3 text-center">
                    {plan.apiKey ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[10.5px] font-bold text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
                        <BadgeCheck className="h-3 w-3" aria-hidden />
                        발급
                      </span>
                    ) : (
                      <span className="text-zinc-300 dark:text-zinc-600">-</span>
                    )}
                  </td>
                  <td className="px-3 py-3 text-center text-[11px]">
                    {plan.familyShare ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-zinc-600 dark:text-zinc-300">
                        <Users className="h-3 w-3" aria-hidden />
                        가족
                      </span>
                    ) : (
                      <span className="text-zinc-300 dark:text-zinc-600">-</span>
                    )}
                  </td>
                  <td className="max-w-[260px] px-3 py-3 text-[11.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                    {plan.included}
                  </td>
                  <td className="px-3 py-3 text-right">
                    <a
                      href={plan.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 text-[11.5px] font-bold text-brand-700 hover:underline dark:text-brand-300"
                    >
                      요금제
                      <ArrowUpRight className="h-3 w-3" aria-hidden />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {/* 플랜 카드 */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((plan, index) => (
          <motion.article
            key={plan.id}
            id={`plan-${plan.id}`}
            layout={!reduceMotion}
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: Math.min(index * 0.02, 0.2) }}
            className={cn(
              "group flex h-full scroll-mt-28 flex-col overflow-hidden rounded-3xl border bg-white p-5 shadow-[var(--shadow-card)] transition-shadow hover:shadow-[var(--shadow-lift)] dark:bg-zinc-900/60",
              plan.status === "ended"
                ? "border-zinc-200/60 opacity-80 dark:border-zinc-800/60"
                : "border-zinc-200/80 dark:border-zinc-800/80",
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className={cn(
                    "grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br text-[11px] font-extrabold ring-1 ring-inset",
                    providerAccent[plan.provider] ??
                      "from-zinc-500/15 to-zinc-500/5 text-zinc-600 ring-zinc-200/60 dark:text-zinc-300 dark:ring-zinc-700",
                  )}
                  aria-hidden
                >
                  {providerMark[plan.provider] ?? plan.providerName[0]}
                </span>
                <span>
                  <span className="block text-[11px] font-semibold text-zinc-400">
                    {plan.providerName}
                  </span>
                  <h3 className="text-[15px] font-extrabold leading-tight tracking-tight text-zinc-900 dark:text-white">
                    {plan.name}
                  </h3>
                </span>
              </div>
              <span className="flex shrink-0 flex-col items-end gap-1">
                <Badge tone={tierTone[plan.tier]}>{plan.tier}</Badge>
                {plan.status === "ended" ? (
                  <Badge tone="rose">판매 종료</Badge>
                ) : null}
              </span>
            </div>

            <p className="mt-3 text-[12.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
              {plan.tagline}
            </p>

            <div className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="text-[24px] font-extrabold tracking-tight text-zinc-900 dark:text-white">
                {formatMonthlyPrice(plan)}
              </span>
              {approxMonthlyKrw(plan) ? (
                <span className="text-[12px] font-semibold text-zinc-400">
                  {approxMonthlyKrw(plan)}
                </span>
              ) : (
                <span className="text-[12px] font-semibold text-zinc-400">
                  부가세 포함
                </span>
              )}
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
              {plan.price.note}
            </p>
            {plan.annualPrice ? (
              <p className="mt-0.5 text-[11px] leading-relaxed text-zinc-400">
                {plan.annualPrice.note}
              </p>
            ) : null}

            <div className="mt-3 flex flex-wrap gap-1.5">
              {plan.uses.map((use) => (
                <span
                  key={use}
                  className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10.5px] font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                >
                  {
                    {
                      chat: "일반 대화",
                      cli: "CLI·코딩",
                      api: "API 키",
                      share: "공유",
                    }[use]
                  }
                </span>
              ))}
              {plan.familyShare ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[10.5px] font-semibold text-sky-700 dark:bg-sky-500/10 dark:text-sky-300">
                  <Share2 className="h-2.5 w-2.5" aria-hidden />
                  가족 공유
                </span>
              ) : null}
            </div>

            <p className="mt-3 rounded-xl bg-zinc-50/80 px-3 py-2 text-[11.5px] leading-relaxed text-zinc-600 ring-1 ring-inset ring-zinc-200/60 dark:bg-zinc-800/40 dark:text-zinc-300 dark:ring-zinc-700/50">
              <span className="font-bold text-zinc-700 dark:text-zinc-200">
                포함{" "}
              </span>
              {plan.included}
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-brand-700 dark:text-brand-300">
                  강점
                </p>
                <ul className="mt-1.5 space-y-1">
                  {plan.strengths.map((item) => (
                    <li
                      key={item}
                      className="flex gap-1.5 text-[11.5px] leading-relaxed text-zinc-600 dark:text-zinc-300"
                    >
                      <Check
                        className="mt-0.5 h-3 w-3 shrink-0 text-brand-600 dark:text-brand-400"
                        aria-hidden
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-rose-500">
                  제약
                </p>
                <ul className="mt-1.5 space-y-1">
                  {plan.limits.map((item) => (
                    <li
                      key={item}
                      className="flex gap-1.5 text-[11.5px] leading-relaxed text-zinc-500 dark:text-zinc-400"
                    >
                      <AlertTriangle
                        className="mt-0.5 h-3 w-3 shrink-0 text-rose-400"
                        aria-hidden
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-auto flex flex-col items-start gap-2 pt-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <p className="text-[10.5px] font-semibold text-zinc-400">
                  추천: {plan.bestFor}
                </p>
                <p className="mt-0.5 text-[10px] text-zinc-400">
                  {plan.verifiedAt} 확인
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5">
                <AffiliateBadge plan={plan} />
                <a
                  href={planCtaUrl(plan)}
                  target="_blank"
                  rel={
                    planCtaUrl(plan) === plan.officialUrl
                      ? "noopener noreferrer"
                      : "sponsored noopener noreferrer"
                  }
                  className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-[11.5px] font-bold text-zinc-700 transition hover:border-brand-300 hover:text-brand-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:text-brand-300"
                >
                  {plan.sourceLabel}
                  <ArrowUpRight className="h-3 w-3" aria-hidden />
                </a>
              </span>
            </div>

            <AffiliateDisclosure plan={plan} className="mt-2" />

            {plan.statusNote ? (
              <p className="mt-3 rounded-xl border border-rose-200/70 bg-rose-50/70 px-2.5 py-2 text-[10.5px] leading-relaxed text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">
                {plan.statusNote}
              </p>
            ) : null}
          </motion.article>
        ))}
      </div>

      <p className="text-[11px] leading-relaxed text-zinc-400">
        월 비용은 {wonShort(aiFx.usdKrw)}/달러 환율로 환산한 참고값이며, 달러
        결제 상품은 카드 해외이용 수수료가 따로 붙습니다. 판매 종료 플랜도
        비교를 위해 남겨 두었습니다.
      </p>
    </section>
  );
}
