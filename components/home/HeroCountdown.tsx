"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, Flame, TimerReset } from "lucide-react";
import { dayLabel, daysUntil } from "@/lib/date";
import { deadlineEpoch, formatDeadline } from "@/lib/deadline";
import { cn } from "@/lib/utils";

type CountdownTarget = {
  title: string;
  host: string;
  endDate: string;
  /** 공지에 적힌 마감 시각(HH:MM). 없으면 그날의 끝을 마감으로 본다. */
  endTime?: string | null;
  link: string;
};

type Remaining = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
};

/** 마감(endDate·endTime, KST) 까지 남은 시간. now 는 epoch(ms). */
export function remainingTo(
  endDate: string,
  now: number,
  endTime?: string | null,
): Remaining {
  const target = deadlineEpoch(endDate, endTime);
  const diff = Math.max(0, target - now);
  const totalSeconds = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    expired: diff <= 0,
  };
}

const pad = (value: number) => String(value).padStart(2, "0");

const ddayTone: Record<ReturnType<typeof dayLabel>["tone"], string> = {
  urgent: "bg-rose-500/10 text-rose-600 ring-rose-500/20 dark:text-rose-300",
  soon: "bg-amber-400/10 text-amber-700 ring-amber-400/25 dark:text-amber-300",
  normal:
    "bg-zinc-100 text-zinc-600 ring-zinc-200/80 dark:bg-zinc-800/80 dark:text-zinc-300 dark:ring-zinc-700/60",
  closed:
    "bg-zinc-100 text-zinc-500 ring-zinc-200/80 dark:bg-zinc-800/80 dark:text-zinc-400 dark:ring-zinc-700/60",
};

export default function HeroCountdown({
  target,
  today,
  serverNow,
}: {
  target: CountdownTarget | null;
  /** 서버에서 계산한 한국 기준 오늘 날짜 (하이드레이션 불일치 방지) */
  today: string;
  /** 서버 렌더 시각의 epoch(ms). 첫 화면부터 실제 남은 시간을 보여 준다. */
  serverNow: number;
}) {
  const [now, setNow] = React.useState(serverNow);

  React.useEffect(() => {
    if (!target) return;
    const tick = () => setNow(Date.now());
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [target]);

  if (!target) {
    return (
      <div className="glass rounded-3xl p-6 text-sm text-zinc-600 shadow-[var(--shadow-card)] dark:text-zinc-300">
        <p className="font-semibold">지금은 진행중인 이벤트가 없습니다.</p>
        <p className="mt-1 text-[13px] text-zinc-500 dark:text-zinc-400">
          데이터가 갱신되면 가장 급한 마감을 이곳에 표시합니다.
        </p>
      </div>
    );
  }

  // SSR 시점에도 serverNow 로 계산한 실제 시간이 들어가므로 `--` 가 깜빡이지 않는다.
  const time = remainingTo(target.endDate, now, target.endTime);
  const dday = dayLabel(daysUntil(target.endDate, today));
  const days = time.days;
  const blocks = [
    { label: "일", value: String(days) },
    { label: "시간", value: pad(time.hours) },
    { label: "분", value: pad(time.minutes) },
    { label: "초", value: pad(time.seconds) },
  ];

  return (
    <div className="glass relative overflow-hidden rounded-3xl p-5 shadow-[var(--shadow-card)] sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 px-2.5 py-1 text-[11px] font-bold text-rose-600 ring-1 ring-inset ring-rose-500/20 dark:text-rose-300">
          <Flame className="h-3.5 w-3.5" aria-hidden />
          가장 급한 마감
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
          <TimerReset className="h-3.5 w-3.5" aria-hidden />
          실시간
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2">
        <p className="text-[11.5px] font-semibold text-zinc-500 dark:text-zinc-400">
          {target.host}
        </p>
        <span
          className={cn(
            "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-extrabold tabular-nums ring-1 ring-inset",
            ddayTone[dday.tone],
          )}
        >
          {dday.text}
        </span>
      </div>
      <h2 className="mt-1 text-[15.5px] font-bold leading-snug text-zinc-900 dark:text-white">
        {target.title}
      </h2>

      <div
        className="mt-4 grid grid-cols-4 gap-2"
        role="timer"
        aria-live="off"
        aria-label="마감까지 남은 시간"
      >
        {blocks.map((block, index) => (
          <div
            key={block.label}
            className={cn(
              "rounded-2xl border px-1 py-2.5 text-center backdrop-blur",
              index === 0 && days <= 3
                ? "border-rose-500/25 bg-rose-500/10"
                : "border-zinc-200/70 bg-white/60 dark:border-white/10 dark:bg-white/5",
            )}
          >
            <p
              className={cn(
                "text-[22px] font-extrabold leading-none tabular-nums tracking-tight",
                index === 0 && days <= 3
                  ? "text-rose-600 dark:text-rose-300"
                  : "text-zinc-900 dark:text-white",
              )}
            >
              {block.value}
            </p>
            <p className="mt-1 text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
              {block.label}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-zinc-200/70 pt-3 text-[11.5px] dark:border-white/10">
        <span className="text-zinc-500 dark:text-zinc-400">
          마감일 {formatDeadline(target.endDate, target.endTime)}
        </span>
        <Link
          href="/quiz"
          className="inline-flex items-center gap-0.5 font-bold text-brand-700 transition hover:gap-1.5 dark:text-brand-300"
        >
          참여하러 가기
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>
    </div>
  );
}
