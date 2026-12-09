import type { Metadata } from "next";
import {
  AlertTriangle,
  ArrowUpRight,
  BadgeCheck,
  CircleCheck,
  HelpCircle,
  Landmark,
  ListChecks,
} from "lucide-react";
import { benefitsData } from "@/lib/data";
import { benefitsFaqs } from "@/lib/benefits-faq";
import { faqPageJsonLd } from "@/lib/seo";
import { AdSlot } from "@/components/ads/AdSlot";
import { Accordion } from "@/components/ui/Accordion";
import { Badge } from "@/components/ui/Badge";
import { Reveal } from "@/components/ui/Reveal";
import { buttonClass } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "정부·지자체 지원금 확인·신청 가이드",
  description:
    "정부24 보조금24, 지역화폐 인센티브, 착한가격업소, 에너지바우처, 청년 정책까지 — 내가 받을 수 있는 지원을 확인하고 신청하는 순서를 정리했습니다.",
  alternates: { canonical: "/benefits" },
  openGraph: {
    url: "/benefits",
    title: "정부·지자체 지원금 확인·신청 가이드",
    description:
      "지원금을 찾는 출발점부터 신청 순서, 놓치기 쉬운 조건까지 정리했습니다.",
  },
};

export default function BenefitsPage() {
  // 화면 아래 자주 묻는 질문과 같은 문답으로 FAQ 리치 결과용 구조화 데이터를 만든다.
  const faqJsonLd = faqPageJsonLd(benefitsFaqs);

  return (
    <div className="space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <header className="relative overflow-hidden rounded-[2rem] border border-zinc-200/70 bg-white p-6 dark:border-zinc-800/70 dark:bg-zinc-900/40 sm:p-8">
        <div aria-hidden className="mesh absolute inset-0 opacity-70" />
        <div className="relative max-w-3xl">
          <Badge tone="sky" className="bg-white/70 backdrop-blur dark:bg-white/10">
            <Landmark className="h-3 w-3" aria-hidden />
            지원금 · 지역 혜택
          </Badge>
          <h1 className="mt-4 text-[26px] font-extrabold leading-tight tracking-tight text-zinc-900 sm:text-[34px] dark:text-white">
            받을 수 있는 지원을 <span className="text-gradient">찾는 순서</span>
          </h1>
          <p className="mt-3 text-[14px] leading-relaxed text-zinc-600 sm:text-[15px] dark:text-zinc-300">
            지원금은 ‘있는지 모르는 것’이 가장 큰 손실입니다. 아래 순서대로 한 번만
            확인해 두면, 이후에는 새 공고만 살펴보면 됩니다.
          </p>

          <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/80 px-4 py-3 text-[12px] leading-relaxed text-amber-900 backdrop-blur dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <p>
              금액·자격·기간은 해마다, 지역마다 달라집니다. 이 페이지는 신청 방법을
              안내하는 가이드이며, 실제 지급 여부는 주최 기관의 심사로 결정됩니다.
              신청 전 공식 공고문을 꼭 확인하세요.
            </p>
          </div>
        </div>
      </header>

      <AdSlot />

      <div className="grid gap-5">
        {benefitsData.items.map((item, index) => (
          <Reveal key={item.id} delay={index * 0.04}>
            <article className="group relative overflow-hidden rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-[var(--shadow-card)] transition-shadow duration-300 hover:shadow-[var(--shadow-lift)] dark:border-zinc-800/80 dark:bg-zinc-900/50 sm:p-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-zinc-900 text-[11px] font-extrabold tabular-nums text-white dark:bg-white dark:text-zinc-900">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <Badge tone="neutral">{item.category}</Badge>
                <Badge tone="brand" className="ml-auto hidden sm:inline-flex">
                  <BadgeCheck className="h-3 w-3" aria-hidden />
                  공식 공고 확인 필요
                </Badge>
              </div>

              <h2 className="mt-3 text-[18px] font-extrabold leading-snug tracking-tight text-zinc-900 dark:text-white sm:text-[20px]">
                {item.title}
              </h2>
              <p className="mt-1 text-[12px] font-semibold text-zinc-500 dark:text-zinc-400">
                대상: {item.target}
              </p>
              <p className="mt-3 max-w-3xl text-[13.5px] leading-relaxed text-zinc-600 dark:text-zinc-300">
                {item.summary}
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-zinc-200/70 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-800/30">
                  <h3 className="flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                    <ListChecks className="h-3.5 w-3.5" aria-hidden />
                    신청 순서
                  </h3>
                  <ol className="mt-2.5 space-y-2">
                    {item.steps.map((step, stepIndex) => (
                      <li
                        key={step}
                        className="flex gap-2 text-[12.5px] leading-relaxed text-zinc-600 dark:text-zinc-300"
                      >
                        <span className="mt-0.5 grid h-4.5 w-4.5 shrink-0 place-items-center rounded-full bg-white text-[10px] font-bold text-zinc-500 ring-1 ring-inset ring-zinc-200 dark:bg-zinc-900 dark:text-zinc-400 dark:ring-zinc-700">
                          {stepIndex + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="rounded-2xl border border-brand-200/60 bg-gradient-to-br from-brand-50/90 to-teal-50/50 p-4 dark:border-brand-500/20 dark:from-brand-500/10 dark:to-teal-500/5">
                  <h3 className="flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wide text-brand-700 dark:text-brand-300">
                    <CircleCheck className="h-3.5 w-3.5" aria-hidden />
                    놓치기 쉬운 점
                  </h3>
                  <ul className="mt-2.5 space-y-2">
                    {item.checkpoints.map((checkpoint) => (
                      <li
                        key={checkpoint}
                        className="flex gap-2 text-[12.5px] leading-relaxed text-brand-900/80 dark:text-brand-100/80"
                      >
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand-500" />
                        <span>{checkpoint}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-4">
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClass({ variant: "secondary", size: "sm" })}
                >
                  {item.linkLabel}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                </a>
              </div>
            </article>
          </Reveal>
        ))}
      </div>

      <section aria-labelledby="faq-title" className="space-y-3">
        <h2
          id="faq-title"
          className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-zinc-900 dark:text-white"
        >
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-300">
            <HelpCircle className="h-4 w-4" aria-hidden />
          </span>
          지원금 확인·신청, 자주 묻는 질문
        </h2>
        <p className="text-[12.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
          금액과 기간은 공고마다 다르니, 아래 기준으로 공고문을 한 번 더 확인하세요.
        </p>
        <div className="space-y-2">
          {benefitsFaqs.map((faq, index) => (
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
