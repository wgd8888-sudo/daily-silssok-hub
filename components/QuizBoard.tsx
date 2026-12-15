"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CalendarClock, CheckCircle2, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import QuizCard from "@/components/QuizCard";
import { PillTabs } from "@/components/ui/Tabs";
import { buttonClass } from "@/components/ui/Button";
import type { QuizItem } from "@/lib/data";
import { daysUntil } from "@/lib/date";
import {
  DEFAULT_QUIZ_FILTER,
  answerCounts,
  deadlineCounts,
  filterQuizItems,
  isQuizOpen,
  sortQuizItems,
  type DeadlineFilter,
  type QuizStatusFilter,
} from "@/lib/quiz-filter";

const statusOptions: { value: QuizStatusFilter; label: string }[] = [
  { value: "open", label: "진행중" },
  { value: "closed", label: "마감" },
  { value: "all", label: "전체" },
];

const deadlineOptions: { value: DeadlineFilter; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "d0", label: "오늘 마감" },
  { value: "d3", label: "3일 이내" },
  { value: "d7", label: "7일 이내" },
];

export default function QuizBoard({
  items,
  today,
}: {
  items: QuizItem[];
  today: string;
}) {
  const [status, setStatus] = useState<QuizStatusFilter>(DEFAULT_QUIZ_FILTER.status);
  const [host, setHost] = useState(DEFAULT_QUIZ_FILTER.host);
  const [prizeType, setPrizeType] = useState(DEFAULT_QUIZ_FILTER.prizeType);
  const [query, setQuery] = useState(DEFAULT_QUIZ_FILTER.query);
  const [deadline, setDeadline] = useState<DeadlineFilter>(DEFAULT_QUIZ_FILTER.deadline);
  const [answerOnly, setAnswerOnly] = useState(DEFAULT_QUIZ_FILTER.answerOnly);
  const reduceMotion = useReducedMotion();

  const hosts = useMemo(
    () => Array.from(new Set(items.map((item) => item.host))).sort(),
    [items],
  );
  const prizeTypes = useMemo(
    () => Array.from(new Set(items.map((item) => item.prizeType))).sort(),
    [items],
  );

  // 경품·마감·정답 칩에 붙는 건수는 칩 자체의 조건을 빼고 센다(눌렀을 때 실제로 보일 개수).
  const baseFiltered = useMemo(
    () =>
      filterQuizItems(items, today, {
        status,
        host,
        prizeType: "all",
        query,
        deadline: "all",
        answerOnly: false,
      }),
    [items, status, host, query, today],
  );
  const deadlineCount = useMemo(() => deadlineCounts(baseFiltered, today), [baseFiltered, today]);
  // 정답 칩도 같은 목록에서 센다(정답 조건만 제외).
  const answerCount = useMemo(() => answerCounts(baseFiltered), [baseFiltered]);

  const prizeTypeCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of baseFiltered) {
      counts.set(item.prizeType, (counts.get(item.prizeType) ?? 0) + 1);
    }
    return counts;
  }, [baseFiltered]);

  const filtered = useMemo(
    () =>
      sortQuizItems(
        filterQuizItems(items, today, {
          status,
          host,
          prizeType,
          query,
          deadline,
          answerOnly,
        }),
        today,
      ),
    [items, today, status, host, prizeType, query, deadline, answerOnly],
  );

  const openCount = items.filter((item) => isQuizOpen(item, today)).length;
  const filteredUrgent = filtered.filter((item) => {
    const days = daysUntil(item.endDate, today);
    return days >= 0 && days <= 3;
  }).length;
  const hasFilter =
    status !== DEFAULT_QUIZ_FILTER.status ||
    host !== DEFAULT_QUIZ_FILTER.host ||
    prizeType !== DEFAULT_QUIZ_FILTER.prizeType ||
    query !== DEFAULT_QUIZ_FILTER.query ||
    deadline !== DEFAULT_QUIZ_FILTER.deadline ||
    answerOnly !== DEFAULT_QUIZ_FILTER.answerOnly;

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

        <div className="mt-2 flex flex-col gap-2 border-t border-dashed border-zinc-200/80 pt-3 dark:border-zinc-800/80 sm:flex-row sm:items-center">
          <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
            <CalendarClock className="h-3.5 w-3.5" aria-hidden />
            마감
          </span>
          <PillTabs
            options={deadlineOptions.map((option) => ({
              ...option,
              count: deadlineCount[option.value],
            }))}
            value={deadline}
            onChange={(next) => {
              setDeadline(next);
              // 마감 임박은 진행중 이벤트에만 의미가 있으므로 상태를 진행중으로 맞춰 준다.
              if (next !== "all" && status === "closed") setStatus("open");
            }}
            ariaLabel="마감 임박"
            className="-mx-1 self-start overflow-x-auto border-0 bg-transparent p-0 dark:bg-transparent sm:mx-0"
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

        <div className="mt-3 flex flex-col gap-2 border-t border-dashed border-zinc-200/80 pt-3 dark:border-zinc-800/80 sm:flex-row sm:items-center">
          <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
            정답
          </span>
          <PillTabs
            options={[
              { value: "all", label: "전체", count: answerCount.all },
              { value: "confirmed", label: "정답 확인됨", count: answerCount.confirmed },
            ]}
            value={answerOnly ? "confirmed" : "all"}
            onChange={(next) => setAnswerOnly(next === "confirmed")}
            ariaLabel="정답 확인 여부"
            className="-mx-1 self-start overflow-x-auto border-0 bg-transparent p-0 dark:bg-transparent sm:mx-0"
          />
          <p className="text-[11.5px] text-zinc-400 dark:text-zinc-500 sm:ml-auto">
            공식 공지·이미지에서 직접 확인한 정답을 상세에 실은 이벤트만 골라 봅니다
          </p>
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
              setDeadline("all");
              setAnswerOnly(false);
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
              setDeadline("all");
              setAnswerOnly(false);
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
