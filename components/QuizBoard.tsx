"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import QuizCard from "@/components/QuizCard";
import { PillTabs } from "@/components/ui/Tabs";
import { buttonClass } from "@/components/ui/Button";
import type { QuizItem } from "@/lib/data";
import { daysUntil } from "@/lib/date";

type StatusFilter = "open" | "closed" | "all";

const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: "open", label: "진행중" },
  { value: "closed", label: "마감" },
  { value: "all", label: "전체" },
];

export default function QuizBoard({
  items,
  today,
}: {
  items: QuizItem[];
  today: string;
}) {
  const [status, setStatus] = useState<StatusFilter>("open");
  const [host, setHost] = useState("all");
  const [prizeType, setPrizeType] = useState("all");
  const [query, setQuery] = useState("");
  const reduceMotion = useReducedMotion();

  const hosts = useMemo(
    () => Array.from(new Set(items.map((item) => item.host))).sort(),
    [items],
  );
  const prizeTypes = useMemo(
    () => Array.from(new Set(items.map((item) => item.prizeType))).sort(),
    [items],
  );

  const baseFiltered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items.filter((item) => {
      const isOpen = daysUntil(item.endDate, today) >= 0;
      if (status === "open" && !isOpen) return false;
      if (status === "closed" && isOpen) return false;
      if (host !== "all" && item.host !== host) return false;
      if (!needle) return true;
      const haystack = [item.title, item.host, item.prize, ...(item.tags ?? [])]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [items, status, host, query, today]);

  const prizeTypeCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of baseFiltered) {
      counts.set(item.prizeType, (counts.get(item.prizeType) ?? 0) + 1);
    }
    return counts;
  }, [baseFiltered]);

  const filtered = useMemo(() => {
    const list =
      prizeType === "all"
        ? baseFiltered
        : baseFiltered.filter((item) => item.prizeType === prizeType);
    return [...list].sort((a, b) => {
      const aOpen = daysUntil(a.endDate, today) >= 0;
      const bOpen = daysUntil(b.endDate, today) >= 0;
      if (aOpen !== bOpen) return aOpen ? -1 : 1;
      return aOpen
        ? a.endDate.localeCompare(b.endDate)
        : b.endDate.localeCompare(a.endDate);
    });
  }, [baseFiltered, prizeType, today]);

  const openCount = items.filter(
    (item) => daysUntil(item.endDate, today) >= 0,
  ).length;
  const filteredUrgent = filtered.filter((item) => {
    const days = daysUntil(item.endDate, today);
    return days >= 0 && days <= 3;
  }).length;
  const hasFilter =
    status !== "open" || host !== "all" || prizeType !== "all" || query !== "";

  const prizeOptions = useMemo(
    () => [
      { value: "all", label: "전체", count: baseFiltered.length },
      ...prizeTypes.map((name) => ({
        value: name,
        label: name,
        count: prizeTypeCounts.get(name) ?? 0,
      })),
    ],
    [baseFiltered.length, prizeTypes, prizeTypeCounts],
  );

  return (
    <section aria-label="이벤트 목록" className="space-y-5">
      <div className="rounded-3xl border border-zinc-200/80 bg-white p-4 shadow-[var(--shadow-card)] dark:border-zinc-800/80 dark:bg-zinc-900/60 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="기관명·경품·키워드로 찾기 (예: 네이버페이, 설문)"
              aria-label="이벤트 검색"
              className="field pl-10 pr-10"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="검색어 지우기"
                className="absolute right-2.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                <X className="h-3.5 w-3.5" aria-hidden />
              </button>
            ) : null}
          </div>

          <PillTabs
            options={statusOptions.map((option) => ({
              ...option,
              count:
                option.value === "open"
                  ? openCount
                  : option.value === "closed"
                    ? items.length - openCount
                    : items.length,
            }))}
            value={status}
            onChange={setStatus}
            ariaLabel="진행 상태"
            className="shrink-0"
          />
        </div>

        <div className="mt-3 flex flex-col gap-2 border-t border-dashed border-zinc-200/80 pt-3 dark:border-zinc-800/80 sm:flex-row sm:items-center">
          <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden />
            경품
          </span>
          <PillTabs
            options={prizeOptions}
            value={prizeType}
            onChange={setPrizeType}
            ariaLabel="경품 종류"
            className="-mx-1 self-start overflow-x-auto border-0 bg-transparent p-0 dark:bg-transparent sm:mx-0"
          />

          <label className="relative shrink-0 sm:ml-auto">
            <span className="sr-only">주최 기관</span>
            <select
              value={host}
              onChange={(event) => setHost(event.target.value)}
              className="h-9 w-full appearance-none rounded-full border border-zinc-200 bg-white pl-3.5 pr-8 text-[12.5px] font-semibold text-zinc-700 outline-none transition hover:border-zinc-300 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 sm:w-auto"
            >
              <option value="all">전체 주최</option>
              {hosts.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
            <span
              aria-hidden
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[9px] text-zinc-400"
            >
              ▼
            </span>
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[13px] text-zinc-500 dark:text-zinc-400">
          총 <strong className="font-bold text-zinc-900 tabular-nums dark:text-white">{filtered.length}</strong>건
          {filteredUrgent > 0 ? (
            <>
              {" · "}
              <strong className="font-bold text-rose-500 tabular-nums">
                마감 임박 {filteredUrgent}건
              </strong>
            </>
          ) : null}
          {" · "}마감일 기준 정렬
        </p>
        {hasFilter ? (
          <button
            type="button"
            onClick={() => {
              setStatus("open");
              setHost("all");
              setPrizeType("all");
              setQuery("");
            }}
            className={buttonClass({ variant: "ghost", size: "sm" })}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            필터 초기화
          </button>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-zinc-300 bg-white/60 p-12 text-center dark:border-zinc-700 dark:bg-zinc-900/40">
          <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">
            조건에 맞는 이벤트가 없습니다
          </p>
          <p className="mt-1 text-[13px] text-zinc-500 dark:text-zinc-400">
            검색어를 바꾸거나 필터를 초기화해 보세요.
          </p>
          <button
            type="button"
            onClick={() => {
              setStatus("all");
              setHost("all");
              setPrizeType("all");
              setQuery("");
            }}
            className={buttonClass({ variant: "outline", size: "sm", className: "mt-4" })}
          >
            전체 이벤트 보기
          </button>
        </div>
      ) : (
        <motion.div
          layout={!reduceMotion}
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
          <AnimatePresence initial={false}>
            {filtered.map((item) => (
              <motion.div
                key={item.id}
                className="h-full"
                layout={!reduceMotion}
                initial={reduceMotion ? false : { opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              >
                <QuizCard item={item} today={today} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}
