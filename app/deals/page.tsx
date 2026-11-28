import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ClipboardCheck, Sparkles, Tag } from "lucide-react";
import { dealsData } from "@/lib/data";
import { decimal } from "@/lib/format";
import ChecklistGroup from "@/components/deals/ChecklistGroup";
import { Badge } from "@/components/ui/Badge";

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

  // 단위가 다른 상품(예: 100ml vs 1개)은 단위가격을 직접 비교할 수 없다.
  // 항목이 가장 많은 단위를 기준으로만 최저가를 계산한다.
  const unitGroups = new Map<string, typeof examples>();
  for (const example of examples) {
    unitGroups.set(example.unit, [
      ...(unitGroups.get(example.unit) ?? []),
      example,
    ]);
  }
  const compareGroup = [...unitGroups.values()].sort(
    (a, b) => b.length - a.length,
  )[0] ?? [];
  const cheapest = [...compareGroup].sort(
    (a, b) => a.unitPrice - b.unitPrice,
  )[0];

  return (
    <div className="space-y-8">
      <header className="relative overflow-hidden rounded-[2rem] border border-zinc-200/70 bg-white p-6 dark:border-zinc-800/70 dark:bg-zinc-900/40 sm:p-8">
        <div aria-hidden className="mesh absolute inset-0 opacity-70" />
        <div className="relative max-w-3xl">
          <Badge tone="amber" className="bg-white/70 backdrop-blur dark:bg-white/10">
            <Tag className="h-3 w-3" aria-hidden />
            핫딜 · 생필품
          </Badge>
          <h1 className="mt-4 text-[26px] font-extrabold leading-tight tracking-tight text-zinc-900 sm:text-[34px] dark:text-white">
            싸게 사는 것보다,{" "}
            <span className="text-gradient">손해 안 보는 게 먼저</span>입니다
          </h1>
          <p className="mt-3 text-[14px] leading-relaxed text-zinc-600 sm:text-[15px] dark:text-zinc-300">
            {dealsData.intro}
          </p>
        </div>
      </header>

      <section aria-labelledby="checklist-title" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2
              id="checklist-title"
              className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-zinc-900 dark:text-white"
            >
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <ClipboardCheck className="h-4 w-4" aria-hidden />
              </span>
              결제 전 4단계 체크리스트
            </h2>
            <p className="mt-1.5 text-[12.5px] text-zinc-500 dark:text-zinc-400">
              항목을 눌러 직접 체크해 보세요. 이 화면에서만 표시됩니다.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {dealsData.groups.map((group, index) => (
            <ChecklistGroup
              key={group.id}
              index={index + 1}
              title={group.title}
              description={group.description}
              items={group.items}
              href={group.id === "unit-price" ? "/calc#unit-price" : undefined}
              hrefLabel={
                group.id === "unit-price" ? "단위가격 계산기로 계산하기" : undefined
              }
            />
          ))}
        </div>
      </section>

      <section
        aria-labelledby="example-title"
        className="rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-[var(--shadow-card)] dark:border-zinc-800/80 dark:bg-zinc-900/50 sm:p-7"
      >
        <h2
          id="example-title"
          className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-zinc-900 dark:text-white"
        >
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
            <Sparkles className="h-4 w-4" aria-hidden />
          </span>
          계산 예시: 같은 세제, 다른 용량
        </h2>
        <p className="mt-1.5 text-[11.5px] text-zinc-400">
          아래 수치는 계산 방법을 보여 주기 위한 예시입니다. 실제 판매 가격이
          아닙니다.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[440px] text-[13px]">
            <caption className="sr-only">용량별 단위가격 비교 예시</caption>
            <thead className="text-[11px] text-zinc-500 dark:text-zinc-400">
              <tr className="border-b border-zinc-200/80 dark:border-zinc-800">
                <th scope="col" className="px-3 py-2.5 text-left font-semibold">
                  상품
                </th>
                <th scope="col" className="px-3 py-2.5 text-right font-semibold">
                  가격
                </th>
                <th scope="col" className="px-3 py-2.5 text-right font-semibold">
                  단위가격
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {examples.map((example) => {
                const isCheapest =
                  compareGroup.length > 1 &&
                  example.unit === cheapest.unit &&
                  example.label === cheapest.label;
                return (
                  <tr
                    key={example.label}
                    className={
                      isCheapest
                        ? "bg-brand-50/60 dark:bg-brand-500/10"
                        : undefined
                    }
                  >
                    <td className="px-3 py-2.5 text-zinc-700 dark:text-zinc-200">
                      <span className="flex items-center gap-2">
                        {example.label}
                        {isCheapest ? (
                          <Badge tone="brand">최저</Badge>
                        ) : null}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-zinc-600 dark:text-zinc-300">
                      {example.price.toLocaleString("ko-KR")}원
                    </td>
                    <td className="px-3 py-2.5 text-right font-bold tabular-nums text-zinc-900 dark:text-white">
                      {decimal(example.unitPrice, example.unit === "개" ? 0 : 1)}원
                      <span className="ml-1 text-[10.5px] font-normal text-zinc-400">
                        /{example.label100}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="mt-3 text-[12.5px] leading-relaxed text-zinc-600 dark:text-zinc-300">
          단위가 다르면(100ml vs 1개) 단위가격을 직접 비교할 수 없어, 항목이 가장
          많은 기준으로만 최저가를 표시했습니다. 같은{" "}
          {cheapest.label100} 기준으로는{" "}
          <strong className="font-bold text-brand-700 dark:text-brand-300">
            {cheapest.label}
          </strong>
          가 가장 저렴합니다. 다만 소비 속도보다 많은 양을 사면 남겨서 버리게 되니,
          유통기한 안에 다 쓸 수 있는지도 함께 보세요.
        </p>
      </section>

      <section className="rounded-3xl border border-zinc-200/80 bg-white p-5 text-[12.5px] leading-relaxed text-zinc-600 dark:border-zinc-800/80 dark:bg-zinc-900/50 dark:text-zinc-300">
        <h2 className="text-[14px] font-bold text-zinc-900 dark:text-white">
          이 페이지의 운영 방식
        </h2>
        <p className="mt-2">
          특정 상품의 실시간 최저가를 보장하지는 않습니다. 대신 광고성 문구에 흔들리지
          않고 판단할 수 있도록 점검 항목과 계산 도구를 제공합니다. 가격 비교가
          필요한 순간에는{" "}
          <Link
            href="/calc#unit-price"
            className="inline-flex items-center gap-0.5 font-semibold text-brand-700 hover:underline dark:text-brand-300"
          >
            단위가격 계산기
            <ArrowRight className="h-3 w-3" aria-hidden />
          </Link>
          를 함께 쓰세요.
        </p>
      </section>
    </div>
  );
}
