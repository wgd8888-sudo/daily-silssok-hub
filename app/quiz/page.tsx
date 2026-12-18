import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  CalendarClock,
  Gift,
  HelpCircle,
  Hash,
  ShieldCheck,
  Timer,
  Trophy,
} from "lucide-react";
import QuizBoard from "@/components/QuizBoard";
import { AdSlot } from "@/components/ads/AdSlot";
import { Accordion } from "@/components/ui/Accordion";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { siteUrl } from "@/app/layout";
import { quizData, openQuizzes, eventCode } from "@/lib/data";
import { daysUntil, todayInKorea } from "@/lib/date";
import { quizFaqs } from "@/lib/quiz-faq";
import { quizNumberIndex, type QuizIndexTone } from "@/lib/quiz-index";
import { faqPageJsonLd, itemListJsonLd } from "@/lib/seo";

export const revalidate = 1800;

export const metadata: Metadata = {
  title: "공공기관 퀴즈·설문 경품 모음 (마감일 D-Day)",
  description:
    "경기도·제주관광공사·한국전력·행정안전부 등 공공기관이 진행하는 퀴즈와 설문 이벤트를 고유 번호와 마감일 D-Day, 경품, 참여 방법으로 정리했습니다. 이벤트마다 상세 안내 페이지와 공식 공지 링크를 함께 제공합니다.",
  alternates: { canonical: "/quiz" },
  openGraph: {
    url: "/quiz",
    title: "공공기관 퀴즈·설문 경품 모음 (마감일 D-Day)",
    description:
      "마감 임박 공공기관 퀴즈·설문 이벤트를 경품과 참여 조건으로 비교하세요.",
  },
};

function formatUpdatedAt(iso: string): string {
  const [date, time] = iso.split("T");
  return `${date.replaceAll("-", ".")} ${time?.slice(0, 5) ?? ""}`.trim();
}

/**
 * 번호 인덱스 칩 색 — 색만으로 구분하지 않도록 아래 범례를 함께 보여 준다.
 * (D-DAY·3일 이내·7일 이내·여유·마감)
 */
const indexChipClass: Record<QuizIndexTone, string> = {
  dday:
    "border-rose-500 bg-rose-500 text-white hover:border-rose-600 hover:bg-rose-600 hover:text-white dark:hover:text-white",
  soon:
    "border-rose-200 bg-rose-50 text-rose-600 hover:border-rose-300 hover:text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-300",
  week:
    "border-amber-200 bg-amber-50 text-amber-700 hover:border-amber-300 hover:text-amber-800 dark:border-amber-900/70 dark:bg-amber-950/40 dark:text-amber-300",
  open:
    "border-zinc-200 bg-white text-zinc-600 hover:border-brand-300 hover:text-brand-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:text-brand-300",
  closed:
    "border-zinc-200 bg-zinc-100 text-zinc-400 line-through decoration-zinc-300 hover:border-zinc-300 hover:text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-500",
};

const tips = [
  {
    Icon: ShieldCheck,
    title: "연락처를 정확히 입력하세요",
    body: "개인정보 수집·이용에 동의해야 추첨 대상에 포함되는 경우가 많습니다. 연락처가 틀리면 경품이 발송되지 않을 수 있습니다.",
  },
  {
    Icon: Timer,
    title: "마감 시각은 공지 기준으로",
    body: "공지에 마감 시각이 없으면 23:59로 단정하지 않았습니다. 하루 여유 있게 참여하세요.",
  },
];

export default function QuizPage() {
  const today = todayInKorea();
  const open = openQuizzes(quizData.items, today);
  const closingThisWeek = open.filter(
    (item) => daysUntil(item.endDate, today) <= 7,
  ).length;
  // 화면 아래 자주 묻는 질문과 같은 문답으로 FAQ 리치 결과용 구조화 데이터를 만든다.
  const faqJsonLd = faqPageJsonLd(quizFaqs);
  // 진행중 이벤트를 마감이 가까운 순으로 나열한 ItemList — 검색엔진이 목록 구조를 읽는다.
  const listJsonLd = itemListJsonLd(
    open.map((item) => ({
      name: `${eventCode(item.eventNo)} ${item.title}`,
      url: `${siteUrl}/quiz/${item.id}`,
    })),
    { name: "공공기관 퀴즈·설문 경품 모음" },
  );

  // 번호로 바로 찾기 — 목록 정렬(마감 임박순)과 달리 번호순으로 늘어놓는다.
  const numberIndex = quizNumberIndex(quizData.items, today);

  const stats = [
    { label: "진행중 이벤트", value: `${open.length}건`, Icon: Gift, tone: "text-brand-600 dark:text-brand-400" },
    { label: "7일 내 마감", value: `${closingThisWeek}건`, Icon: CalendarClock, tone: "text-rose-500" },
    { label: "누적 정리", value: `${quizData.items.length}건`, Icon: Trophy, tone: "text-amber-500" },
  ];

  return (
    <div className="space-y-7">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(listJsonLd) }}
      />
      <header className="relative overflow-hidden rounded-[2rem] border border-zinc-200/70 bg-white p-6 dark:border-zinc-800/70 dark:bg-zinc-900/40 sm:p-8">
        <div aria-hidden className="mesh absolute inset-0 opacity-70" />
        <div className="relative">
          <Badge tone="brand" className="bg-white/70 backdrop-blur dark:bg-white/10">
            <Gift className="h-3 w-3" aria-hidden />
            공공기관 퀴즈 · 경품
          </Badge>
          <h1 className="mt-4 text-[26px] font-extrabold leading-tight tracking-tight text-zinc-900 sm:text-[34px] dark:text-white">
            마감 전에 챙길 <span className="text-gradient">공공기관 이벤트</span>
          </h1>
          <p className="mt-3 max-w-3xl text-[14px] leading-relaxed text-zinc-600 sm:text-[15px] dark:text-zinc-300">
            주최 기관이 공개한 공지를 기준으로 마감일, 경품, 참여 조건을
            정리했습니다. 현재 진행중인 이벤트는 {open.length}건이며, 마감일이
            지나면 자동으로 ‘마감’으로 바뀝니다.
            <span className="mt-1 block text-[12.5px] text-zinc-500 dark:text-zinc-400">
              아래 ‘번호로 바로 찾기’에서 고유 번호를 누르면 이벤트별 상세
              안내(참여 방법·정답 확인 포인트·공식 링크)로 바로 이동합니다.
              목록 위의 ‘오늘 마감’ 칩을 누르면 오늘이 마지막 날인 이벤트만,
              ‘마감 3일·7일 이내’ 칩을 누르면 마감이 임박한 이벤트만 볼 수
              있고, ‘정답 확인됨’ 칩은 공식 공지에서 정답을 확인해
              상세에 실어 둔 이벤트만 모아 봅니다. 확인한 정답만 따로
              모은 ‘정답 모음’ 페이지에서 답부터 빠르게 볼 수도 있습니다.
            </span>
          </p>
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-white/70 px-2.5 py-1 text-[11px] font-medium text-zinc-500 backdrop-blur dark:border-zinc-700/70 dark:bg-white/5 dark:text-zinc-400">
            데이터 기준 {formatUpdatedAt(quizData.updatedAt)}
            <span className="text-zinc-300 dark:text-zinc-600">·</span>
            경품·일정은 주최 기관 사정으로 바뀔 수 있습니다
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Link
              href="/quiz/answers"
              className={buttonClass({
                variant: "outline",
                size: "sm",
                className: "bg-white/70 backdrop-blur dark:bg-white/5",
              })}
            >
              <BadgeCheck className="h-3.5 w-3.5 text-amber-500" aria-hidden />
              공식 확인 정답만 한 페이지에서 보기
            </Link>
          </div>

          <dl className="mt-6 grid max-w-lg grid-cols-3 gap-2.5">
            {stats.map(({ label, value, Icon, tone }) => (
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

      <nav
        aria-label="이벤트 번호 바로 찾기"
        className="rounded-2xl border border-zinc-200/80 bg-white p-3.5 dark:border-zinc-800/80 dark:bg-zinc-900/50 sm:p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <p className="flex items-center gap-1.5 text-[12px] font-bold text-zinc-600 dark:text-zinc-300">
            <Hash className="h-3.5 w-3.5 text-zinc-400" aria-hidden />
            번호로 바로 찾기
            <span className="font-normal text-zinc-400 dark:text-zinc-500">
              고유 번호를 누르면 상세 안내
            </span>
          </p>
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
            <span className="mr-1 inline-block h-2 w-2 rounded-full bg-rose-500 align-middle" aria-hidden />
            3일 이내
            <span className="mx-1.5 text-zinc-300 dark:text-zinc-700">·</span>
            <span className="mr-1 inline-block h-2 w-2 rounded-full bg-amber-400 align-middle" aria-hidden />
            7일 이내
            <span className="mx-1.5 text-zinc-300 dark:text-zinc-700">·</span>
            줄 그은 번호는 마감
          </p>
        </div>
        <ul className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {numberIndex.open.map((entry) => (
            <li key={entry.id}>
              <Link
                href={entry.href}
                title={`${entry.code} ${entry.title} (${entry.label})`}
                className={`inline-flex h-7 items-center rounded-full border px-2 text-[11.5px] font-bold tabular-nums transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${indexChipClass[entry.tone]}`}
              >
                {entry.code}
                <span className="sr-only"> {entry.title} — {entry.label}</span>
              </Link>
            </li>
          ))}
          {numberIndex.closed.length > 0 ? (
            <li
              aria-hidden
              className="mx-0.5 flex items-center pb-0.5 text-[10.5px] font-semibold text-zinc-400 dark:text-zinc-600"
            >
              마감
            </li>
          ) : null}
          {numberIndex.closed.map((entry) => (
            <li key={entry.id}>
              <Link
                href={entry.href}
                title={`${entry.code} ${entry.title} (${entry.label})`}
                className={`inline-flex h-7 items-center rounded-full border px-2 text-[11.5px] font-bold tabular-nums transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${indexChipClass[entry.tone]}`}
              >
                {entry.code}
                <span className="sr-only"> {entry.title} — {entry.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <AdSlot />

      <QuizBoard items={quizData.items} today={today} />

      <section className="space-y-3">
        <h2 className="text-lg font-extrabold tracking-tight text-zinc-900 dark:text-white">
          참여 전 확인할 점
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {tips.map(({ Icon, title, body }) => (
            <div
              key={title}
              className="rounded-2xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800/80 dark:bg-zinc-900/50"
            >
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-300">
                <Icon className="h-4 w-4" aria-hidden />
              </span>
              <p className="mt-3 text-[13px] font-bold text-zinc-900 dark:text-white">
                {title}
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                {body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="faq-title" className="space-y-3">
        <h2
          id="faq-title"
          className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-zinc-900 dark:text-white"
        >
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-300">
            <HelpCircle className="h-4 w-4" aria-hidden />
          </span>
          공공기관 퀴즈·설문, 자주 묻는 질문
        </h2>
        <div className="space-y-2">
          {quizFaqs.map((faq, index) => (
            <Accordion
              key={faq.q}
              title={
                <span className="text-[13.5px]">
                  <span className="mr-1.5 text-brand-600 dark:text-brand-400">Q.</span>
                  {faq.q}
                </span>
              }
              defaultOpen={index === 0}
              className="bg-white dark:bg-zinc-900/60"
            >
              <p className="text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-300">
                {faq.a}
              </p>
            </Accordion>
          ))}
        </div>
      </section>
    </div>
  );
}
