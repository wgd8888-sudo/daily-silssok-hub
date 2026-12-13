"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Flame,
  Gift,
  Megaphone,
  Trophy,
  Users,
} from "lucide-react";
import type { QuizItem } from "@/lib/data";
import { eventCode } from "@/lib/data";
import { dayLabel, daysUntil, formatDotDate } from "@/lib/date";
import { formatDeadline } from "@/lib/deadline";
import { stripMarkup } from "@/lib/markup";
import { hasConfirmedAnswers } from "@/lib/quiz-filter";
import { Accordion } from "@/components/ui/Accordion";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

const toneClass: Record<string, string> = {
  urgent:
    "bg-rose-500 text-white shadow-[0_6px_16px_-8px_rgba(244,63,94,0.9)] dark:bg-rose-500",
  soon: "bg-amber-400 text-amber-950 dark:bg-amber-400 dark:text-amber-950",
  normal:
    "bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-200/80 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/25",
  closed:
    "bg-zinc-100 text-zinc-400 ring-1 ring-inset ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-500 dark:ring-zinc-700",
};

export default function QuizCard({
  item,
  today,
}: {
  item: QuizItem;
  today: string;
}) {
  const days = daysUntil(item.endDate, today);
  const dday = dayLabel(days);
  const closed = days < 0;
  const urgent = !closed && days <= 3;
  const reduceMotion = useReducedMotion();

  return (
    <motion.article
      layout
      whileHover={reduceMotion || closed ? undefined : { y: -4 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className={cn(
        "group relative flex h-full flex-col gap-4 overflow-hidden rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-[var(--shadow-card)] transition-shadow duration-300 dark:border-zinc-800/80 dark:bg-zinc-900/60",
        closed
          ? "opacity-75"
          : "hover:shadow-[var(--shadow-lift)] dark:hover:border-zinc-700",
      )}
    >
      {urgent ? (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-rose-400 to-transparent"
        />
      ) : null}

      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <Link
            href={`/quiz/${item.id}`}
            aria-label={`${eventCode(item.eventNo)} ${item.title} 상세 안내`}
            className="inline-flex items-center rounded-lg bg-brand-600 px-2 py-1 text-[11px] font-extrabold tabular-nums tracking-[0.06em] text-white transition hover:bg-brand-700 dark:bg-brand-500 dark:text-brand-950 dark:hover:bg-brand-400"
          >
            {eventCode(item.eventNo)}
          </Link>
          <Badge tone="neutral">{item.hostType}</Badge>
          <Badge tone={item.category === "퀴즈" ? "violet" : "sky"}>
            {item.category}
          </Badge>
          {hasConfirmedAnswers(item) ? (
            <Badge tone="amber">
              <CheckCircle2 className="h-3 w-3" aria-hidden />
              정답 확인
            </Badge>
          ) : null}
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold tabular-nums",
            toneClass[dday.tone],
          )}
        >
          {dday.tone === "urgent" ? (
            <Flame className="h-3.5 w-3.5" aria-hidden />
          ) : null}
          {dday.text}
        </span>
      </div>

      <div>
        <p className="flex items-center gap-1.5 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
          <Megaphone className="h-3.5 w-3.5" aria-hidden />
          {item.host}
        </p>
        <h3 className="mt-1.5 text-[15px] font-bold leading-snug text-zinc-900 transition-colors group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
          <Link href={`/quiz/${item.id}`} className="outline-none focus-visible:underline">
            {item.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-zinc-500 dark:text-zinc-400">
          {stripMarkup(item.summary)}
        </p>
      </div>

      <div className="rounded-2xl border border-brand-100 bg-gradient-to-br from-brand-50 to-teal-50/60 p-3.5 dark:border-brand-500/15 dark:from-brand-500/10 dark:to-teal-500/5">
        <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-brand-700 dark:text-brand-300">
          <Gift className="h-3.5 w-3.5" aria-hidden />
          경품
        </p>
        <p className="mt-1 flex flex-wrap items-baseline gap-x-1.5 text-[13.5px] font-bold text-brand-900 dark:text-brand-100">
          {item.prize}
          {item.winners ? (
            <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-brand-700 dark:text-brand-300">
              <Users className="h-3 w-3" aria-hidden />
              {item.winners.toLocaleString("ko-KR")}명 추첨
            </span>
          ) : null}
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-x-3 gap-y-2.5 text-xs">
        <div>
          <dt className="flex items-center gap-1 text-[11px] text-zinc-400">
            <CalendarClock className="h-3 w-3" aria-hidden />
            마감
          </dt>
          <dd className="mt-0.5 font-semibold text-zinc-700 dark:text-zinc-200">
            {formatDeadline(item.endDate, item.endTime)}
          </dd>
        </div>
        <div>
          <dt className="flex items-center gap-1 text-[11px] text-zinc-400">
            <Trophy className="h-3 w-3" aria-hidden />
            발표
          </dt>
          <dd className="mt-0.5 font-semibold text-zinc-700 dark:text-zinc-200">
            {item.announceDate ? formatDotDate(item.announceDate) : "공지 확인"}
          </dd>
        </div>
        <div>
          <dt className="flex items-center gap-1 text-[11px] text-zinc-400">
            <ArrowUpRight className="h-3 w-3" aria-hidden />
            참여 방식
          </dt>
          <dd className="mt-0.5 font-semibold text-zinc-700 dark:text-zinc-200">
            {item.entryType}
          </dd>
        </div>
        <div>
          <dt className="flex items-center gap-1 text-[11px] text-zinc-400">
            <Clock3 className="h-3 w-3" aria-hidden />
            예상 소요
          </dt>
          <dd className="mt-0.5 font-semibold text-zinc-700 dark:text-zinc-200">
            {item.estimatedMinutes ? `약 ${item.estimatedMinutes}분` : "공지 확인"}
          </dd>
        </div>
      </dl>

      <Accordion title="참여 방법 보기" icon={<Gift className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" aria-hidden />}>
        <ol className="space-y-2">
          {item.howTo.map((step, index) => (
            <li key={step} className="flex gap-2 text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-300">
              <span className="mt-0.5 grid h-4.5 w-4.5 shrink-0 place-items-center rounded-full bg-brand-100 text-[10px] font-bold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                {index + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        <p className="mt-3 rounded-lg bg-white/70 px-2.5 py-2 text-[11.5px] leading-relaxed text-zinc-500 dark:bg-zinc-950/40 dark:text-zinc-400">
          참여 조건: {item.eligibility}
        </p>
      </Accordion>

      <div className="mt-auto flex items-stretch gap-2">
        <Link
          href={`/quiz/${item.id}`}
          className="inline-flex shrink-0 items-center justify-center gap-1 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-[12.5px] font-semibold text-zinc-600 transition hover:border-brand-300 hover:text-brand-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-brand-500/40 dark:hover:text-brand-300"
        >
          <BookOpen className="h-3.5 w-3.5" aria-hidden />
          상세 안내
        </Link>
        <a
          href={item.link}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={closed}
          tabIndex={closed ? -1 : undefined}
          className={cn(
            "inline-flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-[12.5px] font-semibold transition-all",
            closed
              ? "cursor-not-allowed bg-zinc-100 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500"
              : "bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100",
          )}
        >
          <span className="truncate">
            {closed ? "마감된 이벤트" : item.linkLabel}
          </span>
          {closed ? null : <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden />}
        </a>
      </div>
    </motion.article>
  );
}
