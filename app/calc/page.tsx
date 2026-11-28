import type { Metadata } from "next";
import UnitPriceCalculator from "@/components/calculators/UnitPriceCalculator";
import SavingsCalculator from "@/components/calculators/SavingsCalculator";
import SalaryCalculator from "@/components/calculators/SalaryCalculator";

export const metadata: Metadata = {
  title: "생활 계산기 3종 — 단위가격·예적금·연봉 실수령액",
  description:
    "마트 단위가격 비교, 예적금 세후 이자, 연봉 실수령액을 바로 계산하세요. 회원가입 없이 입력만 하면 즉시 결과가 나오는 무료 생활 계산기입니다.",
  alternates: { canonical: "/calc" },
  openGraph: {
    url: "/calc",
    title: "생활 계산기 3종 — 단위가격·예적금·연봉 실수령액",
    description:
      "단위가격 비교, 예적금 실수령액, 연봉 실수령액을 한 페이지에서 바로 계산합니다.",
  },
};

const calculators = [
  {
    id: "unit-price",
    number: "01",
    title: "단위가격 비교 계산기",
    subtitle: "100g · 100ml · 1개당 얼마인지 바로 비교",
    description:
      "용량이 다른 두 상품은 가격만 보고 비교하면 속기 쉽습니다. 가격과 용량을 넣으면 100g·100ml·1개당 단가로 바꿔 알려주고, 같은 단위끼리 가장 싼 상품을 표시합니다.",
    Component: UnitPriceCalculator,
  },
  {
    id: "savings",
    number: "02",
    title: "예적금 실수령액 계산기",
    subtitle: "세전 이자에서 세금을 뺀 실제 이자",
    description:
      "원금(또는 매월 납입액), 기간, 금리를 넣으면 세전 이자와 이자 과세액, 세후 이자를 함께 보여줍니다. 일반과세 15.4%, 세금우대 9.5%, 비과세를 선택할 수 있습니다.",
    Component: SavingsCalculator,
  },
  {
    id: "salary",
    number: "03",
    title: "연봉 실수령액 간이 계산기",
    subtitle: "4대보험과 소득세를 뺀 월 실수령액",
    description:
      "연봉을 입력하면 근로자 부담 4대보험과 근로소득세(지방소득세 포함)를 개략 계산해 월 실수령액을 보여줍니다. 이직·연봉 협상 전에 월 현금흐름을 가늠할 때 쓰세요.",
    Component: SalaryCalculator,
  },
];

const faqs = [
  {
    q: "계산 결과가 실제 금액과 다른 이유는?",
    a: "세금과 보험료는 소득·가구 구성·금융상품 조건에 따라 달라집니다. 이 사이트의 계산기는 공개된 세율과 요율을 기준으로 한 간이 추정이며, 정확한 금액은 급여명세서나 금융사 안내를 확인하세요.",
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

export default function CalcPage() {
  return (
    <div className="space-y-10">
      <header className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
          생활 계산기
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          계산 3번이면 결제 전에 손해를 막습니다
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          마트에서 단위가격을 비교하고, 예적금 세후 이자를 확인하고, 연봉
          실수령액으로 월 현금흐름을 가늠하세요. 모두 설치·로그인 없이 이 페이지에서
          바로 계산됩니다.
        </p>
        <nav aria-label="계산기 바로가기" className="flex flex-wrap gap-2 pt-1">
          {calculators.map((calc) => (
            <a
              key={calc.id}
              href={`#${calc.id}`}
              className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-emerald-300 hover:text-emerald-700"
            >
              {calc.title}
            </a>
          ))}
        </nav>
      </header>

      {calculators.map(({ id, number, title, subtitle, description, Component }) => (
        <section
          key={id}
          id={id}
          className="scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
        >
          <div className="flex items-start gap-3">
            <span className="mt-0.5 rounded-lg bg-emerald-600 px-2 py-1 text-xs font-bold text-white">
              {number}
            </span>
            <div>
              <h2 className="text-xl font-bold text-slate-900">{title}</h2>
              <p className="text-sm font-medium text-emerald-700">{subtitle}</p>
            </div>
          </div>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600">
            {description}
          </p>
          <div className="mt-5">
            <Component />
          </div>
        </section>
      ))}

      <section aria-labelledby="faq-title" className="space-y-3">
        <h2 id="faq-title" className="text-lg font-bold text-slate-900">
          자주 묻는 질문
        </h2>
        <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
          {faqs.map((faq) => (
            <details key={faq.q} className="group p-4">
              <summary className="cursor-pointer list-none text-sm font-semibold text-slate-800">
                <span className="mr-2 text-emerald-600">Q.</span>
                {faq.q}
              </summary>
              <p className="mt-2 pl-5 text-sm leading-relaxed text-slate-600">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
