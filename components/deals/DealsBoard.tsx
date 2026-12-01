"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ChevronDown,
  ChevronUp,
  Info,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import DealCard from "@/components/deals/DealCard";
import {
  countByCategory,
  DEAL_ALL_CATEGORY,
  DEAL_CATEGORIES,
  DEAL_SORTS,
  dealClickSlug,
  filterDeals,
  sortDeals,
  type CuratedDeal,
  type DealCategoryFilter,
  type DealClickCounts,
  type DealSort,
} from "@/lib/deals";
import { cn } from "@/lib/utils";

/**
 * /deals 의 필터·검색·정렬 보드.
 *
 * 목록이 13개 안팎이라 필터는 전부 브라우저에서 돌린다(서버 왕복 없음).
 * 클릭 수만 `/api/stats/clicks` 에서 한 번 받아 '인기순'과 카드의 화재 배지에
 * 쓴다. 집계 저장소가 없거나 실패해도 화면은 그대로 동작하고, 인기순은
 * 추천순과 같은 순서가 된다.
 *
 * 스크롤을 줄이기 위해 **처음에는 6장만** 보여 주고, 나머지는 `더보기` 로
 * 펼친다. 카테고리·검색어·정렬을 바꾸면 다시 6장으로 접힌다(필터를 바꿨는데
 * 이전에 펼친 상태가 남아 있으면 결과가 3개뿐인데도 길게 느껴진다).
 */

/** 처음 보여 주는 카드 수 — 데스크톱 2줄, 모바일은 화면 두 장 남짓 */
const INITIAL_VISIBLE = 6;

export default function DealsBoard({
  items,
  disclosure,
  updatedAt,
}: {
  items: CuratedDeal[];
  /** 제휴 카드 영역 위에 항상 보이는 대가성 문구 */
  disclosure: string;
  /** 데이터 기준일 (YYYY-MM-DD) */
  updatedAt: string;
}) {
  const [category, setCategory] = useState<DealCategoryFilter>(
    DEAL_ALL_CATEGORY,
  );
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<DealSort>("추천순");
  const [limit, setLimit] = useState(INITIAL_VISIBLE);
  const [counts, setCounts] = useState<DealClickCounts>({});
  const reduceMotion = useReducedMotion();

  // 클릭 수는 화면을 막지 않고 뒤에서 채운다.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/stats/clicks")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: unknown) => {
        if (cancelled || !data || typeof data !== "object") return;
        const rows = (data as { deals?: unknown }).deals;
        if (!Array.isArray(rows)) return;
        const next: Record<string, number> = {};
        for (const row of rows as Record<string, unknown>[]) {
          if (typeof row.slug !== "string") continue;
          const count = Number(row.count);
          next[row.slug] = Number.isFinite(count) && count > 0 ? count : 0;
        }
        setCounts(next);
      })
      .catch(() => {
        // 집계는 부가 정보 — 실패해도 정렬 기본값으로 동작한다.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const categoryCounts = useMemo(() => countByCategory(items), [items]);
  const visible = useMemo(
    () => sortDeals(filterDeals(items, { category, query }), sort, counts),
    [items, category, query, sort, counts],
  );
  const shown = visible.slice(0, limit);
  const hiddenCount = Math.max(visible.length - shown.length, 0);
  const hasPriceData = items.some((item) => item.price !== null);
  const filtering = category !== DEAL_ALL_CATEGORY || query.trim().length > 0;

  function changeCategory(next: DealCategoryFilter) {
    setCategory(next);
    setLimit(INITIAL_VISIBLE);
  }

  function changeQuery(next: string) {
    setQuery(next);
    setLimit(INITIAL_VISIBLE);
  }

  return (
    <section aria-labelledby="curation-title" className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2
            id="curation-title"
            className="text-[15px] font-extrabold tracking-tight text-zinc-900 dark:text-white"
          >
            오늘의 딜 큐레이션
          </h2>
          <p className="mt-0.5 text-[11.5px] text-zinc-500 dark:text-zinc-400">
            {updatedAt.replaceAll("-", ".")} 기준 · 기준가보다 싸면 사고, 아니면
            넘기세요.
          </p>
        </div>
        <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-bold tabular-nums text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
          {visible.length}개
        </span>
      </div>

      {/* 대가성 고지 — 카드가 시작되기 전에 컴팩트하게 한 줄로 둔다. */}
      <p
        role="note"
        className="flex items-start gap-1.5 rounded-xl border border-amber-300/70 bg-amber-50/80 px-2.5 py-1.5 text-[10.5px] leading-snug text-amber-900 dark:border-amber-400/25 dark:bg-amber-400/10 dark:text-amber-200"
      >
        <Info className="mt-px h-3 w-3 shrink-0" aria-hidden />
        <span>{disclosure}</span>
      </p>

      <div className="space-y-2 md:sticky md:top-16 md:z-30 md:-mx-1 md:rounded-2xl md:bg-zinc-50 md:px-1 md:py-2 dark:md:bg-zinc-950">
        <div
          role="group"
          aria-label="카테고리 필터"
          className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5"
        >
          {[DEAL_ALL_CATEGORY, ...DEAL_CATEGORIES].map((option) => {
            const active = category === option;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={active}
                onClick={() => changeCategory(option)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-bold transition-colors",
                  active
                    ? "bg-zinc-900 text-white shadow-sm dark:bg-white dark:text-zinc-900"
                    : "bg-white text-zinc-500 ring-1 ring-inset ring-zinc-200/90 hover:text-zinc-900 dark:bg-zinc-900 dark:text-zinc-400 dark:ring-zinc-800 dark:hover:text-white",
                )}
              >
                {option}
                <span
                  className={cn(
                    "text-[10.5px] font-extrabold tabular-nums",
                    active
                      ? "text-white/70 dark:text-zinc-900/60"
                      : "text-zinc-400",
                  )}
                >
                  {categoryCounts[option]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              aria-hidden
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
            />
            <label htmlFor="deal-search" className="sr-only">
              딜 검색 (상품명·태그)
            </label>
            <input
              id="deal-search"
              type="text"
              inputMode="search"
              autoComplete="off"
              value={query}
              onChange={(event) => changeQuery(event.target.value)}
              placeholder="화장지, 생수, 무료 같은 단어로 찾기"
              className="field h-10 pl-9 pr-8 text-[12.5px] font-semibold"
            />
            {query ? (
              <button
                type="button"
                onClick={() => changeQuery("")}
                aria-label="검색어 지우기"
                className="absolute right-2 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800"
              >
                <X className="h-3.5 w-3.5" aria-hidden />
              </button>
            ) : null}
          </div>

          <div className="relative shrink-0">
            <SlidersHorizontal
              aria-hidden
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
            />
            <label htmlFor="deal-sort" className="sr-only">
              정렬
            </label>
            <select
              id="deal-sort"
              value={sort}
              onChange={(event) => {
                setSort(event.target.value as DealSort);
                setLimit(INITIAL_VISIBLE);
              }}
              className="field h-10 appearance-none pl-8 pr-7 text-[12.5px] font-bold"
            >
              {DEAL_SORTS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden
              className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
            />
          </div>
        </div>
      </div>

      {!hasPriceData ? (
        <p className="text-[10.5px] leading-relaxed text-zinc-400 dark:text-zinc-500">
          실제 판매가·할인율은 쿠팡 파트너스 링크를 연결하면 카드에 표시됩니다.
          지금은 확인된 ‘사는 기준’만 보여 드려요.
        </p>
      ) : null}

      <p aria-live="polite" className="sr-only">
        {visible.length}개 딜 중 {shown.length}개가 표시됩니다.
      </p>

      {visible.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-zinc-300 bg-white/60 px-5 py-10 text-center dark:border-zinc-700 dark:bg-zinc-900/40">
          <p className="text-[13.5px] font-bold text-zinc-700 dark:text-zinc-200">
            찾는 딜이 없습니다
          </p>
          <p className="mt-1 text-[12px] text-zinc-500 dark:text-zinc-400">
            다른 단어로 찾아보거나 필터를 초기화해 보세요.
          </p>
          <button
            type="button"
            onClick={() => {
              changeCategory(DEAL_ALL_CATEGORY);
              changeQuery("");
            }}
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 py-2 text-[12.5px] font-bold text-white dark:bg-white dark:text-zinc-900"
          >
            필터 초기화
          </button>
        </div>
      ) : (
        <>
          <motion.ul layout className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence mode="popLayout" initial={false}>
              {shown.map((deal) => (
                <motion.li
                  key={deal.id}
                  layout={!reduceMotion}
                  initial={
                    reduceMotion ? false : { opacity: 0, y: 10, scale: 0.98 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduceMotion ? undefined : { opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full"
                >
                  <DealCard
                    deal={deal}
                    clicks={counts[dealClickSlug(deal.id)] ?? 0}
                  />
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>

          {/* 더보기 / 접기 — 6장을 넘는 카드는 여기서 한 번에 펼친다. */}
          {hiddenCount > 0 || limit > INITIAL_VISIBLE ? (
            <div className="flex justify-center pt-1">
              {hiddenCount > 0 ? (
                <button
                  type="button"
                  onClick={() => setLimit(visible.length)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 py-2 text-[12.5px] font-bold text-zinc-700 shadow-sm transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:bg-zinc-800"
                >
                  딜 {hiddenCount}개 더보기
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setLimit(INITIAL_VISIBLE)}
                  className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[12.5px] font-bold text-zinc-500 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                >
                  접기
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden />
                </button>
              )}
            </div>
          ) : null}
        </>
      )}

      {filtering ? (
        <p className="text-center text-[11.5px] text-zinc-400 dark:text-zinc-500">
          “{category}” · {visible.length}개 표시 중
        </p>
      ) : null}
    </section>
  );
}
