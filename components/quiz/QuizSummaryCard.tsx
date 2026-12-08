import {
  CalendarClock,
  Gift,
  Megaphone,
  Timer,
  Trophy,
  Users,
} from "lucide-react";
import type { QuizItem } from "@/lib/data";
import { eventCode } from "@/lib/data";
import { formatDotDate, formatKoreanDate, dayLabel } from "@/lib/date";
import { formatDeadline } from "@/lib/deadline";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

/**
 * 상세 페이지 맨 위의 자체 제작 요약 카드.
 *
 * 기관 포스터 이미지를 가져다 쓰지 않고, 실속허브가 직접 그린 정보 카드로
 * 고유 번호·기관·제목·마감(D-Day)·경품을 한눈에 보여 준다(저작권 안전).
 */
const tone: Record<string, string> = {
  urgent: "bg-rose-500 text-white",
  soon: "bg-amber-400 text-amber-950",
  normal: "bg-white/15 text-white ring-1 ring-inset ring-white/25",
  closed: "bg-white/10 text-white/60 ring-1 ring-inset ring-white/15",
};

export default function QuizSummaryCard({
  item,
  days,
}: {
  item: QuizItem;
  days: number;
}) {
  const dday = dayLabel(days);
  const closed = days < 0;

  return (
    <section
      aria-label="이벤트 요약 카드"
      className={cn(
        "relative overflow-hidden rounded-[1.75rem] border border-brand-900/20 bg-[radial-gradient(120%_140%_at_0%_0%,#064e3b_0%,#052e2b_45%,#0b1220_100%)] p-5 text-white shadow-[var(--shadow-lift)] sm:p-7",
        closed && "opacity-90",
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-brand-400/25 blur-2xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 -left-10 h-56 w-56 rounded-full bg-teal-400/15 blur-2xl"
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-xl bg-white/10 px-2.5 py-1 text-[12px] font-extrabold tabular-nums tracking-[0.08em] text-brand-200 ring-1 ring-inset ring-white/15">
            {eventCode(item.eventNo)}
          </span>
          <Badge tone="outline" className="border-0 bg-white/10 text-white/80 ring-white/15">
            {item.hostType}
          </Badge>
          <Badge tone="outline" className="border-0 bg-white/10 text-white/80 ring-white/15">
            {item.category}
          </Badge>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-xl px-3 py-1.5 text-sm font-extrabold tabular-nums",
            tone[dday.tone],
          )}
        >
          {dday.text}
        </span>
      </div>

      <p className="relative mt-4 flex items-center gap-1.5 text-[12px] font-semibold text-brand-200">
        <Megaphone className="h-3.5 w-3.5" aria-hidden />
        {item.host}
      </p>
      <h1 className="relative mt-1.5 text-[21px] font-extrabold leading-snug tracking-tight text-white sm:text-[27px]">
        {item.title}
      </h1>

      <dl className="relative mt-5 grid gap-2 sm:grid-cols-2">
        <div className="rounded-2xl bg-white/[0.06] p-3 ring-1 ring-inset ring-white/10">
          <dt className="flex items-center gap-1 text-[11px] font-semibold text-white/55">
            <Gift className="h-3 w-3" aria-hidden /> 경품
          </dt>
          <dd className="mt-0.5 flex flex-wrap items-baseline gap-1.5 text-[13.5px] font-bold text-white">
            {item.prize}
            {item.winners ? (
              <span className="inline-flex items-center gap-0.5 text-[11.5px] font-semibold text-brand-200">
                <Users className="h-3 w-3" aria-hidden />
                {item.winners.toLocaleString("ko-KR")}명 추첨
              </span>
            ) : null}
          </dd>
        </div>
        <div className="rounded-2xl bg-white/[0.06] p-3 ring-1 ring-inset ring-white/10">
          <dt className="flex items-center gap-1 text-[11px] font-semibold text-white/55">
            <CalendarClock className="h-3 w-3" aria-hidden /> 응모 기간
          </dt>
          <dd className="mt-0.5 text-[13px] font-bold text-white">
            {formatDotDate(item.startDate)} ~ {formatDeadline(item.endDate, item.endTime)}
          </dd>
        </div>
        <div className="rounded-2xl bg-white/[0.06] p-3 ring-1 ring-inset ring-white/10">
          <dt className="flex items-center gap-1 text-[11px] font-semibold text-white/55">
            <Trophy className="h-3 w-3" aria-hidden /> 당첨 발표
          </dt>
          <dd className="mt-0.5 text-[13px] font-bold text-white">
            {item.announceDate ? formatKoreanDate(item.announceDate) : "공지 확인"}
          </dd>
        </div>
        <div className="rounded-2xl bg-white/[0.06] p-3 ring-1 ring-inset ring-white/10">
          <dt className="flex items-center gap-1 text-[11px] font-semibold text-white/55">
            <Timer className="h-3 w-3" aria-hidden /> 참여 방식
          </dt>
          <dd className="mt-0.5 text-[13px] font-bold text-white">
            {item.entryType}
            {item.estimatedMinutes ? (
              <span className="ml-1.5 text-[11.5px] font-semibold text-white/60">
                약 {item.estimatedMinutes}분
              </span>
            ) : null}
          </dd>
        </div>
      </dl>

      <p className="relative mt-4 text-[10.5px] leading-relaxed text-white/45">
        실속허브 자체 제작 요약 카드 · 기관 포스터 이미지는 사용하지 않습니다
      </p>
    </section>
  );
}
