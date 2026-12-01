"use client";

import { ArrowRight, ArrowUpRight, Flame, Sparkles } from "lucide-react";
import {
  criteriaLabel,
  dealClickSlug,
  dealCtaLabel,
  discountRate,
  type CuratedDeal,
  type DealCategory,
} from "@/lib/deals";
import { won } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * 큐레이션 카드 한 장(컴팩트).
 *
 * 정보 순서는 SNS 프로필 링크 페이지에서 사람들이 실제로 보는 순서를 따랐다.
 *  ① 무슨 카테고리인지(이모지 타일) ② 뭐 하는 물건인지(제목)
 *  ③ 왜 지금 봐야 하는지(한 줄, 2줄까지) ④ 얼마면 사는지(기준가) ⑤ 버튼
 *
 * 2026-12-01 개편에서 세로 길이를 줄였다: 패딩 16→14px, 타일 44→36px,
 * 설명 3줄→2줄, 태그 4개→2개, 버튼 높이 축소. 정보는 그대로 두고 여백만
 * 덜어서, 한 화면에 카드가 두 줄까지 들어온다.
 *
 * 가격은 확인한 것만 보여 준다. 확인 전에는 정가·할인율 대신 "사는 기준"을
 * 보여 주므로, 숫자를 지어내지 않으면서도 카드가 비어 보이지 않는다.
 * 버튼은 언제나 `/go/deal-<id>` 를 거쳐 클릭이 집계된다.
 */

const categoryStyle: Record<
  DealCategory,
  { tile: string; label: string; wash: string }
> = {
  "생활/생필품": {
    tile: "from-amber-400 to-orange-500",
    label: "text-amber-700 dark:text-amber-300",
    wash: "from-amber-200/50",
  },
  "디지털/가전": {
    tile: "from-sky-400 to-indigo-500",
    label: "text-sky-700 dark:text-sky-300",
    wash: "from-sky-200/50",
  },
  "식품/건강": {
    tile: "from-brand-400 to-teal-500",
    label: "text-brand-700 dark:text-brand-300",
    wash: "from-brand-200/50",
  },
  "무료혜택/앱테크": {
    tile: "from-violet-400 to-fuchsia-500",
    label: "text-violet-700 dark:text-violet-300",
    wash: "from-violet-200/50",
  },
};

export default function DealCard({
  deal,
  clicks = 0,
}: {
  deal: CuratedDeal;
  /** `/go/deal-<id>` 클릭 수 — 5회 이상일 때만 숫자로 보여 준다. */
  clicks?: number;
}) {
  const style = categoryStyle[deal.category];
  const rate = discountRate(deal);
  const isExternal = Boolean(deal.partnerUrl || deal.searchQuery);
  const showClicks = clicks >= 5;
  // 카드가 길어지지 않도록 태그는 두 개까지만 보여 준다.
  const tags = deal.tags.slice(0, 2);

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-[1.4rem] border border-zinc-200/80 bg-white p-3.5 shadow-[var(--shadow-card)] transition-all duration-300",
        "hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[var(--shadow-lift)] dark:border-zinc-800/80 dark:bg-zinc-900/60 dark:hover:border-zinc-700",
        deal.featured && "ring-1 ring-brand-500/20 dark:ring-brand-400/20",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b to-transparent opacity-70",
          style.wash,
        )}
      />

      <div className="relative flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden
            className={cn(
              "grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-[16px] shadow-[0_8px_16px_-12px_rgba(15,23,42,0.6)]",
              style.tile,
            )}
          >
            {deal.emoji}
          </span>
          <span className="min-w-0">
            <span
              className={cn(
                "block truncate text-[10px] font-extrabold tracking-wide",
                style.label,
              )}
            >
              {deal.category}
            </span>
            <span className="block text-[10px] font-medium text-zinc-400 dark:text-zinc-500">
              {deal.store}
            </span>
          </span>
        </div>

        {rate !== null ? (
          <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-rose-500 px-2 py-0.5 text-[10.5px] font-extrabold tabular-nums text-white shadow-[0_6px_14px_-8px_rgba(244,63,94,0.9)]">
            {rate}%
          </span>
        ) : deal.featured ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-500/10 px-2 py-0.5 text-[10px] font-extrabold text-brand-700 ring-1 ring-inset ring-brand-500/25 dark:text-brand-300">
            <Sparkles className="h-3 w-3" aria-hidden />
            추천
          </span>
        ) : showClicks ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-extrabold tabular-nums text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
            <Flame className="h-3 w-3" aria-hidden />
            {clicks}
          </span>
        ) : null}
      </div>

      <h3 className="relative mt-2 line-clamp-2 text-[14.5px] font-extrabold leading-snug tracking-tight text-zinc-900 dark:text-white">
        {deal.title}
      </h3>
      <p className="relative mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-zinc-600 dark:text-zinc-300">
        {deal.hook}
      </p>

      <div className="relative mt-2">
        {deal.price ? (
          <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
            {deal.price.list !== null ? (
              <del className="text-[11px] font-medium tabular-nums text-zinc-400">
                {won(deal.price.list)}
              </del>
            ) : null}
            <strong className="text-[17px] font-extrabold leading-none tabular-nums text-zinc-900 dark:text-white">
              {won(deal.price.now)}
            </strong>
            <span className="text-[10px] font-medium text-zinc-400">
              {deal.price.checkedAt.slice(5).replace("-", ".")} 확인
            </span>
          </div>
        ) : deal.criteria ? (
          <div className="flex items-center justify-between gap-2 rounded-lg bg-brand-50/80 px-2 py-1.5 ring-1 ring-inset ring-brand-200/70 dark:bg-brand-500/10 dark:ring-brand-500/25">
            <span className="text-[10px] font-bold text-brand-800 dark:text-brand-300">
              사는 기준
            </span>
            <span className="text-[11.5px] font-extrabold tabular-nums text-brand-700 dark:text-brand-200">
              {criteriaLabel(deal.criteria)}
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 rounded-lg bg-violet-50/80 px-2 py-1.5 ring-1 ring-inset ring-violet-200/70 dark:bg-violet-500/10 dark:ring-violet-500/25">
            <span className="text-[10px] font-bold text-violet-800 dark:text-violet-300">
              비용
            </span>
            <span className="text-[11.5px] font-extrabold text-violet-700 dark:text-violet-200">
              0원 · 가입 없이
            </span>
          </div>
        )}
      </div>

      {tags.length > 0 ? (
        <ul className="relative mt-2 flex flex-wrap gap-1">
          {tags.map((tag) => (
            <li
              key={tag}
              className="rounded-md bg-zinc-100/80 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-500 dark:bg-zinc-800/80 dark:text-zinc-400"
            >
              #{tag}
            </li>
          ))}
        </ul>
      ) : null}

      <div className="relative mt-auto pt-3">
        <a
          href={`/go/${dealClickSlug(deal.id)}`}
          rel={isExternal ? "nofollow sponsored" : undefined}
          className={cn(
            "flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[12.5px] font-extrabold transition-all duration-200",
            "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25",
            isExternal
              ? "bg-gradient-to-r from-zinc-900 to-zinc-800 text-white shadow-sm hover:from-zinc-800 hover:to-zinc-700 dark:from-white dark:to-zinc-200 dark:text-zinc-900 dark:hover:from-zinc-100 dark:hover:to-white"
              : "bg-gradient-to-r from-brand-500 to-teal-500 text-white shadow-[var(--shadow-glow)] hover:from-brand-400 hover:to-teal-400",
          )}
        >
          {dealCtaLabel(deal)}
          {isExternal ? (
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          ) : (
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          )}
        </a>
      </div>
    </article>
  );
}
