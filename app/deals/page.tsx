import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  ClipboardCheck,
  Gift,
  Info,
  Printer,
  Sparkles,
  Tag,
} from "lucide-react";
import { dealsData, openQuizzes, quizData } from "@/lib/data";
import { countByCategory } from "@/lib/deals";
import { dayLabel, daysUntil, formatDotDate, todayInKorea } from "@/lib/date";
import { decimal } from "@/lib/format";
import { AdSlot } from "@/components/ads/AdSlot";
import ChecklistGroup from "@/components/deals/ChecklistGroup";
import DealsBoard from "@/components/deals/DealsBoard";
import DealShareButton from "@/components/deals/DealShareButton";
import { Accordion } from "@/components/ui/Accordion";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

/**
 * `/deals` — SNS 프로필 링크에서 넘어온 사람을 위한 핫딜 큐레이션.
 *
 * 2026-12-01 개편: 첫 화면에서 바로 딜 카드가 보이도록 상단을 한 덩어리 줄이고,
 * 기본 노출은 6장(DealsBoard)으로 제한했다. 결제 전 점검표·단위가격 예시·
 * 마감 임박 혜택·운영 방식은 아코디언으로 접어 두고 필요할 때만 펼친다.
 * 쿠팡 파트너스 대가성 문구는 카드 바로 위에 한 줄로 유지한다(DealsBoard).
 *
 * 링크 카드는 전부 `/go/deal-<id>` 를 거쳐 클릭이 집계되고, 제휴 링크가
 * 채워지는 순간 같은 카드가 수익 링크로 바뀐다.
 */

export const revalidate = 600;

export const metadata: Metadata = {
  title: "핫딜 큐레이션 — 생활 필수템 사는 기준과 최저가 확인",
  description:
    "생필품·식품·가전·무료 혜택을 '지금 살 기준가'와 함께 모은 큐레이션. 카테고리 필터와 검색으로 고르고, 결제 전 4단계 점검표로 손해를 막으세요.",
  alternates: { canonical: "/deals" },
  openGraph: {
    url: "/deals",
    title: "핫딜 큐레이션 — 생활 필수템 사는 기준과 최저가 확인",
    description:
      "생필품·식품·가전·무료 혜택을 기준가와 함께 모은 큐레이션과 결제 전 4단계 점검표.",
  },
};

export default function DealsPage() {
  const curated = dealsData.curated;
  const items = curated.items;
  const categoryCounts = countByCategory(items);
  const today = todayInKorea();
  const freeOpen = openQuizzes(quizData.items, today);
  const urgentFree = freeOpen.slice(0, 3);
  const updatedLabel = curated.updatedAt.slice(5).replace("-", ".");
  const pricedCount = items.filter((item) => item.price !== null).length;

  const examples = dealsData.examples.map((example) => ({
    ...example,
    unitLabel: example.unit === "개" ? "1개당" : `100${example.unit}당`,
    unitPrice:
      example.unit === "개"
        ? example.price / example.amount
        : (example.price / example.amount) * 100,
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
  const compareGroup =
    [...unitGroups.values()].sort((a, b) => b.length - a.length)[0] ?? [];
  const cheapest = [...compareGroup].sort(
    (a, b) => a.unitPrice - b.unitPrice,
  )[0];

  return (
    <div className="space-y-5">
      {/* ── SNS 프로필처럼 보이는 상단 (컴팩트) ─────────────────────── */}
      <header className="relative overflow-hidden rounded-[1.6rem] border border-zinc-200/70 bg-white p-4 dark:border-zinc-800/70 dark:bg-zinc-900/40 sm:p-5">
        <div aria-hidden className="mesh absolute inset-0 opacity-70" />
        <div className="relative">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden
              className="grid h-11 w-11 shrink-0 place-items-center rounded-[0.9rem] bg-gradient-to-br from-brand-400 via-brand-500 to-teal-500 text-white shadow-[var(--shadow-glow)]"
            >
              <Tag className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[14px] font-extrabold tracking-tight text-zinc-900 dark:text-white">
                  실속허브 딜
                </span>
                <Badge
                  tone="brand"
                  className="bg-white/70 px-2 py-0.5 backdrop-blur dark:bg-white/10"
                >
                  <Sparkles className="h-3 w-3" aria-hidden />
                  {updatedLabel} 업데이트
                </Badge>
                <span className="text-[10.5px] font-semibold text-zinc-400 dark:text-zinc-500">
                  가격 확인 {pricedCount}건
                </span>
              </div>
              <p className="mt-0.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                silssok.vercel.app · 생활 필수템 큐레이션
              </p>
            </div>
            <DealShareButton />
          </div>

          <h1 className="mt-3 text-[20px] font-extrabold leading-tight tracking-tight text-zinc-900 sm:text-[25px] dark:text-white">
            살까 말까 고민될 때,{" "}
            <span className="text-gradient">기준가부터</span> 보세요
          </h1>
          <p className="mt-1.5 line-clamp-2 max-w-2xl text-[12px] leading-relaxed text-zinc-600 sm:text-[12.5px] dark:text-zinc-300">
            {dealsData.intro}
          </p>

          <dl className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-bold">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 text-zinc-600 ring-1 ring-inset ring-white/70 backdrop-blur dark:bg-white/10 dark:text-zinc-300 dark:ring-white/10">
              <dt className="text-zinc-400 dark:text-zinc-500">큐레이션</dt>
              <dd className="tabular-nums">{items.length}개</dd>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 text-zinc-600 ring-1 ring-inset ring-white/70 backdrop-blur dark:bg-white/10 dark:text-zinc-300 dark:ring-white/10">
              <dt className="text-zinc-400 dark:text-zinc-500">무료 혜택</dt>
              <dd className="tabular-nums">
                {categoryCounts["무료혜택/앱테크"]}개
              </dd>
            </div>
            <Link
              href="/quiz"
              className="inline-flex items-center gap-1 rounded-full bg-zinc-900 px-2.5 py-1 text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100"
            >
              오늘 응모 {freeOpen.length}건
              <ArrowRight className="h-3 w-3" aria-hidden />
            </Link>
            <Link
              href="/3d"
              className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2.5 py-1 text-brand-700 ring-1 ring-inset ring-brand-200/80 transition hover:bg-white dark:bg-brand-500/10 dark:text-brand-200 dark:ring-brand-500/25"
            >
              <Printer className="h-3 w-3" aria-hidden />
              3D 도안으로 직접 뽑기
            </Link>
          </dl>
        </div>
      </header>

      <AdSlot />

      {/* ── 카드 보드 (필터·검색·정렬 + 대가성 고지, 기본 6장) ────────── */}
      <DealsBoard
        items={items}
        disclosure={curated.disclosure}
        updatedAt={curated.updatedAt}
      />

      {/* ── 접어 두는 참고 자료 ─────────────────────────────────────── */}
      <div className="space-y-2">
        {/* 결제 전 점검표 + 단위가격 예시 */}
        <Accordion
          title="구매 전 체크리스트 & 단위가격 가이드 보기"
          icon={
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <ClipboardCheck className="h-3.5 w-3.5" aria-hidden />
            </span>
          }
          className="rounded-2xl bg-white dark:bg-zinc-900/50"
        >
          <p className="text-[12px] leading-relaxed text-zinc-500 dark:text-zinc-400">
            카드에서 고른 뒤 결제 직전에 한 번만 확인하세요. 체크는 이 화면에서만
            표시됩니다.
          </p>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {dealsData.groups.map((group, index) => (
              <ChecklistGroup
                key={group.id}
                index={index + 1}
                title={group.title}
                description={group.description}
                items={group.items}
                href={group.id === "unit-price" ? "/calc#unit-price" : undefined}
                hrefLabel={
                  group.id === "unit-price"
                    ? "단위가격 계산기로 계산하기"
                    : undefined
                }
              />
            ))}
          </div>

          <div className="mt-4 rounded-2xl border border-zinc-200/80 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/40">
            <h3 className="text-[13px] font-extrabold text-zinc-900 dark:text-white">
              계산 예시: 같은 세제, 다른 용량
            </h3>
            <p className="mt-1 text-[11px] text-zinc-400">
              아래 수치는 계산 방법을 보여 주기 위한 예시입니다. 실제 판매 가격이
              아닙니다.
            </p>

            <div className="mt-2.5 overflow-x-auto">
              <table className="w-full min-w-[420px] text-[12.5px]">
                <caption className="sr-only">용량별 단위가격 비교 예시</caption>
                <thead className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  <tr className="border-b border-zinc-200/80 dark:border-zinc-800">
                    <th scope="col" className="px-2.5 py-2 text-left font-semibold">
                      상품
                    </th>
                    <th scope="col" className="px-2.5 py-2 text-right font-semibold">
                      가격
                    </th>
                    <th scope="col" className="px-2.5 py-2 text-right font-semibold">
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
                        <td className="px-2.5 py-2 text-zinc-700 dark:text-zinc-200">
                          <span className="flex items-center gap-2">
                            {example.label}
                            {isCheapest ? <Badge tone="brand">최저</Badge> : null}
                          </span>
                        </td>
                        <td className="px-2.5 py-2 text-right tabular-nums text-zinc-600 dark:text-zinc-300">
                          {example.price.toLocaleString("ko-KR")}원
                        </td>
                        <td className="px-2.5 py-2 text-right font-bold tabular-nums text-zinc-900 dark:text-white">
                          {decimal(example.unitPrice, example.unit === "개" ? 0 : 1)}
                          원
                          <span className="ml-1 text-[10.5px] font-normal text-zinc-400">
                            /{example.unitLabel}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <p className="mt-2 text-[11.5px] leading-relaxed text-zinc-600 dark:text-zinc-300">
              단위가 다르면(100ml vs 1개) 단위가격을 직접 비교할 수 없어, 항목이
              가장 많은 기준으로만 최저가를 표시했습니다. 같은{" "}
              {cheapest.unitLabel} 기준으로는{" "}
              <strong className="font-bold text-brand-700 dark:text-brand-300">
                {cheapest.label}
              </strong>
              가 가장 저렴합니다. 다만 소비 속도보다 많은 양을 사면 남겨서 버리게
              되니, 유통기한 안에 다 쓸 수 있는지도 함께 보세요.
            </p>
          </div>
        </Accordion>

        {/* 오늘 마감이 가까운 무료 혜택 */}
        <Accordion
          title={`오늘 마감이 가까운 무료 혜택 ${urgentFree.length}건 보기`}
          icon={
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-300">
              <Gift className="h-3.5 w-3.5" aria-hidden />
            </span>
          }
          className="rounded-2xl bg-white dark:bg-zinc-900/50"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-[12px] leading-relaxed text-zinc-500 dark:text-zinc-400">
              마감이 가까운 순서입니다. 응모는 1분이면 끝납니다.
            </p>
            <Link
              href="/quiz"
              className="inline-flex shrink-0 items-center gap-1 text-[11.5px] font-bold text-brand-700 hover:underline dark:text-brand-300"
            >
              전체 {freeOpen.length}건
              <ArrowRight className="h-3 w-3" aria-hidden />
            </Link>
          </div>

          {urgentFree.length > 0 ? (
            <ul className="mt-3 grid gap-2 sm:grid-cols-3">
              {urgentFree.map((item) => {
                const dday = dayLabel(daysUntil(item.endDate, today));
                return (
                  <li key={item.id}>
                    <Link
                      href="/quiz"
                      className="flex h-full flex-col gap-1 rounded-xl bg-zinc-50/80 p-2.5 ring-1 ring-inset ring-zinc-200/70 transition hover:bg-zinc-100/80 dark:bg-zinc-800/40 dark:ring-zinc-800 dark:hover:bg-zinc-800/70"
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-[10px] font-bold text-zinc-400">
                          {item.host}
                        </span>
                        <span
                          className={cn(
                            "shrink-0 rounded px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums",
                            dday.tone === "urgent"
                              ? "bg-rose-500 text-white"
                              : "bg-white text-zinc-600 ring-1 ring-inset ring-zinc-200 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-700",
                          )}
                        >
                          {dday.text}
                        </span>
                      </span>
                      <span className="line-clamp-2 text-[11.5px] font-bold leading-snug text-zinc-800 dark:text-zinc-100">
                        {item.title}
                      </span>
                      <span className="mt-auto flex items-center gap-1 text-[10.5px] font-semibold text-brand-700 dark:text-brand-300">
                        <CalendarClock className="h-3 w-3" aria-hidden />
                        {formatDotDate(item.endDate)} 마감 · {item.prize}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-3 text-[12px] text-zinc-500 dark:text-zinc-400">
              지금 마감이 임박한 혜택은 없습니다. /quiz 에서 진행 중인 응모를
              확인하세요.
            </p>
          )}
        </Accordion>

        {/* 운영 방식·대가성 고지 */}
        <Accordion
          title="이 페이지의 운영 방식 · 대가성 안내"
          icon={
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-300">
              <Info className="h-3.5 w-3.5" aria-hidden />
            </span>
          }
          className="rounded-2xl bg-white dark:bg-zinc-900/50"
        >
          <div className="space-y-2 text-[12px] leading-relaxed text-zinc-600 dark:text-zinc-300">
            <p>
              카드의 ‘사는 기준’은 단위가격·용량·인증 표시를 기준으로 정리한 구매
              판단 기준입니다. 특정 상품의 실시간 최저가를 보장하지 않으며, 확인한
              가격과 할인율만 카드에 표시합니다. 결제 전에는 판매 페이지의 실제
              가격과 배송비를 한 번 더 확인하세요.
            </p>
            <p className="flex flex-wrap items-center gap-1">
              가격 비교가 필요한 순간에는
              <Link
                href="/calc#unit-price"
                className="inline-flex items-center gap-0.5 font-semibold text-brand-700 hover:underline dark:text-brand-300"
              >
                단위가격 계산기
                <ArrowRight className="h-3 w-3" aria-hidden />
              </Link>
              를, 새로 사기 전에 직접 만들어 쓸 수 있는 물건은
              <Link
                href="/3d"
                className="inline-flex items-center gap-0.5 font-semibold text-brand-700 hover:underline dark:text-brand-300"
              >
                3D 도안·출력 대행
                <ArrowUpRight className="h-3 w-3" aria-hidden />
              </Link>
              을 함께 보세요.
            </p>
            <p
              role="note"
              className="rounded-xl border border-amber-300/60 bg-amber-50/70 px-3 py-2 text-[11.5px] text-amber-900 dark:border-amber-400/25 dark:bg-amber-400/10 dark:text-amber-200"
            >
              <strong className="font-bold">대가성 안내</strong> ·{" "}
              {curated.disclosure}
            </p>
            {curated.note ? (
              <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
                {curated.note}
              </p>
            ) : null}
          </div>
        </Accordion>
      </div>
    </div>
  );
}
