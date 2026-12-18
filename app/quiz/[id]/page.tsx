import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  CalendarClock,
  ChevronRight,
  ExternalLink,
  Gift,
  Info,
  ListChecks,
  Users,
} from "lucide-react";
import { siteUrl } from "@/app/layout";
import { AdSlot } from "@/components/ads/AdSlot";
import DeadlineIcsButton from "@/components/quiz/DeadlineIcsButton";
import QuizShareButton from "@/components/quiz/QuizShareButton";
import QuizSummaryCard from "@/components/quiz/QuizSummaryCard";
import SeoCopyButton from "@/components/quiz/SeoCopyButton";
import { RichParagraph, RichText } from "@/components/quiz/RichText";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { quizBySlug, quizData, eventCode, type QuizItem } from "@/lib/data";
import { daysUntil, formatDotDate, formatKoreanDate, todayInKorea } from "@/lib/date";
import { quizShareData } from "@/lib/quiz-share";
import {
  buildQuizDetail,
  quizAnswerFaqJsonLd,
  quizBreadcrumbJsonLd,
  quizEventJsonLd,
  relatedQuizzes,
  type DetailSection,
} from "@/lib/quiz-detail";

/**
 * 이벤트 고유 번호별 상세 페이지.
 *
 * `generateStaticParams` 로 12건을 빌드 때 모두 정적 생성하고, 30분마다
 * D-Day·상태만 다시 계산한다(CDN 캐시 유지). 본문·구조화 데이터는
 * `lib/quiz-detail.ts` 가 `data/quizzes.json` 으로 만든다.
 */
export const revalidate = 1800;
export const dynamicParams = false;

const SECTION_LABELS = ["①", "②", "③", "④", "⑤", "⑥"];

export function generateStaticParams() {
  return quizData.items.map((item) => ({ id: item.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const item = quizBySlug(id);
  if (!item) return { title: "이벤트를 찾을 수 없습니다" };

  const detail = buildQuizDetail(item, todayInKorea());
  const ogImage = {
    url: `/quiz/og/${item.eventNo}`,
    width: 1200,
    height: 630,
    alt: `${eventCode(item.eventNo)} ${item.title} — 실속허브 요약 카드`,
  };

  return {
    title: detail.seoTitle,
    description: detail.seoDescription,
    keywords: [
      item.title,
      item.host,
      item.category,
      item.prize,
      `${item.host} 이벤트`,
      "공공기관 퀴즈",
      ...(item.tags ?? []),
    ],
    alternates: { canonical: `/quiz/${item.id}` },
    openGraph: {
      type: "article",
      url: `/quiz/${item.id}`,
      title: detail.seoTitle,
      description: detail.seoDescription,
      images: [ogImage],
    },
  };
}

function SubHeading({ children }: { children: ReactNode }) {
  return (
    <h3 className="text-[12px] font-bold uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
      {children}
    </h3>
  );
}

function SectionBlocks({ section }: { section: DetailSection }) {
  return (
    <>
      {section.blocks.map((block, index) => {
        if (block.type === "p") {
          return <RichParagraph key={index} text={block.text} />;
        }
        if (block.type === "ul") {
          return (
            <div key={index} className="space-y-2">
              {block.title ? <SubHeading>{block.title}</SubHeading> : null}
              <ul className="space-y-2">
                {block.items.map((item) => (
                  <li
                    key={item}
                    className="flex gap-2 text-[13.5px] leading-[1.8] text-zinc-600 dark:text-zinc-300"
                  >
                    <span
                      aria-hidden
                      className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500/70"
                    />
                    <RichText text={item} />
                  </li>
                ))}
              </ul>
            </div>
          );
        }
        if (block.type === "ol") {
          return (
            <div key={index} className="space-y-2.5">
              {block.title ? <SubHeading>{block.title}</SubHeading> : null}
              <ol className="space-y-2.5">
                {block.items.map((step, stepIndex) => (
                  <li
                    key={step}
                    className="flex gap-2.5 text-[13.5px] leading-[1.8] text-zinc-600 dark:text-zinc-300"
                  >
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-100 text-[11px] font-bold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                      {stepIndex + 1}
                    </span>
                    <RichText text={step} />
                  </li>
                ))}
              </ol>
            </div>
          );
        }
        if (block.type === "answers") {
          return (
            <div
              key={index}
              className="rounded-2xl border border-amber-300/80 bg-amber-50/70 p-4 dark:border-amber-400/30 dark:bg-amber-400/10"
            >
              <p className="flex items-center gap-1.5 text-[11.5px] font-extrabold uppercase tracking-wide text-amber-700 dark:text-amber-300">
                <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
                {block.title ?? "확인된 정답"}
              </p>
              <dl className="mt-2.5 space-y-2.5">
                {block.items.map((entry) => (
                  <div key={`${entry.question}-${entry.answer}`}>
                    <dt className="text-[12.5px] leading-snug text-zinc-600 dark:text-zinc-300">
                      {entry.question}
                    </dt>
                    <dd className="mt-1">
                      <RichText
                        text={`==${entry.answer}==`}
                        className="break-words text-[15px] font-extrabold leading-relaxed text-zinc-900 dark:text-white"
                      />
                    </dd>
                  </div>
                ))}
              </dl>
              {block.note ? (
                <p className="mt-2.5 flex items-start gap-1.5 text-[11.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                  {block.note}
                </p>
              ) : null}
              <Link
                href="/quiz/answers"
                className="mt-2.5 inline-flex items-center gap-1 text-[11.5px] font-semibold text-amber-700 underline decoration-amber-300 underline-offset-2 hover:text-amber-900 dark:text-amber-300 dark:hover:text-amber-200"
              >
                다른 이벤트 정답도 모아 보기
                <ChevronRight className="h-3 w-3" aria-hidden />
              </Link>
            </div>
          );
        }
        return (
          <div key={index} className="space-y-2">
            {block.title ? <SubHeading>{block.title}</SubHeading> : null}
            <dl className="grid gap-2 rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/50 sm:grid-cols-2">
              {block.items.map((entry) => (
                <div key={entry.term} className="flex items-baseline gap-2">
                  <dt className="shrink-0 text-[11.5px] font-semibold text-zinc-400">
                    {entry.term}
                  </dt>
                  <dd className="text-[12.5px] font-semibold text-zinc-700 dark:text-zinc-200">
                    {entry.desc}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        );
      })}
    </>
  );
}

function RelatedCard({ item, days }: { item: QuizItem; days: number }) {
  const dday = days === 0 ? "D-DAY" : `D-${days}`;
  return (
    <Link
      href={`/quiz/${item.id}`}
      className="group flex items-start gap-2.5 rounded-2xl border border-zinc-200/80 bg-white p-3 transition hover:border-brand-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-brand-500/40"
    >
      <span className="mt-0.5 shrink-0 rounded-md bg-brand-50 px-1.5 py-0.5 text-[10.5px] font-extrabold tabular-nums text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
        {eventCode(item.eventNo)}
      </span>
      <span className="min-w-0">
        <span className="block text-[12.5px] font-bold leading-snug text-zinc-800 group-hover:text-brand-700 dark:text-zinc-100 dark:group-hover:text-brand-300">
          {item.title}
        </span>
        <span className="mt-0.5 block text-[11px] text-zinc-400">
          {item.host} · {formatDotDate(item.endDate)}{item.endTime ? ` ${item.endTime}` : ""} 마감
          <span
            className={
              days <= 3
                ? "ml-1 font-bold text-rose-500 dark:text-rose-400"
                : "ml-1 font-bold text-zinc-500 dark:text-zinc-400"
            }
          >
            {dday}
          </span>
        </span>
      </span>
    </Link>
  );
}

export default async function QuizDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = quizBySlug(id);
  if (!item) notFound();

  const today = todayInKorea();
  const detail = buildQuizDetail(item, today);
  const days = daysUntil(item.endDate, today);
  const closed = days < 0;
  const related = relatedQuizzes(item, today);
  const eventJsonLd = quizEventJsonLd(detail, siteUrl);
  const breadcrumbJsonLd = quizBreadcrumbJsonLd(item, siteUrl);
  const answerFaqJsonLd = quizAnswerFaqJsonLd(item);
  const share = quizShareData(item, today, siteUrl);

  return (
    <div className="space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eventJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {answerFaqJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(answerFaqJsonLd) }}
        />
      ) : null}

      <nav aria-label="위치" className="flex flex-wrap items-center gap-1 text-[11.5px] text-zinc-400">
        <Link href="/" className="transition hover:text-zinc-600 dark:hover:text-zinc-200">
          홈
        </Link>
        <ChevronRight className="h-3 w-3" aria-hidden />
        <Link href="/quiz" className="transition hover:text-zinc-600 dark:hover:text-zinc-200">
          퀴즈·설문
        </Link>
        <ChevronRight className="h-3 w-3" aria-hidden />
        <span className="font-semibold text-zinc-500 dark:text-zinc-300">
          {detail.code} {item.title}
        </span>
      </nav>

      <QuizSummaryCard item={item} days={days} />

      <div className="flex flex-wrap items-center gap-2">
        <a
          href={item.link}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={closed}
          tabIndex={closed ? -1 : undefined}
          className={
            closed
              ? "inline-flex cursor-not-allowed items-center gap-1.5 rounded-xl bg-zinc-100 px-4 py-2.5 text-[13px] font-semibold text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500"
              : buttonClass({ variant: "primary", size: "md" })
          }
        >
          {closed ? "마감된 이벤트" : `${item.linkLabel} (공식 페이지)`}
          {closed ? null : <ArrowUpRight className="h-4 w-4" aria-hidden />}
        </a>
        {closed ? null : (
          <DeadlineIcsButton
            code={detail.code}
            title={item.title}
            host={item.host}
            endDate={item.endDate}
            endTime={item.endTime}
            url={item.link}
            prize={item.prize}
          />
        )}
        <QuizShareButton data={share} />
        <SeoCopyButton text={detail.copyText} />
        <Link href="/quiz" className={buttonClass({ variant: "ghost", size: "sm" })}>
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          목록으로
        </Link>
      </div>

      <AdSlot />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <article className="space-y-6">
          {detail.sections.map((section, index) => (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`${section.id}-title`}
              className="scroll-mt-24 rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-[var(--shadow-card)] dark:border-zinc-800/80 dark:bg-zinc-900/50 sm:p-6"
            >
              <h2
                id={`${section.id}-title`}
                className="flex items-start gap-2 text-[17px] font-extrabold leading-snug tracking-tight text-zinc-900 dark:text-white sm:text-[19px]"
              >
                <span
                  aria-hidden
                  className="mt-0.5 text-brand-500 dark:text-brand-400"
                >
                  {SECTION_LABELS[index] ?? ""}
                </span>
                {section.heading}
              </h2>
              <div className="mt-3.5 space-y-3.5">
                <SectionBlocks section={section} />
              </div>
            </section>
          ))}

          <section className="rounded-3xl border border-brand-200/70 bg-brand-50/50 p-5 dark:border-brand-500/20 dark:bg-brand-500/5 sm:p-6">
            <h2 className="flex items-center gap-2 text-[15px] font-extrabold text-zinc-900 dark:text-white">
              <ListChecks className="h-4 w-4 text-brand-600 dark:text-brand-400" aria-hidden />
              응모 전 마지막 점검
            </h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {[
                `마감일 ${formatKoreanDate(item.endDate)} (${detail.ddayText}) 확인`,
                `경품 ${item.prize}${item.winners ? ` · ${item.winners.toLocaleString("ko-KR")}명` : ""}`,
                `당첨 발표 ${item.announceDate ? formatKoreanDate(item.announceDate) : "공지 확인"}`,
                `참여 조건 ${item.eligibility}`,
              ].map((line) => (
                <li
                  key={line}
                  className="rounded-xl bg-white/80 px-3 py-2 text-[12px] font-semibold text-zinc-700 ring-1 ring-inset ring-brand-200/50 dark:bg-white/5 dark:text-zinc-200 dark:ring-brand-500/20"
                >
                  {line}
                </li>
              ))}
            </ul>
            <p className="mt-3 flex items-start gap-1.5 text-[11.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
              정보 기준 {detail.updatedAtLabel} · 기간과 경품은 주최 기관 사정으로 바뀔 수 있으니
              응모 직전에 공식 공지를 확인하세요.
            </p>
          </section>
        </article>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <section className="rounded-3xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800/80 dark:bg-zinc-900/60">
            <h2 className="text-[12px] font-bold uppercase tracking-wide text-zinc-400">
              한눈에 보기
            </h2>
            <dl className="mt-3 space-y-2.5 text-[12.5px]">
              <div className="flex items-start justify-between gap-2">
                <dt className="flex items-center gap-1 text-zinc-400">
                  <Gift className="h-3 w-3" aria-hidden /> 경품
                </dt>
                <dd className="max-w-[62%] text-right font-semibold text-zinc-700 dark:text-zinc-200">
                  {item.prize}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-2">
                <dt className="flex items-center gap-1 text-zinc-400">
                  <Users className="h-3 w-3" aria-hidden /> 당첨 인원
                </dt>
                <dd className="font-semibold tabular-nums text-zinc-700 dark:text-zinc-200">
                  {item.winners ? `${item.winners.toLocaleString("ko-KR")}명` : "공지 확인"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-2">
                <dt className="flex items-center gap-1 text-zinc-400">
                  <CalendarClock className="h-3 w-3" aria-hidden /> 마감
                </dt>
                <dd className="font-semibold tabular-nums text-zinc-700 dark:text-zinc-200">
                  {formatDotDate(item.endDate)}
                  {item.endTime ? ` ${item.endTime}` : ""} · {detail.ddayText}
                </dd>
              </div>
            </dl>
            <Badge tone={closed ? "neutral" : "brand"} className="mt-3">
              {closed ? "마감된 이벤트" : "응모 가능"}
            </Badge>
            <a
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex items-center gap-1 text-[11.5px] font-semibold text-brand-700 underline decoration-brand-300 underline-offset-2 dark:text-brand-300"
            >
              <ExternalLink className="h-3 w-3" aria-hidden />
              공식 페이지 바로 가기
            </a>
            {item.sourceLink && item.sourceLink !== item.link ? (
              <a
                href={item.sourceLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1.5 flex items-center gap-1 text-[11.5px] font-semibold text-zinc-500 underline decoration-zinc-300 underline-offset-2 dark:text-zinc-400"
              >
                <ExternalLink className="h-3 w-3" aria-hidden />
                공지 원문 보기
              </a>
            ) : null}
          </section>

          <section className="rounded-3xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800/80 dark:bg-zinc-900/60">
            <h2 className="text-[12px] font-bold uppercase tracking-wide text-zinc-400">
              함께 챙길 이벤트
            </h2>
            <p className="mt-1 text-[11px] text-zinc-400 dark:text-zinc-500">
              마감이 남은 이벤트만 마감 가까운 순으로 보여 줍니다
            </p>
            <div className="mt-3 space-y-2">
              {related.map((entry) => (
                <RelatedCard
                  key={entry.id}
                  item={entry}
                  days={daysUntil(entry.endDate, today)}
                />
              ))}
            </div>
            <Link
              href="/quiz"
              className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-semibold text-brand-700 hover:underline dark:text-brand-300"
            >
              전체 목록 보기
              <ChevronRight className="h-3 w-3" aria-hidden />
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
