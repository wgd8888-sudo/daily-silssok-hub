import type { Metadata } from "next";
import { BadgeCheck, Calculator, Clock, Gift, HelpCircle, LineChart, PiggyBank, Receipt, Sparkles } from "lucide-react";
import UnitPriceCalculator from "@/components/calculators/UnitPriceCalculator";
import SavingsCalculator from "@/components/calculators/SavingsCalculator";
import SalaryCalculator from "@/components/calculators/SalaryCalculator";
import PartTimePayCalculator from "@/components/calculators/PartTimePayCalculator";
import HometownDonationCalculator from "@/components/calculators/HometownDonationCalculator";
import { AdSlot } from "@/components/ads/AdSlot";
import { Accordion } from "@/components/ui/Accordion";
import { Badge } from "@/components/ui/Badge";
import { faqPageJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "생활 계산기 5종 — 단위가격·예적금·연봉 실수령액·알바 급여·고향사랑기부",
  description:
    "마트 단위가격 비교, 예적금 세후 이자, 연봉 실수령액, 최저임금 알바 급여와 주휴수당, 12월 연말정산용 고향사랑기부제 세액공제·답례품까지 바로 계산하세요. 회원가입 없이 입력만 하면 즉시 결과가 나오는 무료 생활 계산기입니다.",
  keywords: [
    "고향사랑기부제",
    "고향사랑e음",
    "고향사랑기부 세액공제",
    "고향사랑기부 답례품",
    "연말정산 계산기",
    "단위가격 계산기",
    "예적금 이자 계산기",
    "연봉 실수령액",
    "주휴수당 계산기",
  ],
  alternates: { canonical: "/calc" },
  openGraph: {
    url: "/calc",
    title: "생활 계산기 5종 — 단위가격·예적금·연봉 실수령액·알바 급여·고향사랑기부",
    description:
      "단위가격 비교, 예적금 실수령액, 연봉 실수령액, 2026·2027 최저임금 알바 급여·주휴수당, 고향사랑기부제 세액공제·답례품을 실시간 계산과 함께 한 페이지에서 바로 계산합니다.",
  },
};

const calculators = [
  {
    id: "unit-price",
    number: "01",
    title: "단위가격 비교 계산기",
    navLabel: "단위가격",
    subtitle: "100g · 100ml · 1개당 얼마인지 바로 비교",
    description:
      "용량이 다른 두 상품은 가격만 보고 비교하면 속기 쉽습니다. 가격과 용량을 넣으면 100g·100ml·1개당 단가로 바꿔 알려주고, 같은 단위끼리 가장 싼 상품을 표시합니다.",
    Icon: Receipt,
    accent: "sky" as const,
    Component: UnitPriceCalculator,
  },
  {
    id: "savings",
    number: "02",
    title: "예적금 실수령액 계산기",
    navLabel: "예적금",
    subtitle: "세전 이자에서 세금을 뺀 실제 이자",
    description:
      "원금(또는 매월 납입액), 기간, 금리를 넣으면 세전 이자와 이자 과세액, 세후 이자를 함께 보여줍니다. 일반과세 15.4%, 세금우대 9.5%, 비과세를 선택할 수 있습니다.",
    Icon: PiggyBank,
    accent: "brand" as const,
    Component: SavingsCalculator,
  },
  {
    id: "salary",
    number: "03",
    title: "연봉 실수령액 간이 계산기",
    navLabel: "연봉 실수령액",
    subtitle: "4대보험과 소득세를 뺀 월 실수령액",
    description:
      "연봉을 입력하면 근로자 부담 4대보험과 근로소득세(지방소득세 포함)를 개략 계산해 월 실수령액을 보여줍니다. 이직·연봉 협상 전에 월 현금흐름을 가늠할 때 쓰세요.",
    Icon: LineChart,
    accent: "violet" as const,
    Component: SalaryCalculator,
  },
  {
    id: "part-time",
    number: "04",
    title: "최저임금 알바 급여·주휴수당 계산기",
    navLabel: "알바 급여",
    subtitle: "2026 · 2027 최저임금으로 주급·월급과 주휴수당",
    description:
      "시급과 주 근무시간을 넣으면 주휴수당, 연장근로 수당, 월·연 예상 급여를 계산합니다. 2026년(10,320원)과 2027년(10,700원) 최저임금을 기준으로 내 시급이 미달인지도 바로 확인할 수 있습니다.",
    Icon: Clock,
    accent: "amber" as const,
    Component: PartTimePayCalculator,
  },
  {
    id: "hometown-donation",
    number: "05",
    title: "고향사랑기부 세액공제·답례품 계산기",
    navLabel: "고향사랑기부",
    subtitle: "12월 연말정산 · 10만원이면 부담 0원, 답례품 3만원",
    description:
      "2026년 기부분부터 10만원 초과 20만원 이하 구간의 공제율이 44%로 올랐습니다. 기부금을 넣으면 구간별 세액공제와 답례품 30% 한도, 실질 부담액, 답례품까지 챙긴 실속 순이익을 한 번에 보여줍니다.",
    Icon: Gift,
    accent: "rose" as const,
    Component: HometownDonationCalculator,
  },
];

const faqs = [
  {
    q: "주휴수당은 어떤 경우에 받나요?",
    a: "주 15시간 이상 근무하고 그 주의 소정근로일을 개근하면 주휴수당이 발생합니다(근로기준법 제55조). 금액은 주 소정근로시간/5(최대 8시간) × 시급으로 계산하며, 아르바이트 급여 계산기의 주휴수당 항목에서 바로 확인할 수 있습니다.",
  },
  {
    q: "2026년 최저임금과 2027년 최저임금은 얼마인가요?",
    a: "2026년은 시간급 10,320원(월 2,156,880원), 2027년은 시간급 10,700원(월 2,236,300원)입니다. 두 값 모두 고용노동부 고시이며, 계산기 상단에서 연도를 바꿔 내 시급과 비교할 수 있습니다.",
  },
  {
    q: "세후 금액은 어떻게 계산하나요?",
    a: "알바 급여 계산기의 '세후(간이)'는 연 예상 급여에 4대보험과 근로소득세 간이세액을 적용한 추정치입니다. 실제 공제는 3.3% 원천징수 여부, 4대보험 가입 여부, 부양가족 수에 따라 달라집니다.",
  },
  {
    q: "계산 결과가 실제 금액과 다른 이유는?",
    a: "세금과 보험료는 소득·가구 구성·금융상품 조건에 따라 달라집니다. 이 사이트의 계산기는 공개된 세율과 요율을 기준으로 한 간이 추정이며, 정확한 금액은 급여명세서나 금융사 안내를 확인하세요.",
  },
  {
    q: "고향사랑기부는 얼마까지 하면 손해가 없나요?",
    a: "2026년 기부분부터 10만원까지는 전액, 10만원 초과 20만원 이하 구간은 44%, 20만원 초과분은 16.5%가 공제됩니다(지방소득세 포함). 여기에 기부금의 30% 한도 답례품을 더하면 10만원 기부는 3만원이 남고, 20만원 기부도 실질 부담이 5만 6천원이라 답례품까지 채우면 손해가 없습니다. 30만원부터는 내 돈이 나갑니다.",
  },
  {
    q: "고향사랑기부 세액공제는 언제, 누가 받나요?",
    a: "기부한 해의 종합소득산출세액에서 공제되며, 직장인은 다음 연말정산, 개인사업자는 종합소득세 신고 때 반영됩니다. 공제는 기부자 본인만 받고 이월공제는 없으며, 그해 낼 소득세가 공제액보다 적으면 남은 금액은 사라집니다. 계산기의 '올해 공제받을 소득세' 칸에 예상 세액을 넣으면 실제 부담을 확인할 수 있습니다.",
  },
  {
    q: "로그인이나 회원가입이 필요한가요?",
    a: "아니요. 모든 계산기는 브라우저에서 바로 계산되며, 입력한 값은 서버로 전송되지 않습니다.",
  },
  {
    q: "단위가격은 왜 100g·100ml 기준인가요?",
    a: "가격표가 100g 기준으로 표시되는 경우가 가장 많아 비교가 쉽습니다. 같은 단위로만 최저가를 표시하므로 g과 ml을 섞어 비교하는 실수를 줄입니다.",
  },
];

const accentBox = {
  brand:
    "bg-brand-50 text-brand-700 ring-brand-200/70 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/25",
  sky: "bg-sky-50 text-sky-700 ring-sky-200/70 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/25",
  violet:
    "bg-violet-50 text-violet-700 ring-violet-200/70 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-500/25",
  amber:
    "bg-amber-50 text-amber-700 ring-amber-200/70 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/25",
  rose: "bg-rose-50 text-rose-700 ring-rose-200/70 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/25",
};

export default function CalcPage() {
  // 화면 아래 FAQ 섹션과 같은 문답으로 FAQ 리치 결과용 구조화 데이터를 만든다.
  const faqJsonLd = faqPageJsonLd(faqs);

  return (
    <div className="space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <header className="relative overflow-hidden rounded-[2rem] border border-zinc-200/70 bg-white p-6 dark:border-zinc-800/70 dark:bg-zinc-900/40 sm:p-8">
        <div aria-hidden className="mesh absolute inset-0 opacity-70" />
        <div className="relative max-w-3xl">
          <Badge tone="brand" className="bg-white/70 backdrop-blur dark:bg-white/10">
            <Calculator className="h-3 w-3" aria-hidden />
            생활 계산기 5종
          </Badge>
          <h1 className="mt-4 text-[26px] font-extrabold leading-tight tracking-tight text-zinc-900 sm:text-[34px] dark:text-white">
            계산 5번이면 <span className="text-gradient">결제·기부 전에 손해를 막습니다</span>
          </h1>
          <p className="mt-3 text-[14px] leading-relaxed text-zinc-600 sm:text-[15px] dark:text-zinc-300">
            마트에서 단위가격을 비교하고, 예적금 세후 이자를 확인하고, 연봉
            실수령액으로 월 현금흐름을 가늠하고, 알바 시급으로 주휴수당까지 계산하세요.
            12월에는 고향사랑기부 세액공제와 답례품까지 챙길 수 있는지 확인해 보세요.
            모두 설치·로그인 없이 이 페이지에서 바로 계산됩니다.
          </p>

          <nav aria-label="계산기 바로가기" className="mt-5 flex flex-wrap gap-2">
            {calculators.map(({ id, title, navLabel, Icon }) => (
              <a
                key={id}
                href={`#${id}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-white/80 px-3.5 py-1.5 text-[12.5px] font-semibold text-zinc-600 backdrop-blur transition hover:border-brand-300 hover:text-brand-700 dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-zinc-300 dark:hover:border-brand-500/40 dark:hover:text-brand-300"
              >
                <Icon className="h-3.5 w-3.5" aria-hidden />
                {navLabel}
              </a>
            ))}
          </nav>

          <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[11.5px] font-semibold text-amber-800 ring-1 ring-inset ring-amber-200/70 dark:bg-amber-500/10 dark:text-amber-200 dark:ring-amber-500/25">
            <BadgeCheck className="h-3 w-3" aria-hidden />
            신규 · 연말정산 고향사랑기부 세액공제·답례품 계산기
          </p>
        </div>
      </header>

      <AdSlot />

      {calculators.map(({ id, number, title, subtitle, description, Icon, accent, Component }) => (
        <section
          key={id}
          id={id}
          className="scroll-mt-24 rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-[var(--shadow-card)] dark:border-zinc-800/80 dark:bg-zinc-900/50 sm:p-7"
        >
          <div className="flex flex-wrap items-start gap-3">
            <span
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ring-1 ring-inset ${accentBox[accent]}`}
            >
              <Icon className="h-5 w-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-[10.5px] font-bold tabular-nums text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                  {number}
                </span>
                <h2 className="text-[19px] font-extrabold tracking-tight text-zinc-900 dark:text-white">
                  {title}
                </h2>
              </div>
              <p className="mt-0.5 text-[12.5px] font-medium text-zinc-500 dark:text-zinc-400">
                {subtitle}
              </p>
            </div>
          </div>

          <p className="mt-3 max-w-3xl text-[13px] leading-relaxed text-zinc-500 dark:text-zinc-400">
            {description}
          </p>

          <div className="mt-5">
            <Component />
          </div>
        </section>
      ))}

      <section aria-labelledby="faq-title" className="space-y-3">
        <h2
          id="faq-title"
          className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-zinc-900 dark:text-white"
        >
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-300">
            <HelpCircle className="h-4 w-4" aria-hidden />
          </span>
          자주 묻는 질문
        </h2>
        <div className="space-y-2">
          {faqs.map((faq, index) => (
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

      <section className="flex flex-wrap items-center gap-3 rounded-3xl border border-brand-200/60 bg-gradient-to-br from-brand-50 to-teal-50/50 p-5 dark:border-brand-500/20 dark:from-brand-500/10 dark:to-teal-500/5">
        <span className="grid h-10 w-10 place-items-center rounded-2xl bg-white text-brand-600 shadow-sm dark:bg-zinc-900 dark:text-brand-300">
          <Sparkles className="h-4 w-4" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] font-bold text-brand-900 dark:text-brand-100">
            계산 결과는 복사·공유해서 바로 쓸 수 있습니다
          </p>
          <p className="mt-0.5 text-[12px] leading-relaxed text-brand-800/70 dark:text-brand-200/70">
            입력값은 브라우저 안에서만 계산되고 서버에 저장되지 않습니다.
          </p>
        </div>
      </section>
    </div>
  );
}
