import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Calculator,
  CalendarClock,
  Coins,
  Gift,
  Landmark,
  LineChart,
  LockKeyhole,
  PiggyBank,
  Receipt,
  ShieldCheck,
  Sparkles,
  Tag,
  Timer,
  Wallet,
} from "lucide-react";
import QuizCard from "@/components/QuizCard";
import { AdSlot } from "@/components/ads/AdSlot";
import HeroCountdown from "@/components/home/HeroCountdown";
import { BentoCard } from "@/components/home/BentoCard";
import { PickleInviteBanner } from "@/components/ai/PickleInviteSection";
import { KeyringInviteStrip } from "@/components/ai/KeyringInviteSection";
import { Reveal } from "@/components/ui/Reveal";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { quizData, openQuizzes } from "@/lib/data";
import { aiPlans, formatMonthlyPrice, planMonthlyKrw } from "@/lib/ai";
import {
  dayLabel,
  daysUntil,
  formatKoreanDate,
  todayInKorea,
} from "@/lib/date";
import { cn } from "@/lib/utils";

export const revalidate = 1800;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

const calculators = [
  {
    href: "/calc#hometown-donation",
    title: "고향사랑기부 세액공제",
    description: "10만원이면 부담 0원, 답례품 3만원까지",
    Icon: Gift,
    accent:
      "from-rose-500/15 to-orange-500/5 text-rose-700 dark:text-rose-300",
  },
  {
    href: "/calc#unit-price",
    title: "단위가격 비교",
    description: "100g·100ml·1개당 단가로 진짜 최저가 찾기",
    Icon: Receipt,
    accent: "from-sky-500/15 to-cyan-500/5 text-sky-700 dark:text-sky-300",
  },
  {
    href: "/calc#savings",
    title: "예적금 실수령액",
    description: "세금 뺀 실제 이자와 만기 수령액",
    Icon: PiggyBank,
    accent:
      "from-brand-500/15 to-teal-500/5 text-brand-700 dark:text-brand-300",
  },
  {
    href: "/calc#salary",
    title: "연봉 실수령액",
    description: "4대보험·소득세 뺀 월 실수령액",
    Icon: LineChart,
    accent:
      "from-violet-500/15 to-indigo-500/5 text-violet-700 dark:text-violet-300",
  },
  {
    href: "/calc#part-time",
    title: "알바 급여·주휴수당",
    description: "2026·2027 최저임금 기준 주급·월급",
    Icon: Timer,
    accent:
      "from-amber-500/15 to-orange-500/5 text-amber-700 dark:text-amber-300",
  },
];

const steps = [
  {
    title: "공식 공지 확인",
    description:
      "주최 기관이 공개한 공지의 마감일·경품·참여 조건을 그대로 정리합니다.",
    Icon: BadgeCheck,
  },
  {
    title: "데이터 파일 갱신",
    description:
      "이벤트 목록은 하나의 데이터 파일로 관리해, 내용이 바뀌면 페이지 전체가 함께 갱신됩니다.",
    Icon: Sparkles,
  },
  {
    title: "마감 자동 반영",
    description:
      "마감일이 지난 항목은 자동으로 ‘마감’으로 표시되어 헛걸음을 줄입니다.",
    Icon: CalendarClock,
  },
];

export default function HomePage() {
  const today = todayInKorea();
  // 서버 렌더 시각을 그대로 내려 마감 타이머가 첫 화면부터 실제 값을 보여 주게 한다.
  const serverNow = Date.now();
  const open = openQuizzes(quizData.items, today);
  const urgent = open.slice(0, 3);
  const closingThisWeek = open.filter(
    (item) => daysUntil(item.endDate, today) <= 7,
  ).length;
  const nearest = open[0] ?? null;
  const nearestDday = nearest
    ? dayLabel(daysUntil(nearest.endDate, today))
    : null;
  const dataUpdatedLabel = quizData.updatedAt.slice(5, 10).replace("-", ".");

  const aiAvailable = aiPlans.filter((plan) => plan.status === "available");
  const aiCheapest = aiAvailable.reduce((best, plan) =>
    planMonthlyKrw(plan) < planMonthlyKrw(best) ? plan : best,
  );
  const aiTop = aiAvailable.reduce((best, plan) =>
    planMonthlyKrw(plan) > planMonthlyKrw(best) ? plan : best,
  );

  return (
    <div className="space-y-14">
      {/* 히어로 */}
      <section className="relative overflow-hidden rounded-[2rem] border border-zinc-200/70 bg-white dark:border-zinc-800/70 dark:bg-zinc-900/40">
        <div aria-hidden className="mesh absolute inset-0" />
        <div aria-hidden className="grid-lines absolute inset-0" />
        <div
          aria-hidden
          className="animate-blob absolute -left-16 -top-20 h-64 w-64 rounded-full bg-brand-300/40 blur-3xl dark:bg-brand-500/20"
        />
        <div
          aria-hidden
          className="animate-blob absolute -bottom-24 right-0 h-64 w-64 rounded-full bg-teal-300/30 blur-3xl [animation-delay:-8s] dark:bg-teal-500/15"
        />

        <div className="relative grid gap-8 px-5 py-9 sm:px-8 sm:py-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-10 lg:px-10 lg:py-14">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="brand" className="bg-white/70 backdrop-blur dark:bg-white/10">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-70" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand-500" />
                </span>
                {formatKoreanDate(today)} 기준 · 매일 갱신
              </Badge>
              <Badge tone="outline" className="bg-white/60 backdrop-blur dark:bg-white/5">
                <LockKeyhole className="h-3 w-3" aria-hidden />
                입력값 서버 전송 없음
              </Badge>
            </div>

            <h1 className="mt-5 text-[30px] font-extrabold leading-[1.18] tracking-tight text-zinc-900 sm:text-[42px] dark:text-white">
              오늘 챙길 돈과 시간,
              <br />
              <span className="text-gradient">한 화면에</span> 모았습니다
            </h1>

            <p className="mt-4 max-w-xl text-[14.5px] leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-300">
              마감이 가까운 공공기관 퀴즈·설문 경품, 결제 전에 쓰는 생활 계산기,
              놓치기 쉬운 지원금 안내를 한곳에서 확인하세요.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <Link
                href="/quiz"
                className={buttonClass({ variant: "primary", size: "lg" })}
              >
                <Gift className="h-4 w-4" aria-hidden />
                진행중 이벤트 {open.length}건 보기
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link
                href="/calc"
                className={buttonClass({
                  variant: "outline",
                  size: "lg",
                  className:
                    "bg-white/70 backdrop-blur dark:bg-white/5",
                })}
              >
                <Calculator className="h-4 w-4" aria-hidden />
                계산기 바로 쓰기
              </Link>
            </div>

            <dl className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-[12.5px] text-zinc-500 dark:text-zinc-400">
              <div className="flex items-center gap-1.5">
                <Coins className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" aria-hidden />
                무료 · 회원가입 없음
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" aria-hidden />
                공식 공지 기준 정리
              </div>
              <div className="flex items-center gap-1.5">
                <Calculator className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" aria-hidden />
                계산기 5종 제공
              </div>
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" aria-hidden />
                AI 구독·API 요금 비교
              </div>
            </dl>
          </div>

          <HeroCountdown
            today={today}
            serverNow={serverNow}
            target={
              nearest
                ? {
                    title: nearest.title,
                    host: nearest.host,
                    endDate: nearest.endDate,
                    endTime: nearest.endTime,
                    link: nearest.link,
                  }
                : null
            }
          />
        </div>
      </section>

      <AdSlot />

      {/* 벤토 그리드 */}
      <section aria-labelledby="bento-title" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2
              id="bento-title"
              className="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white"
            >
              지금 필요한 것부터
            </h2>
            <p className="mt-1 text-[13px] text-zinc-500 dark:text-zinc-400">
              카테고리를 누르면 바로 해당 화면으로 이동합니다.
            </p>
          </div>
          <Link
            href="/about"
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-zinc-500 transition hover:text-brand-700 dark:text-zinc-400 dark:hover:text-brand-300"
          >
            사이트 소개
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <Reveal className="sm:col-span-2 lg:col-span-3" delay={0}>
            <BentoCard
              href="/quiz"
              accent="brand"
              icon={<Gift className="h-5 w-5" aria-hidden />}
              eyebrow="Quiz · Prize"
              title="공공기관 퀴즈·경품"
              description="마감 임박 이벤트를 D-Day와 경품 조건으로 정리했습니다. 참여 방법도 한 번에 펼쳐 봅니다."
              footer={
                <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-brand-700 dark:text-brand-300">
                    진행중 {open.length}건
                  </span>
                  <span className="text-zinc-300 dark:text-zinc-700">|</span>
                  <span className="text-rose-500">7일 내 마감 {closingThisWeek}건</span>
                </span>
              }
            />
          </Reveal>

          <Reveal className="sm:col-span-2 lg:col-span-3" delay={0.05}>
            <BentoCard
              href="/calc"
              accent="violet"
              icon={<Calculator className="h-5 w-5" aria-hidden />}
              eyebrow="Calculator"
              title="생활 계산기 5종"
              description="단위가격·예적금·연봉 실수령액·알바 급여, 그리고 연말정산 고향사랑기부 세액공제·답례품까지 실시간으로 확인합니다."
              footer={
                <span className="inline-flex items-center gap-1.5 text-violet-700 dark:text-violet-300">
                  설치·로그인 없이 즉시 계산
                </span>
              }
            />
          </Reveal>

          <Reveal className="lg:col-span-2" delay={0.1}>
            <BentoCard
              href="/benefits"
              accent="sky"
              icon={<Landmark className="h-5 w-5" aria-hidden />}
              eyebrow="Benefits"
              title="지원금 가이드"
              description="정부·지자체 지원금을 확인하고 신청하는 순서를 안내합니다."
              footer={
                <span className="inline-flex items-center gap-1.5">
                  신청 순서 5가지
                </span>
              }
            />
          </Reveal>

          <Reveal className="lg:col-span-2" delay={0.15}>
            <BentoCard
              href="/deals"
              accent="amber"
              icon={<Tag className="h-5 w-5" aria-hidden />}
              eyebrow="Deals"
              title="핫딜 큐레이션"
              description="기준가로 고르는 생활 필수템과 결제 전 단위가격·배송비 점검표."
              footer={
                <span className="inline-flex items-center gap-1.5">
                  카테고리별 딜 카드
                </span>
              }
            />
          </Reveal>

          <Reveal className="sm:col-span-2 lg:col-span-2" delay={0.2}>
            <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-zinc-800/60 bg-zinc-900 p-5 text-white shadow-[var(--shadow-card)] dark:border-zinc-700/60 dark:bg-zinc-900">
              <span
                aria-hidden
                className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-brand-500/40 blur-3xl"
              />
              <div className="relative flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-brand-300">
                <Wallet className="h-3.5 w-3.5" aria-hidden />
                오늘의 요약
              </div>
              {/* 히어로와 겹치는 이벤트 건수·계산기 수 대신, 다른 화면에서만 보이는 값을 둔다. */}
              <dl className="relative mt-4 grid grid-cols-3 gap-2 text-center">
                <div>
                  <dd
                    className={cn(
                      "text-[22px] font-extrabold leading-none tabular-nums",
                      nearestDday?.tone === "urgent" && "text-rose-300",
                    )}
                  >
                    {nearestDday?.text ?? "-"}
                  </dd>
                  <dt className="mt-1 text-[10.5px] font-medium text-zinc-400">
                    급한 마감
                  </dt>
                </div>
                <div>
                  <dd className="text-[22px] font-extrabold leading-none tabular-nums">
                    {aiPlans.length}
                  </dd>
                  <dt className="mt-1 text-[10.5px] font-medium text-zinc-400">
                    AI 요금제
                  </dt>
                </div>
                <div>
                  <dd className="text-[22px] font-extrabold leading-none tabular-nums">
                    {dataUpdatedLabel}
                  </dd>
                  <dt className="mt-1 text-[10.5px] font-medium text-zinc-400">
                    자료 갱신
                  </dt>
                </div>
              </dl>
              <p className="relative mt-4 text-[11.5px] leading-relaxed text-zinc-400">
                자료는 30분마다 다시 확인하고, 마감일이 지나면 자동으로 ‘마감’으로
                바뀝니다.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* AI 구독 비교 */}
      <section
        aria-labelledby="ai-hub-title"
        className="relative overflow-hidden rounded-[2rem] border border-zinc-800/60 bg-zinc-900 p-6 text-white shadow-[var(--shadow-card)] dark:border-zinc-700/60 sm:p-8"
      >
        <span
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-violet-500/30 blur-3xl"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-brand-500/25 blur-3xl"
        />
        <div className="relative grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-violet-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              AI · Subscription
            </p>
            <h2
              id="ai-hub-title"
              className="mt-2 text-[22px] font-extrabold leading-tight tracking-tight sm:text-[26px]"
            >
              AI 구독, 매달 얼마가
              <br className="hidden sm:block" />{" "}
              <span className="text-gradient">내 쓰임에 맞는 값</span>일까
            </h2>
            <p className="mt-2.5 max-w-lg text-[13px] leading-relaxed text-zinc-400">
              구글·클로드·챗GPT 본사 구독과 OpenCode·NanoGPT·GLM Coding
              Plan·Kiro까지, 공식 요금 페이지에서 확인한 가격으로 비교합니다.
              예상 사용량으로 구독과 API의 손익분기도 계산해 보세요.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href="/ai"
                className={buttonClass({ variant: "primary", size: "sm" })}
              >
                AI 요금제 {aiPlans.length}개 비교
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
              <Link
                href="/ai#ai-calc"
                className={buttonClass({
                  variant: "glass",
                  size: "sm",
                })}
              >
                <Calculator className="h-3.5 w-3.5" aria-hidden />
                구독 vs API 계산
              </Link>
            </div>
          </div>

          <dl className="grid gap-2">
            <div className="flex items-center justify-between gap-3 rounded-xl bg-white/5 px-4 py-3 ring-1 ring-inset ring-white/10">
              <dt className="text-[11.5px] text-zinc-400">가장 낮은 월 비용</dt>
              <dd className="text-right">
                <span className="block text-[13px] font-bold">
                  {aiCheapest.name}
                </span>
                <span className="text-[11px] text-brand-300">
                  {formatMonthlyPrice(aiCheapest)}
                </span>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl bg-white/5 px-4 py-3 ring-1 ring-inset ring-white/10">
              <dt className="text-[11.5px] text-zinc-400">본사 최고 한도</dt>
              <dd className="text-right">
                <span className="block text-[13px] font-bold">
                  {aiTop.name}
                </span>
                <span className="text-[11px] text-violet-300">
                  {formatMonthlyPrice(aiTop)}
                </span>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl bg-white/5 px-4 py-3 ring-1 ring-inset ring-white/10">
              <dt className="text-[11.5px] text-zinc-400">가족 공유</dt>
              <dd className="text-right">
                <span className="block text-[13px] font-bold">
                  Google AI Pro·Ultra
                </span>
                <span className="text-[11px] text-zinc-400">
                  본인 포함 최대 6명
                </span>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* 무료 AI 개인 비서 피클 추천 + 키링 추천인 안내 */}
      <div className="space-y-3">
        <PickleInviteBanner />
        <KeyringInviteStrip />
      </div>

      {/* 마감 임박 이벤트 */}
      <section aria-labelledby="urgent-title" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2
              id="urgent-title"
              className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white"
            >
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-rose-500/10 text-rose-500">
                <CalendarClock className="h-4 w-4" aria-hidden />
              </span>
              마감 임박 이벤트
            </h2>
            <p className="mt-1.5 text-[13px] text-zinc-500 dark:text-zinc-400">
              마감일이 가까운 순서로 정리했습니다.
            </p>
          </div>
          <Link
            href="/quiz"
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-brand-700 transition hover:gap-1.5 dark:text-brand-300"
          >
            전체 보기
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>

        {urgent.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-zinc-300 bg-white/60 p-10 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900/40 dark:text-zinc-400">
            지금은 진행중인 이벤트가 없습니다. 데이터가 갱신되면 이곳에 다시
            표시됩니다.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {urgent.map((item, index) => (
              <Reveal key={item.id} delay={index * 0.05} className="h-full">
                <QuizCard item={item} today={today} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* 인기 계산기 */}
      <section aria-labelledby="calc-title" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2
              id="calc-title"
              className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white"
            >
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-violet-500/10 text-violet-500">
                <Calculator className="h-4 w-4" aria-hidden />
              </span>
              인기 계산기
            </h2>
            <p className="mt-1.5 text-[13px] text-zinc-500 dark:text-zinc-400">
              결제·가입 전에 30초면 끝나는 확인.
            </p>
          </div>
          <Link
            href="/calc"
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-brand-700 transition hover:gap-1.5 dark:text-brand-300"
          >
            계산기 모음
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {calculators.map((calc, index) => (
            <Reveal key={calc.href} delay={index * 0.05}>
              <Link
                href={calc.href}
                className="group flex h-full flex-col rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)] dark:border-zinc-800/80 dark:bg-zinc-900/60"
              >
                <span
                  className={`grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br ring-1 ring-inset ring-white/40 dark:ring-white/10 ${calc.accent}`}
                >
                  <calc.Icon className="h-[18px] w-[18px]" aria-hidden />
                </span>
                <p className="mt-4 text-[15px] font-bold text-zinc-900 transition-colors group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
                  {calc.title}
                </p>
                <p className="mt-1 text-[13px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {calc.description}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-[12px] font-bold text-brand-700 dark:text-brand-300">
                  바로 계산하기
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 운영 방식 */}
      <section className="relative overflow-hidden rounded-[2rem] border border-zinc-200/80 bg-white p-6 shadow-[var(--shadow-card)] dark:border-zinc-800/80 dark:bg-zinc-900/50 sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-400/60 to-transparent"
        />
        <h2 className="text-lg font-extrabold tracking-tight text-zinc-900 dark:text-white">
          이 사이트는 이렇게 갱신됩니다
        </h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          {steps.map((step, index) => (
            <div key={step.title} className="flex gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-200/70 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/25">
                <step.Icon className="h-4 w-4" aria-hidden />
              </span>
              <div>
                <p className="text-[13.5px] font-bold text-zinc-900 dark:text-white">
                  {index + 1}. {step.title}
                </p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
