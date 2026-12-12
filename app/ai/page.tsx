import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  Check,
  Coins,
  KeyRound,
  Landmark,
  Layers,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Terminal,
  Users,
} from "lucide-react";
import { AdSlot } from "@/components/ads/AdSlot";
import AiPlansExplorer from "@/components/ai/AiPlansExplorer";
import AiCostCalculator from "@/components/ai/AiCostCalculator";
import { PickleInviteSection } from "@/components/ai/PickleInviteSection";
import { KeyringInviteSection } from "@/components/ai/KeyringInviteSection";
import { MuseInviteSection } from "@/components/ai/MuseInviteSection";
import { AiSectionNav } from "@/components/ai/AiSectionNav";
import { Accordion } from "@/components/ui/Accordion";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import {
  AI_CALC_PRESETS,
  AI_METHOD_NOTES,
  aiPlans,
  aiPlansData,
  formatMonthlyPrice,
  hasAnyAffiliate,
  planMonthlyKrw,
} from "@/lib/ai";
import { siteUrl } from "@/app/layout";
import { faqPageJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "AI 구독·API 요금 비교 — 구글·클로드·챗GPT·CLI 가성비",
  description:
    "2026년 11월 28일 공식 요금 페이지 기준으로 Google AI Pro·Ultra, Claude Pro·Max·Ultra, ChatGPT Plus·Pro, OpenCode Go·NanoGPT·GLM Coding Plan·Kiro까지 월 비용과 한도, API 키 발급 여부, 가족 공유 가능 여부를 한 표에서 비교합니다.",
  keywords: [
    "AI 구독 비교",
    "ChatGPT 요금제",
    "Claude 요금제",
    "Google AI Pro",
    "AI Ultra",
    "Claude Code 구독",
    "OpenCode Go",
    "GLM Coding Plan",
    "AI API 가격",
    "AI 구독 vs API 계산기",
    "토큰 비용 계산",
    "피클 초대 링크",
    "무료 AI 개인 비서",
    "Pickle 초대",
    "키링 추천인 코드",
    "키링 초대 링크",
    "Keyring 추천인",
    "뮤즈 초대코드",
    "뮤즈 초대 코드",
    "Muse 초대 코드",
    "Muse 추천인 코드",
  ],
  alternates: { canonical: "/ai" },
  openGraph: {
    url: "/ai",
    title: "AI 구독·API 요금 비교 — 구글·클로드·챗GPT·CLI 가성비",
    description:
      "본사 AI 구독과 API·CLI 연동형 가성비 구독을 월 비용·한도·API 키·공유 가능 여부로 비교하고, 예상 사용량으로 구독 vs API 손익분기를 계산합니다.",
  },
};

const quickPicks = [
  {
    Icon: MessageSquare,
    title: "대화·문서가 중심",
    body: "GPT·제미나이·클로드 기본 구독으로 시작하세요.",
    anchor: "#plan-google-ai-pro",
    linkLabel: "Google AI Pro 보기",
  },
  {
    Icon: Terminal,
    title: "CLI 에이전트를 오래",
    body: "5시간 한도와 포함 API 크레딧을 보고 Max·Ultra·Pro를 고릅니다.",
    anchor: "#plan-claude-max",
    linkLabel: "Claude Max 보기",
  },
  {
    Icon: KeyRound,
    title: "API 키로 직접 연결",
    body: "오픈웨이트 모델을 월 $10~$20에 묶은 구독이 먼저입니다.",
    anchor: "#plan-opencode-go",
    linkLabel: "OpenCode Go 보기",
  },
];

const faqs = [
  {
    q: "표시 가격과 카드 청구액이 다른 이유는?",
    a: "한국 결제 화면의 원화·부가세 포함 가격을 우선 적었습니다. 달러로 결제하는 상품은 결제일 환율과 카드 해외이용 수수료가 붙어 매달 청구액이 달라집니다. 이 페이지의 원화 환산은 한국은행 매매기준율(2026-11-28, 1달러 1,336.5원)로 계산한 참고값입니다.",
  },
  {
    q: "가족이나 팀과 나눠 쓸 수 있는 플랜은?",
    a: "개인 요금제 중 공식 가족 공유가 되는 것은 Google AI Pro·Ultra(본인 포함 최대 6명)뿐입니다. Claude와 ChatGPT의 개인 플랜은 1인 전용이며, 팀은 별도 Team·Business 요금제를 써야 합니다. OpenCode와 Kiro도 팀 요금제가 따로 있습니다.",
  },
  {
    q: "구독료에 API 키가 포함되는 플랜은?",
    a: "Claude Max·Ultra는 월 $100·$200 Claude Platform API 크레딧이, ChatGPT Pro 100·200·500은 월 $100·$200·$500 상당 API 크레딧이 포함됩니다. OpenCode Go·NanoGPT·Z.AI GLM Coding Plan은 구독 자체가 API 키를 발급합니다. 반면 Google AI 구독, Claude Pro, ChatGPT Plus, Kiro Pro는 API 키가 포함되지 않습니다.",
  },
  {
    q: "가장 싼 CLI·코딩 구독은?",
    a: "2026-11-28 기준 신규 가입이 가능한 플랜 중에서는 OpenCode Go(월 $10)와 NanoGPT(월 $12)가 가장 낮습니다. Chutes Plus는 월 $10이었지만 공식 요금 페이지가 월 구독 신규 판매 종료를 공지해 '판매 종료'로 표시했습니다.",
  },
  {
    q: "왜 Chutes Plus가 판매 종료로 표시되나요?",
    a: "chutes.ai/pricing 공지에 월 구독을 더 이상 판매하지 않고, 기존 구독은 현재 결제 기간이 끝나면 갱신되지 않는다고 적혀 있습니다. 기존 구독자의 비교를 위해 목록에는 남겼습니다.",
  },
  {
    q: "구독이 API보다 항상 유리한가요?",
    a: "아닙니다. 순수 토큰 비용만 보면 사용량이 적을 때는 API가, 많을 때는 구독이 유리합니다. 다만 구독에는 채팅 앱, 파일 업로드, 이미지 생성, 에이전트 도구처럼 API 호출만으로는 대체되지 않는 기능이 포함됩니다. 계산기는 토큰 비용만 비교한 참고값입니다.",
  },
];

export default function AiPage() {
  // 이 페이지는 검색어 파라미터를 서버에서 읽지 않는다.
  // 들어온 ?tokens=&rate= 는 계산기(클라이언트)가 마운트 때 주소창에서 읽으므로,
  // 본문 전체를 정적 HTML로 미리 만들어 CDN 캐시(x-vercel-cache: HIT)에 그대로
  // 실을 수 있다.
  const available = aiPlans.filter((plan) => plan.status === "available");
  const cheapest = available.reduce((best, plan) =>
    planMonthlyKrw(plan) < planMonthlyKrw(best) ? plan : best,
  );
  const priciest = available.reduce((best, plan) =>
    planMonthlyKrw(plan) > planMonthlyKrw(best) ? plan : best,
  );
  const bigtechCount = aiPlans.filter((plan) => plan.group === "bigtech").length;

  const officialSources = Array.from(
    new Map(
      aiPlans.map((plan) => [plan.officialUrl, plan.sourceLabel] as const),
    ).entries(),
  );

  const faqJsonLd = faqPageJsonLd(faqs);
  const bigtechPlans = aiPlans.filter((plan) => plan.group === "bigtech");

  /** 계산기를 소프트웨어로 알리고, 예시 사용량 URL 을 함께 넘긴다. */
  const calcJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "AI 구독 vs API 비용 계산기",
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
    url: `${siteUrl}/ai?tokens=${AI_CALC_PRESETS[1].tokens}&rate=${aiPlansData.apiBaselineUsdPerMillionTokens}#ai-calc`,
    description: `${aiPlans.length}개 AI 구독의 월 비용과 종량제 API 비용을 같은 사용량에서 비교해 손익분기를 계산합니다.`,
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" },
    featureList: AI_CALC_PRESETS.map(
      (preset) => `${preset.label} ${preset.tokens}백만 토큰 프리셋`,
    ),
  };

  return (
    <div className="space-y-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(calcJsonLd) }}
      />

      {/* 히어로 */}
      <section className="relative overflow-hidden rounded-[2rem] border border-zinc-200/70 bg-white dark:border-zinc-800/70 dark:bg-zinc-900/40">
        <div aria-hidden className="mesh absolute inset-0" />
        <div aria-hidden className="grid-lines absolute inset-0" />
        <div
          aria-hidden
          className="animate-blob absolute -left-16 -top-20 h-64 w-64 rounded-full bg-violet-300/40 blur-3xl dark:bg-violet-500/20"
        />
        <div
          aria-hidden
          className="animate-blob absolute -bottom-24 right-0 h-64 w-64 rounded-full bg-brand-300/30 blur-3xl [animation-delay:-8s] dark:bg-brand-500/15"
        />

        <div className="relative px-5 py-9 sm:px-8 sm:py-12 lg:px-10 lg:py-14">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="violet" className="bg-white/70 backdrop-blur dark:bg-white/10">
              <Sparkles className="h-3 w-3" aria-hidden />
              AI 구독·API 요금 비교
            </Badge>
            <Badge tone="outline" className="bg-white/60 backdrop-blur dark:bg-white/5">
              <CalendarCheck className="h-3 w-3" aria-hidden />
              2026-11-28 공식 페이지 확인
            </Badge>
            <Badge tone="outline" className="bg-white/60 backdrop-blur dark:bg-white/5">
              <ShieldCheck className="h-3 w-3" aria-hidden />
              {hasAnyAffiliate(aiPlans)
                ? "제휴 링크에는 대가성 안내"
                : "제휴·추천 수수료 없음"}
            </Badge>
          </div>

          <h1 className="mt-5 max-w-3xl text-[30px] font-extrabold leading-[1.18] tracking-tight text-zinc-900 sm:text-[42px] dark:text-white">
            AI 구독, 매달 얼마가
            <br />
            <span className="text-gradient">내 쓰임에 맞는 값</span>일까
          </h1>

          <p className="mt-4 max-w-2xl text-[14.5px] leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-300">
            구글·클로드·챗GPT의 본사 구독부터 OpenCode·NanoGPT·GLM Coding
            Plan·Kiro 같은 API·CLI형 가성비 구독까지, 공식 요금 페이지에서 확인한
            가격만 모았습니다. 용도로 걸러 보고, 예상 사용량으로 구독과 API의
            손익분기를 계산하세요.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            <Link
              href="#ai-plans"
              className={buttonClass({ variant: "primary", size: "lg" })}
            >
              <Layers className="h-4 w-4" aria-hidden />
              요금제 {aiPlans.length}개 비교하기
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              href="#ai-calc"
              className={buttonClass({
                variant: "outline",
                size: "lg",
                className: "bg-white/70 backdrop-blur dark:bg-white/5",
              })}
            >
              <Coins className="h-4 w-4" aria-hidden />
              구독 vs API 계산
            </Link>
            <Link
              href="#pickle"
              className={buttonClass({
                variant: "outline",
                size: "lg",
                className: "bg-white/70 backdrop-blur dark:bg-white/5",
              })}
            >
              <Sparkles className="h-4 w-4" aria-hidden />
              무료 AI 비서 피클
            </Link>
          </div>

          <dl className="mt-8 grid max-w-2xl grid-cols-2 gap-2.5 sm:grid-cols-4">
            {[
              { label: "비교 플랜", value: `${aiPlans.length}개` },
              { label: "본사 구독", value: `${bigtechCount}개` },
              {
                label: "가장 낮은 월 비용",
                value: formatMonthlyPrice(cheapest),
              },
              {
                label: "가장 높은 월 비용",
                value: formatMonthlyPrice(priciest),
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-zinc-200/70 bg-white/70 px-3 py-2.5 backdrop-blur dark:border-zinc-800 dark:bg-white/5"
              >
                <dt className="text-[10.5px] font-semibold text-zinc-500 dark:text-zinc-400">
                  {stat.label}
                </dt>
                <dd className="mt-0.5 text-[14px] font-extrabold tabular-nums text-zinc-900 dark:text-white">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 섹션 목차 — 초대 게시물 세 개가 길어져 위에서 바로 뛰는 길을 둔다 */}
      <AiSectionNav />

      <AdSlot />

      {/* 무료 AI 개인 비서 피클 — 구독료를 쓰지 않는 선택지 */}
      <PickleInviteSection />

      {/* 키링(Keyring) 추천인 코드 — 피클 다음 자리에서 나란히 비교 */}
      <KeyringInviteSection />

      {/* 뮤즈(Muse) 초대 코드 — 코드 두 개를 복사해 가입 뒤 설정에서 입력 */}
      <MuseInviteSection />

      {/* 빠른 선택 가이드 */}
      <section aria-labelledby="quick-title" className="space-y-4">
        <div>
          <h2
            id="quick-title"
            className="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white"
          >
            쓰임별로 먼저 볼 곳
          </h2>
          <p className="mt-1 text-[13px] text-zinc-500 dark:text-zinc-400">
            세 갈래만 정하면 후보가 절반으로 줄어듭니다.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {quickPicks.map(({ Icon, title, body, anchor, linkLabel }) => (
            <Link
              key={title}
              href={anchor}
              className="group flex h-full flex-col rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)] dark:border-zinc-800/80 dark:bg-zinc-900/60"
            >
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-violet-500/15 to-brand-500/5 text-violet-700 ring-1 ring-inset ring-white/40 dark:text-violet-300 dark:ring-white/10">
                <Icon className="h-[18px] w-[18px]" aria-hidden />
              </span>
              <p className="mt-4 text-[15px] font-bold text-zinc-900 dark:text-white">
                {title}
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                {body}
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-[12px] font-bold text-brand-700 dark:text-brand-300">
                {linkLabel}
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden
                />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <div id="ai-plans" className="scroll-mt-24">
        <AiPlansExplorer plans={aiPlans} />
      </div>

      <div id="ai-calc" className="scroll-mt-24">
        <AiCostCalculator plans={bigtechPlans} />
      </div>

      {/* 사용량 프리셋 바로가기 — 검색·공유용 정적 링크 */}
      <nav
        aria-label="AI 사용량 프리셋 바로가기"
        className="rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-[var(--shadow-card)] dark:border-zinc-800/80 dark:bg-zinc-900/50"
      >
        <p className="text-[13px] font-bold text-zinc-900 dark:text-white">
          내 사용량이 비슷하다면, 이 링크로 바로 계산
        </p>
        <p className="mt-1 text-[12px] leading-relaxed text-zinc-500 dark:text-zinc-400">
          프리셋은 월 사용량만 채우고 단가는 기본 혼합 단가(${" "}
          {aiPlansData.apiBaselineUsdPerMillionTokens}/100만 토큰)를 씁니다. 링크를
          열면 그 조건 그대로 결과가 나옵니다.
        </p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {AI_CALC_PRESETS.map((preset) => (
            <li key={preset.id}>
              {/* 프리셋은 정적 페이지의 공유 링크다. 새 문서로 이동해야 서버가
                  준비한 정적 HTML과 함께 주소창 값을 계산기가 읽는다. */}
              <a
                href={`/ai?tokens=${preset.tokens}&rate=${aiPlansData.apiBaselineUsdPerMillionTokens}#ai-calc`}
                className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-[12px] font-bold text-zinc-700 transition hover:border-brand-300 hover:text-brand-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:text-brand-300"
              >
                {preset.label}
                <span className="text-[10.5px] font-semibold text-zinc-400">
                  {preset.tokens}M
                </span>
                <ArrowRight className="h-3 w-3" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* 기준과 출처 */}
      <section
        aria-labelledby="method-title"
        className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]"
      >
        <div className="rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-[var(--shadow-card)] dark:border-zinc-800/80 dark:bg-zinc-900/50 sm:p-7">
          <h2
            id="method-title"
            className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-zinc-900 dark:text-white"
          >
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
              <BadgeCheck className="h-4 w-4" aria-hidden />
            </span>
            이 표를 만든 기준
          </h2>
          <ul className="mt-4 space-y-2.5">
            {AI_METHOD_NOTES.map((note) => (
              <li
                key={note}
                className="flex gap-2 text-[12.5px] leading-relaxed text-zinc-600 dark:text-zinc-300"
              >
                <Check
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600 dark:text-brand-400"
                  aria-hidden
                />
                {note}
              </li>
            ))}
          </ul>
          <p className="mt-4 rounded-2xl bg-zinc-50/80 px-3.5 py-3 text-[11.5px] leading-relaxed text-zinc-500 ring-1 ring-inset ring-zinc-200/60 dark:bg-zinc-800/40 dark:text-zinc-400 dark:ring-zinc-700/50">
            데이터 갱신: {aiPlansData.updatedAt.slice(0, 10)} · 환율 기준{" "}
            {aiPlansData.fx.asOf} · 1달러{" "}
            {aiPlansData.fx.usdKrw.toLocaleString("ko-KR")}원. 이 파일
            (data/ai-plans.json)만 고치면 이 페이지 전체가 함께 바뀝니다.
          </p>
        </div>

        <div className="rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-[var(--shadow-card)] dark:border-zinc-800/80 dark:bg-zinc-900/50 sm:p-7">
          <h2 className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-zinc-900 dark:text-white">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300">
              <Landmark className="h-4 w-4" aria-hidden />
            </span>
            공식 출처
          </h2>
          <ul className="mt-4 space-y-2">
            {officialSources.map(([url, label]) => (
              <li key={url}>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200/70 bg-zinc-50/60 px-3 py-2 text-[11.5px] font-semibold text-zinc-600 transition hover:border-brand-300 hover:text-brand-700 dark:border-zinc-800 dark:bg-zinc-800/40 dark:text-zinc-300 dark:hover:text-brand-300"
                >
                  <span className="truncate">{label}</span>
                  <ArrowRight className="h-3 w-3 shrink-0" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-title" className="space-y-3">
        <h2
          id="faq-title"
          className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-zinc-900 dark:text-white"
        >
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-300">
            <Users className="h-4 w-4" aria-hidden />
          </span>
          자주 묻는 질문
        </h2>
        <div className="space-y-2">
          {faqs.map((faq, index) => (
            <Accordion
              key={faq.q}
              title={
                <span className="text-[13.5px]">
                  <span className="mr-1.5 text-brand-600 dark:text-brand-400">
                    Q.
                  </span>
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

      <section className="flex flex-wrap items-center gap-3 rounded-3xl border border-brand-200/60 bg-gradient-to-br from-brand-50 to-teal-50/50 p-5 dark:border-brand-500/20 dark:from-brand-500/10 dark:to-teal-500/5">
        <span className="grid h-10 w-10 place-items-center rounded-2xl bg-white text-brand-600 shadow-sm dark:bg-zinc-900 dark:text-brand-300">
          <Coins className="h-4 w-4" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] font-bold text-brand-900 dark:text-brand-100">
            구독료를 정하기 전에 생활 계산기도 함께
          </p>
          <p className="mt-0.5 text-[12px] leading-relaxed text-brand-800/70 dark:text-brand-200/70">
            연봉 실수령액으로 월 현금흐름을 확인하고, 단위가격으로 고정비를
            줄이세요.
          </p>
        </div>
        <Link
          href="/calc"
          className={buttonClass({
            variant: "outline",
            size: "sm",
            className: "bg-white/80 dark:bg-white/5",
          })}
        >
          생활 계산기
          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </section>
    </div>
  );
}
