"use client";

import { useMemo, useState } from "react";
import {
  BadgeCheck,
  ExternalLink,
  Gift,
  HeartHandshake,
  Landmark,
  Receipt,
  Sparkles,
} from "lucide-react";
import { toNumber, won } from "@/lib/format";
import {
  calcHometownDonation,
  HOMETOWN_LIMITS,
  hometownGiftLimit,
} from "@/lib/hometown-tax";
import {
  HOMETOWN_GIFTS_VERIFIED_AT,
  HOMETOWN_GIFT_EXAMPLES,
  HOMETOWN_OFFICIAL_LINKS,
  HOMETOWN_TIPS,
} from "@/lib/hometown-links";
import { cn } from "@/lib/utils";
import { PillTabs } from "@/components/ui/Tabs";
import { SliderField } from "@/components/ui/SliderField";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { ResultActions } from "@/components/ui/ResultActions";

type Area = "normal" | "disaster";

const areaOptions: { value: Area; label: string }[] = [
  { value: "normal", label: "일반 지자체" },
  { value: "disaster", label: "특별재난지역" },
];

const presets = [
  { label: "10만원 추천", value: "100000" },
  { label: "20만원", value: "200000" },
  { label: "50만원", value: "500000" },
];

/**
 * 고향사랑기부제 세액공제·답례품 실속 계산기.
 *
 * 2026년 기부분부터 10만~20만원 구간 공제율이 44%로 올라, 답례품(30%)까지
 * 더하면 20만원까지는 내 돈이 나가지 않는다. 기부금·답례품·낼 소득세를 넣어
 * 실질 부담액과 실속 순이익을 한 화면에서 보여 준다. 계산은 브라우저 안에서만 한다.
 */
export default function HometownDonationCalculator() {
  const [donation, setDonation] = useState("100000");
  const [gift, setGift] = useState("30000");
  const [area, setArea] = useState<Area>("normal");
  const [taxCap, setTaxCap] = useState("");

  const giftLimit = hometownGiftLimit(toNumber(donation));

  /** 기부금을 바꾸면 답례품 값이 한도에 맞춰 있던 경우에만 새 한도로 따라가게 한다. */
  function changeDonation(next: string) {
    const previousLimit = hometownGiftLimit(toNumber(donation));
    const currentGift = toNumber(gift);
    const nextLimit = hometownGiftLimit(toNumber(next));
    setGift(
      String(
        currentGift >= previousLimit
          ? nextLimit
          : Math.min(currentGift, nextLimit),
      ),
    );
    setDonation(next);
  }

  const result = useMemo(
    () =>
      calcHometownDonation({
        donation: toNumber(donation),
        disasterArea: area === "disaster",
        giftValue: toNumber(gift),
        availableTax: taxCap.trim() === "" ? undefined : toNumber(taxCap),
      }),
    [donation, area, gift, taxCap],
  );

  const creditShare =
    result.donation > 0
      ? Math.min(100, (result.credit / result.donation) * 100)
      : 0;
  const profitable = result.netBenefit >= 0;

  const summary = [
    "[실속허브] 고향사랑기부 실속 계산",
    `• 기부금: ${won(result.donation)}${area === "disaster" ? " (특별재난지역)" : ""}`,
    `• 세액공제(지방소득세 포함): ${won(result.credit)} · 공제율 ${result.creditRatePct.toFixed(1)}%`,
    `• 답례품: ${won(result.giftValue)} (한도 ${won(result.giftLimit)})`,
    `• 실질 부담액: ${won(result.netCost)}`,
    `• 실속 순이익(답례품 - 실질 부담): ${profitable ? "+" : "-"}${won(Math.abs(result.netBenefit))}`,
    ...(result.cappedByTax
      ? ["• 낼 소득세 한도 때문에 공제가 일부만 적용됐습니다."]
      : []),
    "※ 2026년 기부분 기준 · 공제는 그해 종합소득산출세액 한도 내에서만 적용됩니다.",
  ].join("\n");

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        {/* 입력 */}
        <div className="space-y-5 rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-4 dark:border-zinc-800 dark:bg-zinc-900/40 sm:p-5">
          <SliderField
            label="기부금"
            value={donation}
            onChange={changeDonation}
            unit="원"
            min={0}
            max={HOMETOWN_LIMITS.annualMax}
            step={10_000}
            hint={`개인 연간 한도 ${won(HOMETOWN_LIMITS.annualMax)}`}
          />

          <div className="flex flex-wrap gap-2">
            {presets.map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => changeDonation(preset.value)}
                className={cn(
                  "rounded-full border px-3 py-1 text-[11.5px] font-semibold transition",
                  donation === preset.value
                    ? "border-brand-500 bg-brand-500 text-white"
                    : "border-zinc-200 bg-white text-zinc-600 hover:border-brand-300 hover:text-brand-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300",
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <SliderField
            label="받는 답례품 가치"
            value={String(Math.min(toNumber(gift), giftLimit) || 0)}
            onChange={setGift}
            unit="원"
            min={0}
            max={giftLimit}
            step={1_000}
            sliderMax={giftLimit}
            hint={`기부금의 30% 한도 = ${won(giftLimit)}`}
          />

          <div className="space-y-2">
            <p className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
              기부 지역
            </p>
            <PillTabs
              options={areaOptions}
              value={area}
              onChange={setArea}
              ariaLabel="기부 지역 구분"
              fullWidth
            />
            <p className="text-[10.5px] leading-relaxed text-zinc-400">
              특별재난지역은 선포일부터 3개월 이내 기부할 때 20만원 초과분
              공제율이 33%로 올라갑니다.
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200/70 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900/60">
            <span className="text-[11.5px] font-semibold text-zinc-600 dark:text-zinc-300">
              올해 공제받을 소득세 (선택)
            </span>
            <div className="relative">
              <input
                inputMode="numeric"
                value={taxCap}
                onChange={(event) => setTaxCap(event.target.value)}
                placeholder="한도 없음"
                aria-label="올해 공제받을 수 있는 종합소득산출세액"
                className="h-9 w-32 rounded-xl border border-zinc-200 bg-white px-2.5 text-right text-[13px] font-bold tabular-nums text-zinc-900 outline-none transition placeholder:font-medium placeholder:text-zinc-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
              />
              <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-medium text-zinc-400">
                원
              </span>
            </div>
          </div>
          <p className="text-[10.5px] leading-relaxed text-zinc-400">
            세액공제는 그해 종합소득산출세액을 한도로 하고 이월되지 않습니다.
            낼 세금이 적으면 공제가 깎입니다. 모르면 비워 두세요.
          </p>
        </div>

        {/* 결과 */}
        <div className="space-y-4">
          <div className="relative overflow-hidden rounded-2xl bg-zinc-900 p-5 text-white shadow-[var(--shadow-card)] dark:bg-zinc-900/90 dark:ring-1 dark:ring-white/10">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-brand-500/40 blur-3xl"
            />
            <div className="relative">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-brand-300">
                <HeartHandshake className="h-3.5 w-3.5" aria-hidden />
                실질 부담액 (기부금 - 세액공제)
              </p>
              <AnimatedNumber
                value={result.netCost}
                format={(value) => won(value)}
                duration={0.45}
                className="mt-1 block text-[32px] font-extrabold leading-tight tracking-tight"
              />
              <p className="mt-1 text-[12.5px] text-zinc-400">
                답례품{" "}
                <span className="font-bold text-white">
                  {won(result.giftValue)}
                </span>
                까지 챙기면 실속 순이익{" "}
                <span
                  className={cn(
                    "font-bold",
                    profitable ? "text-brand-300" : "text-rose-300",
                  )}
                >
                  {profitable ? "+" : "-"}
                  {won(Math.abs(result.netBenefit))}
                </span>
              </p>

              <dl className="mt-4 grid grid-cols-2 gap-2 text-[12px]">
                <div className="rounded-xl bg-white/5 px-3 py-2.5 ring-1 ring-inset ring-white/10">
                  <dt className="flex items-center gap-1 text-[10.5px] text-zinc-400">
                    <Landmark className="h-3 w-3" aria-hidden />
                    세액공제
                  </dt>
                  <dd className="mt-0.5 font-bold tabular-nums">
                    {won(result.credit)}
                  </dd>
                </div>
                <div className="rounded-xl bg-white/5 px-3 py-2.5 ring-1 ring-inset ring-white/10">
                  <dt className="flex items-center gap-1 text-[10.5px] text-zinc-400">
                    <Receipt className="h-3 w-3" aria-hidden />
                    기부금 대비 공제율
                  </dt>
                  <dd className="mt-0.5 font-bold tabular-nums text-brand-300">
                    {result.donation > 0
                      ? `${result.creditRatePct.toFixed(1)}%`
                      : "-"}
                  </dd>
                </div>
                <div className="rounded-xl bg-white/5 px-3 py-2.5 ring-1 ring-inset ring-white/10">
                  <dt className="flex items-center gap-1 text-[10.5px] text-zinc-400">
                    <Gift className="h-3 w-3" aria-hidden />
                    답례품 (30% 한도)
                  </dt>
                  <dd className="mt-0.5 font-bold tabular-nums">
                    {won(result.giftLimit)}
                  </dd>
                </div>
                <div className="rounded-xl bg-white/5 px-3 py-2.5 ring-1 ring-inset ring-white/10">
                  <dt className="flex items-center gap-1 text-[10.5px] text-zinc-400">
                    <Sparkles className="h-3 w-3" aria-hidden />
                    실속 순이익
                  </dt>
                  <dd
                    className={cn(
                      "mt-0.5 font-bold tabular-nums",
                      profitable ? "text-brand-300" : "text-rose-300",
                    )}
                  >
                    {profitable ? "+" : "-"}
                    {won(Math.abs(result.netBenefit))}
                  </dd>
                </div>
              </dl>

              <ResultActions
                text={summary}
                title="고향사랑기부 실속 계산 결과"
                variant="glass"
                className="mt-4"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
            <p className="text-[13px] font-bold text-zinc-800 dark:text-zinc-100">
              기부금은 이렇게 돌아옵니다
            </p>
            <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
              <div
                className="h-full bg-brand-500 transition-all duration-500"
                style={{ width: `${creditShare}%` }}
                aria-hidden
              />
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[11px]">
              <span className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300">
                <span className="h-2 w-2 rounded-full bg-brand-500" aria-hidden />
                세액공제 {won(result.credit)} ({creditShare.toFixed(0)}%)
              </span>
              <span className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300">
                <span className="h-2 w-2 rounded-full bg-zinc-300 dark:bg-zinc-600" aria-hidden />
                내 부담 {won(result.netCost)}
              </span>
            </div>

            <ul className="mt-3 space-y-1 border-t border-zinc-100 pt-3 dark:border-zinc-800">
              {result.bands.map((band) => (
                <li
                  key={band.label}
                  className="flex items-center justify-between gap-2 text-[11.5px] text-zinc-500 dark:text-zinc-400"
                >
                  <span>
                    {band.label}{" "}
                    <span className="tabular-nums text-zinc-400">
                      {won(band.amount)}
                    </span>{" "}
                    × {(band.rate * 100).toFixed(1)}%
                  </span>
                  <span className="font-semibold tabular-nums text-zinc-700 dark:text-zinc-200">
                    {won(band.credit)}
                  </span>
                </li>
              ))}
              {result.bands.length === 0 ? (
                <li className="text-[11.5px] text-zinc-400">
                  기부금을 입력하면 구간별 공제액이 표시됩니다.
                </li>
              ) : null}
            </ul>

            {result.exceedsAnnualLimit ? (
              <p className="mt-3 flex items-start gap-1.5 rounded-xl bg-amber-50 px-3 py-2 text-[11.5px] leading-relaxed text-amber-800 ring-1 ring-inset ring-amber-200/70 dark:bg-amber-500/10 dark:text-amber-200 dark:ring-amber-500/25">
                <BadgeCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                개인 연간 한도는 {won(HOMETOWN_LIMITS.annualMax)}입니다. 한도까지만
                계산했습니다.
              </p>
            ) : null}

            {result.cappedByTax ? (
              <p className="mt-3 flex items-start gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-[11.5px] leading-relaxed text-rose-800 ring-1 ring-inset ring-rose-200/70 dark:bg-rose-500/10 dark:text-rose-200 dark:ring-rose-500/25">
                <BadgeCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                낼 소득세가 모자라 공제가 {won(result.creditBeforeCap - result.credit)}{" "}
                줄었습니다. 공제는 그해 소득세 한도 안에서만 받을 수 있습니다.
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-rose-200/70 bg-rose-50/40 p-4 dark:border-rose-500/20 dark:bg-rose-500/5">
        <p className="flex items-center gap-1.5 text-[13px] font-bold text-rose-900 dark:text-rose-100">
          <Landmark className="h-3.5 w-3.5" aria-hidden />
          기부 전에 고향사랑e음에서 확인할 3가지
        </p>
        <ul className="mt-2.5 space-y-1.5">
          {HOMETOWN_TIPS.map((tip) => (
            <li
              key={tip}
              className="flex gap-1.5 text-[11.5px] leading-relaxed text-rose-900/80 dark:text-rose-100/80"
            >
              <span aria-hidden className="mt-[3px] h-1 w-1 shrink-0 rounded-full bg-rose-400" />
              <span>{tip}</span>
            </li>
          ))}
        </ul>

        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {HOMETOWN_OFFICIAL_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-2 rounded-xl border border-rose-200/70 bg-white px-3 py-2 transition hover:border-rose-400 hover:shadow-sm dark:border-rose-500/25 dark:bg-zinc-900/70"
            >
              <span className="min-w-0">
                <span className="block text-[12px] font-bold text-zinc-800 dark:text-zinc-100">
                  {link.label}
                </span>
                <span className="block truncate text-[10.5px] text-zinc-500 dark:text-zinc-400">
                  {link.description}
                </span>
              </span>
              <ExternalLink
                className="h-3.5 w-3.5 shrink-0 text-zinc-400 transition group-hover:text-rose-600 dark:group-hover:text-rose-300"
                aria-hidden
              />
            </a>
          ))}
        </div>

        <div className="mt-3 border-t border-rose-200/60 pt-3 dark:border-rose-500/20">
          <p className="text-[11.5px] font-semibold text-rose-900 dark:text-rose-100">
            답례품몰에 실제로 올라온 품목{" "}
            <span className="font-medium text-rose-900/60 dark:text-rose-100/60">
              ({HOMETOWN_GIFTS_VERIFIED_AT} 확인)
            </span>
          </p>
          <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
            {HOMETOWN_GIFT_EXAMPLES.map((gift) => (
              <li
                key={gift.name}
                className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 text-[11px] dark:bg-zinc-900/70"
              >
                <span className="min-w-0 truncate text-zinc-700 dark:text-zinc-200">
                  {gift.name}{" "}
                  <span className="text-zinc-400">{gift.region}</span>
                </span>
                <span className="shrink-0 font-bold tabular-nums text-zinc-800 dark:text-zinc-100">
                  {gift.points.toLocaleString("ko-KR")}P
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[10.5px] leading-relaxed text-rose-900/70 dark:text-rose-100/60">
            답례품은 기부금의 30% 한도(포인트) 안에서 고릅니다. 30,000P 품목은
            10만원 기부의 한도와 같은 금액이고, 포인트는 5년간 모아 쓸 수 있어
            남겨 두었다가 큰 품목으로 바꿔도 됩니다.
          </p>
        </div>
      </div>

      <p className="text-[11.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
        2026년 기부분 기준입니다. 10만원까지는 낸 만큼(지방소득세 포함 100%),
        10만~20만원 구간은 44%, 20만원 초과분은 16.5%(특별재난지역 33%)가
        공제됩니다. 답례품은 기부금의 30% 한도로 기부 포인트(유효기간 5년)로
        지급되며, 주민등록상 거주하는 광역·기초자치단체에는 기부할 수 없습니다.
        실제 기부·답례품 선택은{" "}
        <a
          href="https://www.ilovegohyang.go.kr"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-brand-700 underline decoration-brand-300 underline-offset-2 hover:text-brand-800 dark:text-brand-300"
        >
          고향사랑e음
        </a>
        에서 하세요.
      </p>
    </div>
  );
}
