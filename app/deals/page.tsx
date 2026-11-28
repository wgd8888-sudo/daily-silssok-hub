import type { Metadata } from "next";
import Link from "next/link";
import { dealsData } from "@/lib/data";
import { decimal } from "@/lib/format";

export const metadata: Metadata = {
  title: "생필품 핫딜 체크리스트 — 결제 전 4단계 점검",
  description:
    "단위가격, 배송비, 쿠폰 중복, 후기 확인까지 — 생필품을 살 때 실제로 돈을 아끼는 체크리스트입니다. 가격표만 보고 손해 보는 경우를 줄여 줍니다.",
  alternates: { canonical: "/deals" },
  openGraph: {
    url: "/deals",
    title: "생필품 핫딜 체크리스트 — 결제 전 4단계 점검",
    description:
      "결제 전에 확인할 단위가격·배송비·쿠폰·후기 점검표와 계산 예시.",
  },
};

export default function DealsPage() {
  const examples = dealsData.examples.map((example) => ({
    ...example,
    unitPrice:
      example.unit === "개"
        ? example.price / example.amount
        : (example.price / example.amount) * 100,
    label100: example.unit === "개" ? "1개당" : `100${example.unit}당`,
  }));

  const cheapest = [...examples].sort((a, b) => a.unitPrice - b.unitPrice)[0];

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
          핫딜 · 생필품
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          싸게 사는 것보다, 손해 안 보는 게 먼저입니다
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
          {dealsData.intro}
        </p>
      </header>

      <section aria-labelledby="checklist-title" className="space-y-4">
        <h2 id="checklist-title" className="text-lg font-bold text-slate-900">
          결제 전 4단계 체크리스트
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {dealsData.groups.map((group) => (
            <article
              key={group.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <h3 className="text-base font-bold text-slate-900">{group.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                {group.description}
              </p>
              <ul className="mt-3 space-y-2 text-sm text-slate-700">
                {group.items.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span
                      aria-hidden
                      className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded border border-slate-300 text-[10px] text-slate-400"
                    >
                      ✓
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              {group.id === "unit-price" ? (
                <Link
                  href="/calc#unit-price"
                  className="mt-3 inline-block text-xs font-bold text-emerald-700 hover:underline"
                >
                  단위가격 계산기로 계산하기 →
                </Link>
              ) : null}
            </article>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="example-title"
        className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
      >
        <h2 id="example-title" className="text-lg font-bold text-slate-900">
          계산 예시: 같은 세제, 다른 용량
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          아래 수치는 계산 방법을 보여 주기 위한 예시입니다. 실제 판매 가격이
          아닙니다.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[440px] text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                <th scope="col" className="px-3 py-2 text-left font-semibold">
                  상품
                </th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">
                  가격
                </th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">
                  단위가격
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {examples.map((example) => (
                <tr key={example.label}>
                  <td className="px-3 py-2 text-slate-700">{example.label}</td>
                  <td className="px-3 py-2 text-right text-slate-700">
                    {example.price.toLocaleString("ko-KR")}원
                  </td>
                  <td className="px-3 py-2 text-right font-semibold text-slate-900">
                    {decimal(example.unitPrice, example.unit === "개" ? 0 : 1)}원
                    <span className="ml-1 text-[11px] font-normal text-slate-500">
                      /{example.label100}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-slate-600">
          같은 단위 기준으로는 <strong className="text-emerald-700">{cheapest.label}</strong>
          가 가장 저렴합니다. 다만 소비 속도보다 많은 양을 사면 남겨서 버리게 되니,
          유통기한 안에 다 쓸 수 있는지도 함께 보세요.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 text-sm leading-relaxed text-slate-600">
        <h2 className="text-base font-bold text-slate-900">이 페이지의 운영 방식</h2>
        <p className="mt-2">
          특정 상품의 실시간 최저가를 보장하지는 않습니다. 대신 광고성 문구에 흔들리지
          않고 판단할 수 있도록 점검 항목과 계산 도구를 제공합니다. 가격 비교가
          필요한 순간에는{" "}
          <Link href="/calc#unit-price" className="font-semibold text-emerald-700 hover:underline">
            단위가격 계산기
          </Link>
          를 함께 쓰세요.
        </p>
      </section>
    </div>
  );
}
