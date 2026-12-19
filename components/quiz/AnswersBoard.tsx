"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  CalendarClock,
  Check,
  ChevronRight,
  Copy,
  Gift,
  Megaphone,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { RichText } from "@/components/quiz/RichText";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { PillTabs } from "@/components/ui/Tabs";
import { eventCode, type QuizItem } from "@/lib/data";
import { dayLabel, daysUntil } from "@/lib/date";
import { formatDeadline } from "@/lib/deadline";
import {
  DEFAULT_ANSWER_FILTER,
  answerCopyText,
  answerCountLabel,
  answerStatusCounts,
  filterAnsweredQuiz,
  type AnswerFilterState,
  type AnswerStatusFilter,
} from "@/lib/quiz-answers";
import { cn } from "@/lib/utils";

const ddayClass = {
  urgent: "bg-rose-500 text-white",
  soon: "bg-amber-400 text-amber-950",
  normal:
    "bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-200/80 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/25",
  closed:
    "bg-zinc-100 text-zinc-400 ring-1 ring-inset ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-500 dark:ring-zinc-700",
} as const;

/** 카드의 '정답 복사' 버튼 — 클립보드가 막힌 환경에서는 임시 textarea 로 대신한다. */
function AnswerCopyButton({ item }: { item: QuizItem }) {
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function copy() {
    const text = answerCopyText(item);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`${eventCode(item.eventNo)} ${item.title} 정답 복사`}
      className={buttonClass({ variant: "ghost", size: "sm" })}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" aria-hidden />
      ) : (
        <Copy className="h-3.5 w-3.5" aria-hidden />
      )}
      {copied ? "복사됨" : "정답 복사"}
    </button>
  );
}

function AnswerCard({ item, today }: { item: QuizItem; today: string }) {
  const days = daysUntil(item.endDate, today);
  const dday = dayLabel(days);
  const closed = days < 0;

  return (
    <article
      id={`no-${item.eventNo}`}
      className={cn(
        "scroll-mt-24 rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-[var(--shadow-card)] dark:border-zinc-800/80 dark:bg-zinc-900/50 sm:p-6",
        closed && "opacity-80",
      )}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <Link
          href={`/quiz/${item.id}`}
          aria-label={`${eventCode(item.eventNo)} ${item.title} 상세 안내`}
          className="inline-flex items-center rounded-lg bg-brand-600 px-2 py-1 text-[11px] font-extrabold tabular-nums tracking-[0.06em] text-white transition hover:bg-brand-700 dark:bg-brand-500 dark:text-brand-950 dark:hover:bg-brand-400"
        >
          {eventCode(item.eventNo)}
        </Link>
        <Badge tone="neutral">{item.hostType}</Badge>
        <Badge tone="amber">
          <BadgeCheck className="h-3 w-3" aria-hidden />
          {answerCountLabel(item)}
        </Badge>
        <span
          className={cn(
            "ml-auto inline-flex shrink-0 items-center rounded-lg px-2.5 py-1 text-xs font-extrabold tabular-nums",
            ddayClass[dday.tone],
          )}
        >
          {dday.text}
        </span>
      </div>

      <h2 className="mt-3 text-[16px] font-extrabold leading-snug tracking-tight text-zinc-900 dark:text-white sm:text-[18px]">
        <Link
          href={`/quiz/${item.id}`}
          className="transition hover:text-brand-700 dark:hover:text-brand-300"
        >
          {item.title}
        </Link>
      </h2>

      <p className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-zinc-500 dark:text-zinc-400">
        <span className="inline-flex items-center gap-1">
          <Megaphone className="h-3.5 w-3.5" aria-hidden />
          {item.host}
        </span>
        <span className="inline-flex items-center gap-1">
          <CalendarClock className="h-3.5 w-3.5" aria-hidden />
          {formatDeadline(item.endDate, item.endTime)} 마감
        </span>
        <span className="inline-flex items-center gap-1">
          <Gift className="h-3.5 w-3.5" aria-hidden />
          {item.prize}
        </span>
      </p>

      <dl className="mt-4 space-y-2.5 rounded-2xl border border-amber-300/80 bg-amber-50/70 p-4 dark:border-amber-400/30 dark:bg-amber-400/10">
        {(item.answers ?? []).map((entry) => (
          <div key={`${entry.question}-${entry.answer}`}>
            <dt className="text-[12.5px] leading-snug text-zinc-600 dark:text-zinc-300">
              {entry.question}
            </dt>
            <dd className="mt-1">
              <RichText
                text={`==${entry.answer}==`}
                className="break-words text-[14.5px] font-extrabold leading-relaxed text-zinc-900 dark:text-white"
              />
            </dd>
          </div>
        ))}
      </dl>
      {item.answerNote ? (
        <p className="mt-2 text-[11.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
          근거: {item.answerNote}
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Link
          href={`/quiz/${item.id}`}
          className={buttonClass({ variant: "outline", size: "sm" })}
        >
          상세 안내·응모 방법
          <ChevronRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
        {closed ? (
          <span className="text-[11.5px] font-semibold text-zinc-400 dark:text-zinc-500">
            마감된 이벤트 · 다음 회차를 기다려 주세요
          </span>
        ) : (
          <a
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass({ variant: "ghost", size: "sm" })}
          >
            공식 응모 페이지
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </a>
        )}
        <AnswerCopyButton item={item} />
      </div>
    </article>
  );
}

export default function AnswersBoard({
  items,
  today,
}: {
  items: QuizItem[];
  today: string;
}) {
  const [query, setQuery] = React.useState(DEFAULT_ANSWER_FILTER.query);
  const [status, setStatus] = React.useState<AnswerStatusFilter>(
    DEFAULT_ANSWER_FILTER.status,
  );

  const counts = React.useMemo(
    () => answerStatusCounts(items, today),
    [items, today],
  );

  const filtered = React.useMemo(
    () => filterAnsweredQuiz(items, today, { query, status }),
    [items, today, query, status],
  );

  const questionCount = React.useMemo(
    () => filtered.reduce((sum, item) => sum + (item.answers?.length ?? 0), 0),
    [filtered],
  );

  const hasFilter =
    query.trim() !== DEFAULT_ANSWER_FILTER.query ||
    status !== DEFAULT_ANSWER_FILTER.status;

  const reset = () => {
    setQuery(DEFAULT_ANSWER_FILTER.query);
    setStatus(DEFAULT_ANSWER_FILTER.status);
  };

  return (
    <section aria-label="정답 모음 목록" className="space-y-4">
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
              placeholder="기관명·문제·정답으로 찾기 (예: 지진, O X, 사회보험)"
              aria-label="정답 검색"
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
            options={[
              { value: "all", label: "전체", count: counts.all },
              { value: "open", label: "응모 가능", count: counts.open },
            ]}
            value={status}
            onChange={setStatus}
            ariaLabel="응모 가능 여부"
            className="shrink-0"
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-zinc-200/80 pt-3 dark:border-zinc-800/80">
          <p className="text-[13px] text-zinc-500 dark:text-zinc-400" aria-live="polite">
            이벤트{" "}
            <strong className="font-bold text-zinc-900 tabular-nums dark:text-white">
              {filtered.length}
            </strong>
            건 · 정답{" "}
            <strong className="font-bold text-amber-600 tabular-nums dark:text-amber-300">
              {questionCount}
            </strong>
            문항
          </p>
          {hasFilter ? (
            <button
              type="button"
              onClick={reset}
              className={buttonClass({ variant: "ghost", size: "sm" })}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden />
              검색·필터 초기화
            </button>
          ) : null}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-zinc-300 bg-white/60 p-12 text-center dark:border-zinc-700 dark:bg-zinc-900/40">
          <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">
            조건에 맞는 정답이 없습니다
          </p>
          <p className="mt-1 text-[13px] text-zinc-500 dark:text-zinc-400">
            검색어를 바꾸거나 &lsquo;응모 가능&rsquo; 필터를 풀어 보세요.
          </p>
          <button
            type="button"
            onClick={reset}
            className={buttonClass({ variant: "outline", size: "sm", className: "mt-4" })}
          >
            전체 정답 보기
          </button>
        </div>
      ) : (
        filtered.map((item) => (
          <AnswerCard key={item.id} item={item} today={today} />
        ))
      )}
    </section>
  );
}
