import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Info,
  Printer,
  Ruler,
  Search,
  Sparkles,
  Wrench,
} from "lucide-react";
import { faqPageJsonLd } from "@/lib/seo";
import {
  MATERIAL_GUIDE,
  MEASURE_STEPS,
  PRINT_SHOPS,
  PRINT_SHOP_DETAILS_VERIFIED_AT,
  PRINT_TIPS,
  STL_IDEAS,
  STL_PLATFORMS,
  THREE_D_VERIFIED_AT,
} from "@/lib/three-d";
import { AdSlot } from "@/components/ads/AdSlot";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

/**
 * `/3d` — 무료 3D 도안(STL) 찾기와 출력 대행 연결.
 *
 * 흐름은 네 단계다: 도안 검색 → 실속템별 검색어 → 사이즈 재기 → 1개부터 되는
 * 대행 업체 비교. 3D프린터가 있는 사람과 없는 사람 모두가 첫 화면에서 자기
 * 다음 행동을 찾을 수 있게 두었다.
 *
 * 링크는 `lib/three-d.ts` 의 확인일(2026-12-11, 첫 확인 2026-12-01) 기준이며,
 * 확인하지 못한 사이트는 넣지 않았다. 외부 링크는 새 탭으로 열고 `nofollow` 를
 * 붙인다. 출력 대행 업체의 요금·납기는 링크와 따로 확인한 날을 화면에 적는다.
 */

export const metadata: Metadata = {
  title: "3D 도안(STL) 무료로 찾고 1개부터 출력 대행 맡기기",
  description:
    "정수기 물받이·세제 받침·수세미 트레이 같은 생활 실속템을 무료 3D 도안으로 찾아 국내 출력 대행으로 1개만 뽑는 방법. 실제 검색 링크, 사이즈 재는 법, PETG·PLA 소재 선택, 예상 비용까지 정리했습니다.",
  alternates: { canonical: "/3d" },
  openGraph: {
    url: "/3d",
    title: "3D 도안(STL) 무료로 찾고 1개부터 출력 대행 맡기기",
    description:
      "생활 실속템 무료 3D 도안 검색 링크와 국내 출력 대행 비교, 소재·사이즈 가이드.",
  },
};

const faqs = [
  {
    q: "3D프린터가 없어도 만들 수 있나요?",
    a: "네. 무료 도안 사이트에서 STL 파일을 받아 국내 출력 대행 사이트에 올리면 됩니다. 파일을 올리는 순간 자동 견적이 나오고, 결제하면 택배로 받습니다. 물받이처럼 작은 물건은 대략 2,000~5,000원대에 배송비 3,700원 정도가 붙습니다.",
  },
  {
    q: "물받이는 어떤 소재로 뽑아야 하나요?",
    a: "물이 닿는 물건은 PETG를 권합니다. PLA는 가장 싸지만 뜨거운 물에 휘고 층 사이로 물이 스며들 수 있습니다. ABS는 강하지만 냄새와 수축이 있어 대행 업체에 맡기는 편이 낫습니다.",
  },
  {
    q: "도안 크기가 우리 집 정수기와 맞을까요?",
    a: "도안마다 치수가 적혀 있으니, 받침이 들어갈 자리의 안쪽 폭·깊이·높이를 먼저 mm로 재 두세요. 끼우는 구조는 5mm 정도 여유를 두고, 출력물이 도안보다 0.2~0.4mm 크게 나온다는 점도 감안합니다.",
  },
  {
    q: "무료 도안으로 만든 물건을 팔아도 되나요?",
    a: "도안마다 라이선스가 다릅니다. 대부분 개인 사용은 무료지만 판매는 별도 허가가 필요합니다. Thingiverse·MakerWorld의 모델 페이지에 표시된 라이선스를 먼저 확인하세요.",
  },
] as const;

export default function ThreeDPage() {
  const faqJsonLd = faqPageJsonLd(faqs.map((faq) => ({ ...faq })));
  const updatedLabel = THREE_D_VERIFIED_AT.replaceAll("-", ".");
  const shopDetailsLabel = PRINT_SHOP_DETAILS_VERIFIED_AT.replaceAll("-", ".");

  return (
    <div className="space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* ── 상단 ─────────────────────────────────────────────────── */}
      <header className="relative overflow-hidden rounded-[2rem] border border-zinc-200/70 bg-white p-5 dark:border-zinc-800/70 dark:bg-zinc-900/40 sm:p-7">
        <div aria-hidden className="mesh absolute inset-0 opacity-70" />
        <div className="relative max-w-3xl">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone="brand" className="bg-white/70 backdrop-blur dark:bg-white/10">
              <Printer className="h-3 w-3" aria-hidden />
              3D 도안 · 출력 대행
            </Badge>
            <span className="text-[11px] font-semibold text-zinc-400 dark:text-zinc-500">
              {updatedLabel} 확인
            </span>
          </div>

          <h1 className="mt-3 text-[24px] font-extrabold leading-[1.25] tracking-tight text-zinc-900 sm:text-[32px] dark:text-white">
            정수기 물받이 1만5천원,
            <br />
            <span className="text-gradient">도안 뽑아 3천원대</span>로
          </h1>
          <p className="mt-2 text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-300">
            무료 도안(STL)을 찾아 국내 출력 대행에 1개만 맡기는 방법입니다.
            3D프린터가 없어도 파일만 올리면 견적·결제·택배까지 끝납니다.
          </p>

          <dl className="mt-4 flex flex-wrap gap-1.5 text-[11.5px] font-bold">
            {[
              { label: "무료 도안", value: `${STL_PLATFORMS.length}곳` },
              { label: "실속템 도안", value: `${STL_IDEAS.length}종` },
              { label: "출력 대행", value: `${PRINT_SHOPS.length}곳` },
            ].map((chip) => (
              <div
                key={chip.label}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-zinc-600 ring-1 ring-inset ring-white/70 backdrop-blur dark:bg-white/10 dark:text-zinc-300 dark:ring-white/10"
              >
                <dt className="text-zinc-400 dark:text-zinc-500">{chip.label}</dt>
                <dd className="tabular-nums">{chip.value}</dd>
              </div>
            ))}
            <Link
              href="/deals"
              className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-3 py-1.5 text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100"
            >
              사서 쓰는 게 나은지 비교
              <ArrowRight className="h-3 w-3" aria-hidden />
            </Link>
          </dl>
        </div>
      </header>

      <AdSlot />

      {/* ── 1. 무료 도안 플랫폼 ─────────────────────────────────────── */}
      <section aria-labelledby="platforms-title" className="space-y-3">
        <div>
          <h2
            id="platforms-title"
            className="flex items-center gap-2 text-[16px] font-extrabold tracking-tight text-zinc-900 dark:text-white"
          >
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-300">
              <Search className="h-4 w-4" aria-hidden />
            </span>
            1. 무료 도안(STL)부터 찾기
          </h2>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
            검색은 <strong className="font-semibold text-zinc-700 dark:text-zinc-200">영어</strong>가
            훨씬 잘 잡힙니다. “물받이” 대신 <code className="rounded bg-zinc-100 px-1 text-[11.5px] dark:bg-zinc-800">drip tray</code>{" "}
            처럼 넣으세요.
          </p>
        </div>

        <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {STL_PLATFORMS.map((platform) => (
            <li key={platform.id}>
              <a
                href={platform.homeUrl}
                target="_blank"
                rel="nofollow noopener noreferrer"
                className="flex h-full flex-col gap-1.5 rounded-2xl border border-zinc-200/80 bg-white p-3.5 shadow-[var(--shadow-card)] transition hover:-translate-y-0.5 hover:border-zinc-300 dark:border-zinc-800/80 dark:bg-zinc-900/50 dark:hover:border-zinc-700"
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="text-[13.5px] font-extrabold text-zinc-900 dark:text-white">
                    {platform.name}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden />
                </span>
                <span className="text-[11.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {platform.note}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* ── 2. 실속템별 검색 링크 ───────────────────────────────────── */}
      <section
        aria-labelledby="ideas-title"
        className="rounded-3xl border border-zinc-200/80 bg-white p-4 shadow-[var(--shadow-card)] dark:border-zinc-800/80 dark:bg-zinc-900/50 sm:p-6"
      >
        <h2
          id="ideas-title"
          className="flex items-center gap-2 text-[16px] font-extrabold tracking-tight text-zinc-900 dark:text-white"
        >
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-300">
            <Sparkles className="h-4 w-4" aria-hidden />
          </span>
          2. 실속템별 도안 검색
        </h2>
        <p className="mt-1.5 text-[12.5px] text-zinc-500 dark:text-zinc-400">
          아래 버튼은 전부 실제 검색 결과로 바로 들어가는 링크입니다({updatedLabel} 확인).
        </p>

        <ul className="mt-3 divide-y divide-zinc-100 dark:divide-zinc-800">
          {STL_IDEAS.map((idea) => (
            <li key={idea.id} className="py-3 first:pt-0 last:pb-0">
              <div className="flex items-start gap-2.5">
                <span aria-hidden className="text-[18px] leading-none">
                  {idea.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h3 className="text-[13.5px] font-extrabold text-zinc-900 dark:text-white">
                      {idea.title}
                    </h3>
                    <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10.5px] font-semibold text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                      {idea.query}
                    </code>
                  </div>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                    {idea.why}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {STL_PLATFORMS.map((platform) => (
                      <a
                        key={platform.id}
                        href={platform.searchUrl(idea.query)}
                        target="_blank"
                        rel="nofollow noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 px-2.5 py-1.5 text-[11.5px] font-bold text-zinc-700 transition hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                      >
                        {platform.name}
                        <ArrowUpRight className="h-3 w-3" aria-hidden />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* ── 3. 사이즈 재기 ─────────────────────────────────────────── */}
      <section aria-labelledby="measure-title" className="space-y-3">
        <h2
          id="measure-title"
          className="flex items-center gap-2 text-[16px] font-extrabold tracking-tight text-zinc-900 dark:text-white"
        >
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-300">
            <Ruler className="h-4 w-4" aria-hidden />
          </span>
          3. 도안 고르기 전에 사이즈부터
        </h2>
        <ol className="grid gap-2.5 sm:grid-cols-3">
          {MEASURE_STEPS.map((step, index) => (
            <li
              key={step.title}
              className="rounded-2xl border border-zinc-200/80 bg-white p-3.5 dark:border-zinc-800/80 dark:bg-zinc-900/50"
            >
              <span className="inline-flex items-center gap-1.5 text-[12px] font-extrabold text-brand-700 dark:text-brand-300">
                <span className="grid h-5 w-5 place-items-center rounded-md bg-brand-500 text-[10.5px] text-white tabular-nums">
                  {index + 1}
                </span>
                {step.title}
              </span>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-zinc-600 dark:text-zinc-300">
                {step.detail}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* ── 4. 출력 대행 비교 ──────────────────────────────────────── */}
      <section aria-labelledby="shops-title" className="space-y-3">
        <div>
          <h2
            id="shops-title"
            className="flex items-center gap-2 text-[16px] font-extrabold tracking-tight text-zinc-900 dark:text-white"
          >
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-300">
              <Wrench className="h-4 w-4" aria-hidden />
            </span>
            4. 3D프린터가 없으면, 출력 대행
          </h2>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
            파일만 올려 견적·택배 주문이 되는 곳만 골랐습니다. 요금·최소 주문 금액·
            납기는 {shopDetailsLabel} 기준이며, 주문 전에 견적 화면에서 다시
            확인하세요.
          </p>
        </div>

        <ul className="grid gap-2.5 sm:grid-cols-2">
          {PRINT_SHOPS.map((shop) => (
            <li key={shop.id}>
              <article className="flex h-full flex-col rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[var(--shadow-card)] dark:border-zinc-800/80 dark:bg-zinc-900/50">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-[14px] font-extrabold text-zinc-900 dark:text-white">
                      {shop.name}
                    </h3>
                    <p className="mt-0.5 text-[11px] font-semibold text-zinc-400">
                      {shop.method}
                    </p>
                  </div>
                  <a
                    href={shop.url}
                    target="_blank"
                    rel="nofollow noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-zinc-900 px-2.5 py-1.5 text-[11.5px] font-bold text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100"
                  >
                    견적
                    <ArrowUpRight className="h-3 w-3" aria-hidden />
                  </a>
                </div>

                <dl className="mt-2.5 space-y-1 text-[11.5px] leading-relaxed">
                  {[
                    { term: "주문", value: shop.orderFlow },
                    { term: "최소", value: shop.minimum },
                    { term: "배송", value: shop.shipping },
                    { term: "납기", value: shop.leadTime },
                  ].map((row) => (
                    <div key={row.term} className="flex gap-2">
                      <dt className="w-8 shrink-0 font-bold text-zinc-400">
                        {row.term}
                      </dt>
                      <dd className="min-w-0 flex-1 text-zinc-600 dark:text-zinc-300">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <p className="mt-2.5 rounded-xl bg-brand-50/80 px-2.5 py-2 text-[11.5px] font-semibold text-brand-800 dark:bg-brand-500/10 dark:text-brand-200">
                  {shop.bestFor}
                </p>
                <p className="mt-2 flex gap-1.5 text-[11px] leading-relaxed text-amber-800/90 dark:text-amber-200/90">
                  <Info className="mt-0.5 h-3 w-3 shrink-0" aria-hidden />
                  <span>{shop.caution}</span>
                </p>
              </article>
            </li>
          ))}
        </ul>
      </section>

      {/* ── 5. 소재 ───────────────────────────────────────────────── */}
      <section
        aria-labelledby="material-title"
        className="rounded-3xl border border-zinc-200/80 bg-white p-4 shadow-[var(--shadow-card)] dark:border-zinc-800/80 dark:bg-zinc-900/50 sm:p-6"
      >
        <h2
          id="material-title"
          className="text-[16px] font-extrabold tracking-tight text-zinc-900 dark:text-white"
        >
          5. 물이 닿는 물건은 소재가 절반
        </h2>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
          같은 도안이라도 PLA로 뽑으면 뜨거운 물에 휘고, PETG로 뽑으면 오래 씁니다.
          주문할 때 소재를 꼭 확인하세요.
        </p>

        {/* 모바일: 카드로 — 표를 가로로 밀지 않아도 되게 */}
        <ul className="mt-3 grid gap-2 sm:hidden">
          {MATERIAL_GUIDE.map((entry) => (
            <li
              key={entry.name}
              className="rounded-2xl border border-zinc-200/80 bg-zinc-50/60 p-3 dark:border-zinc-800 dark:bg-zinc-800/30"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-extrabold text-zinc-900 dark:text-white">
                  {entry.name}
                </span>
                <span
                  className={cn(
                    "inline-flex rounded-md px-1.5 py-0.5 text-[10.5px] font-extrabold",
                    entry.water === "추천"
                      ? "bg-brand-500/10 text-brand-700 dark:text-brand-300"
                      : entry.water === "보통"
                        ? "bg-zinc-200/70 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-200"
                        : "bg-rose-500/10 text-rose-600 dark:text-rose-300",
                  )}
                >
                  물 {entry.water}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                내열 {entry.heat} · {entry.price}
              </p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-zinc-600 dark:text-zinc-300">
                {entry.comment}
              </p>
            </li>
          ))}
        </ul>

        <div className="mt-3 hidden overflow-x-auto sm:block">
          <table className="w-full min-w-[520px] border-collapse text-[12px]">
            <caption className="sr-only">물이 닿는 물건의 소재별 비교</caption>
            <thead>
              <tr className="border-b border-zinc-200/80 text-[11px] text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                <th scope="col" className="px-2 py-2 text-left font-semibold">
                  소재
                </th>
                <th scope="col" className="px-2 py-2 text-left font-semibold">
                  물 접촉
                </th>
                <th scope="col" className="px-2 py-2 text-left font-semibold">
                  내열
                </th>
                <th scope="col" className="px-2 py-2 text-left font-semibold">
                  가격
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {MATERIAL_GUIDE.map((entry) => (
                <tr key={entry.name} className="align-top">
                  <th scope="row" className="px-2 py-2.5 text-left">
                    <span className="block text-[12.5px] font-extrabold text-zinc-900 dark:text-white">
                      {entry.name}
                    </span>
                    <span className="mt-0.5 block text-[11px] font-normal leading-relaxed text-zinc-500 dark:text-zinc-400">
                      {entry.comment}
                    </span>
                  </th>
                  <td className="px-2 py-2.5">
                    <span
                      className={cn(
                        "inline-flex rounded-md px-1.5 py-0.5 text-[10.5px] font-extrabold",
                        entry.water === "추천"
                          ? "bg-brand-500/10 text-brand-700 dark:text-brand-300"
                          : entry.water === "보통"
                            ? "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                            : "bg-rose-500/10 text-rose-600 dark:text-rose-300",
                      )}
                    >
                      {entry.water}
                    </span>
                  </td>
                  <td className="px-2 py-2.5 text-[11.5px] text-zinc-600 dark:text-zinc-300">
                    {entry.heat}
                  </td>
                  <td className="px-2 py-2.5 text-[11.5px] text-zinc-600 dark:text-zinc-300">
                    {entry.price}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── 6. 예상 비용 ──────────────────────────────────────────── */}
      <section
        aria-labelledby="cost-title"
        className="rounded-3xl border border-zinc-200/80 bg-white p-4 shadow-[var(--shadow-card)] dark:border-zinc-800/80 dark:bg-zinc-900/50 sm:p-6"
      >
        <h2
          id="cost-title"
          className="text-[16px] font-extrabold tracking-tight text-zinc-900 dark:text-white"
        >
          6. 대략 얼마 나올까
        </h2>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
          원클릭 팩토리가 공개한 요율(재료 1g당 58원 + 기계 시간 10분당 62원, 최소
          1,000원)과 예시로 계산한 값입니다. 도안·채움률에 따라 달라지니, 파일을
          올려 나온 견적을 기준으로 보세요.
        </p>

        <ul className="mt-3 grid gap-2 sm:grid-cols-3">
          {[
            { label: "작은 컵홀더 (25g)", value: "약 1,800원" },
            { label: "정수기 물받이 (50g 안팎)", value: "약 2,500~4,500원" },
            { label: "큰 수납 트레이 (80g)", value: "약 5,600원" },
          ].map((row) => (
            <li
              key={row.label}
              className="rounded-2xl bg-zinc-50/80 p-3 ring-1 ring-inset ring-zinc-200/70 dark:bg-zinc-800/40 dark:ring-zinc-800"
            >
              <p className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                {row.label}
              </p>
              <p className="mt-0.5 text-[15px] font-extrabold tabular-nums text-zinc-900 dark:text-white">
                {row.value}
              </p>
            </li>
          ))}
        </ul>

        <p className="mt-3 rounded-xl border border-amber-300/60 bg-amber-50/70 px-3 py-2 text-[11.5px] leading-relaxed text-amber-900 dark:border-amber-400/25 dark:bg-amber-400/10 dark:text-amber-200">
          <strong className="font-bold">배송비 별도</strong> · 택배 3,700원이
          붙습니다. 그리고 크렐로처럼 최소 주문 금액(PLA FDM 기준 2만~3만원)이
          있는 곳에 작은 물건 하나를 맡기면, 물건값보다 최소 금액이 더 큽니다.
          소형 1개는 자동 견적 업체가 유리합니다.
        </p>
      </section>

      {/* ── 출력 팁 ───────────────────────────────────────────────── */}
      <section
        aria-labelledby="tips-title"
        className="rounded-3xl border border-zinc-200/80 bg-white p-4 shadow-[var(--shadow-card)] dark:border-zinc-800/80 dark:bg-zinc-900/50 sm:p-6"
      >
        <h2
          id="tips-title"
          className="text-[16px] font-extrabold tracking-tight text-zinc-900 dark:text-white"
        >
          출력·사용 팁
        </h2>
        <ul className="mt-2.5 space-y-2">
          {PRINT_TIPS.map((tip) => (
            <li key={tip} className="flex gap-2 text-[12px] leading-relaxed text-zinc-600 dark:text-zinc-300">
              <Check
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-500"
                aria-hidden
              />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────────── */}
      <section aria-labelledby="faq-title" className="space-y-2.5">
        <h2
          id="faq-title"
          className="text-[16px] font-extrabold tracking-tight text-zinc-900 dark:text-white"
        >
          자주 묻는 질문
        </h2>
        <dl className="divide-y divide-zinc-200/70 overflow-hidden rounded-2xl border border-zinc-200/80 bg-white dark:divide-zinc-800 dark:border-zinc-800/80 dark:bg-zinc-900/50">
          {faqs.map((faq) => (
            <div key={faq.q} className="px-4 py-3">
              <dt className="text-[12.5px] font-bold text-zinc-900 dark:text-white">
                {faq.q}
              </dt>
              <dd className="mt-1 text-[12px] leading-relaxed text-zinc-600 dark:text-zinc-300">
                {faq.a}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="text-[11px] leading-relaxed text-zinc-400 dark:text-zinc-500">
        링크와 검색 결과는 {updatedLabel}에 직접 접속해 확인했고, 출력 대행
        업체의 요금·납기는 {shopDetailsLabel}에 확인한 값입니다. 사이트 사정으로
        주소나 요금이 바뀔 수 있으니, 주문 직전에 견적 화면에서 한 번 더
        확인하세요. 이 페이지는 어떤 업체와도 제휴 관계가 없습니다.
      </p>
    </div>
  );
}
