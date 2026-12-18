import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  CalendarClock,
  ChevronRight,
  Gift,
  Hash,
  Megaphone,
} from "lucide-react";
import { siteUrl } from "@/app/layout";
import { AdSlot } from "@/components/ads/AdSlot";
import { RichText } from "@/components/quiz/RichText";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { eventCode, quizData, type QuizItem } from "@/lib/data";
import { dayLabel, daysUntil, formatDotDate, todayInKorea } from "@/lib/date";
import { formatDeadline } from "@/lib/deadline";
import {
  answerCountLabel,
  answerStats,
  answeredQuizList,
} from "@/lib/quiz-answers";
import { itemListJsonLd } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const revalidate = 1800;

export const metadata: Metadata = {
  title: "공공기관 퀴즈 정답 모음 (2026년 12월)",
  description:
    "공식 공지와 응모 페이지에서 직접 확인한 공공기관 퀴즈 정답을 한 페이지에 모았습니다. 이벤트별 정답과 마감일·경품을 보고 상세 안내에서 응모 순서까지 확인하세요.",
  alternates: { canonical: "/quiz/answers" },
  openGraph: {
    url: "/quiz/answers",
    title: "공공기관 퀴즈 정답 모음 (2026년 12월)",
    description:
      "공식 공지에서 직접 확인한 공공기관 퀴즈 정답을 한눈에 보고, 응모 방법은 상세 안내에서 확인하세요.",
  },
};

function formatUpdatedAt(iso: string): string {
  const [date, time] = iso.split("T");
  return `${date.replaceAll("-", ".")} ${time?.slice(0, 5) ?? ""}`.trim();
}

const ddayClass = {
  urgent: "bg-rose-500 text-white",
  soon: "bg-amber-400 text-amber-950",
  normal:
    "bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-200/80 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/25",
  closed:
    "bg-zinc-100 text-zinc-400 ring-1 ring-inset ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-500 dark:ring-zinc-700",
} as const;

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
      </div>
    </article>
  );
}

export default function QuizAnswersPage() {
  const today = todayInKorea();
  const list = answeredQuizList(quizData.items, today);
  const stats = answerStats(quizData.items, today);

  const listJsonLd = itemListJsonLd(
    list.map((item) => ({
      name: `${eventCode(item.eventNo)} ${item.title}`,
      url: `${siteUrl}/quiz/${item.id}`,
    })),
    { name: "공공기관 퀴즈 정답 모음" },
  );
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "실속허브", item: siteUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "공공기관 퀴즈·설문",
        item: `${siteUrl}/quiz`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: "퀴즈 정답 모음",
        item: `${siteUrl}/quiz/answers`,
      },
    ],
  };

  const statCards = [
    { label: "정답 확인 이벤트", value: `${stats.events}건`, Icon: BadgeCheck, tone: "text-amber-500" },
    { label: "확인된 정답 문항", value: `${stats.questions}문항`, Icon: Hash, tone: "text-brand-600 dark:text-brand-400" },
    { label: "지금 응모 가능", value: `${stats.open}건`, Icon: CalendarClock, tone: "text-rose-500" },
  ];

  return (
    <div className="space-y-7">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(listJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <nav
        aria-label="위치"
        className="flex flex-wrap items-center gap-1 text-[11.5px] text-zinc-400"
      >
        <Link href="/" className="transition hover:text-zinc-600 dark:hover:text-zinc-200">
          홈
        </Link>
        <ChevronRight className="h-3 w-3" aria-hidden />
        <Link href="/quiz" className="transition hover:text-zinc-600 dark:hover:text-zinc-200">
          퀴즈·설문
        </Link>
        <ChevronRight className="h-3 w-3" aria-hidden />
        <span className="font-semibold text-zinc-500 dark:text-zinc-300">
          정답 모음
        </span>
      </nav>

      <header className="relative overflow-hidden rounded-[2rem] border border-zinc-200/70 bg-white p-6 dark:border-zinc-800/70 dark:bg-zinc-900/40 sm:p-8">
        <div aria-hidden className="mesh absolute inset-0 opacity-70" />
        <div className="relative">
          <Badge tone="amber" className="bg-white/70 backdrop-blur dark:bg-white/10">
            <BadgeCheck className="h-3 w-3" aria-hidden />
            공식 자료로 확인한 정답만
          </Badge>
          <h1 className="mt-4 text-[26px] font-extrabold leading-tight tracking-tight text-zinc-900 sm:text-[34px] dark:text-white">
            공공기관 퀴즈 <span className="text-gradient">정답 모음</span>
          </h1>
          <p className="mt-3 max-w-3xl text-[14px] leading-relaxed text-zinc-600 sm:text-[15px] dark:text-zinc-300">
            주최 기관 공식 공지와 응모 페이지에서 직접 확인한 정답만 모았습니다.
            이벤트별 정답과 마감일·경품을 먼저 보고, 응모 순서와 공식 링크는
            상세 안내에서 확인하세요. 정답을 확인하지 못한 이벤트는 이 목록에
            넣지 않았습니다.
          </p>
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-white/70 px-2.5 py-1 text-[11px] font-medium text-zinc-500 backdrop-blur dark:border-zinc-700/70 dark:bg-white/5 dark:text-zinc-400">
            데이터 기준 {formatUpdatedAt(quizData.updatedAt)}
            <span className="text-zinc-300 dark:text-zinc-600">·</span>
            문제와 보기는 주최 기관 사정으로 바뀔 수 있습니다
          </p>

          <dl className="mt-6 grid max-w-lg grid-cols-3 gap-2.5">
            {statCards.map(({ label, value, Icon, tone }) => (
              <div
                key={label}
                className="rounded-2xl border border-zinc-200/70 bg-white/70 px-3 py-2.5 backdrop-blur dark:border-white/10 dark:bg-white/5"
              >
                <dt className="flex items-center gap-1 text-[10.5px] font-semibold text-zinc-500 dark:text-zinc-400">
                  <Icon className={`h-3 w-3 ${tone}`} aria-hidden />
                  {label}
                </dt>
                <dd className="mt-0.5 text-[18px] font-extrabold tabular-nums text-zinc-900 dark:text-white">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <AdSlot />

      <section aria-label="정답 모음 목록" className="space-y-4">
        {list.map((item) => (
          <AnswerCard key={item.id} item={item} today={today} />
        ))}
      </section>

      <div className="flex flex-wrap items-center gap-2">
        <Link href="/quiz" className={buttonClass({ variant: "primary", size: "md" })}>
          <ArrowLeft className="h-4 w-4" aria-hidden />
          전체 이벤트 목록 보기
        </Link>
        <Link href="/quiz" className={buttonClass({ variant: "ghost", size: "md" })}>
          마감 임박 이벤트 확인하기
          <ChevronRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>

      <p className="text-[11.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
        정답은 기관 공식 공지·응모 페이지 기준으로 확인한 값입니다(기준일{" "}
        {formatDotDate(quizData.updatedAt.slice(0, 10))}). 문제가 바뀌었다면 응모
        페이지의 안내가 우선입니다. 확인되지 않은 정답은 적지 않았습니다.
      </p>
    </div>
  );
}
