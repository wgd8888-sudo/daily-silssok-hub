import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarClock,
  ChevronRight,
  Hash,
} from "lucide-react";
import { siteUrl } from "@/app/layout";
import { AdSlot } from "@/components/ads/AdSlot";
import AnswersBoard from "@/components/quiz/AnswersBoard";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { eventCode, quizData } from "@/lib/data";
import { formatDotDate, todayInKorea } from "@/lib/date";
import { answerStats, answeredQuizList } from "@/lib/quiz-answers";
import { itemListJsonLd } from "@/lib/seo";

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

      <AnswersBoard items={list} today={today} />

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
