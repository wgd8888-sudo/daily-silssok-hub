"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  BadgeCheck,
  CalendarClock,
  Clock,
  Coins,
  Wallet,
} from "lucide-react";
import { toNumber, won } from "@/lib/format";
import {
  calcPartTimePay,
  calcSalary,
  currentMinimumWage,
  MINIMUM_WAGES,
  WEEKS_PER_MONTH,
} from "@/lib/calculators";
import { cn } from "@/lib/utils";
import { PillTabs } from "@/components/ui/Tabs";
import { SliderField } from "@/components/ui/SliderField";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { ResultActions } from "@/components/ui/ResultActions";

type Year = `${number}`;
type PayView = "gross" | "net";

/** 오래된 연도부터 보여 준다(2026 → 2027). */
const yearOptions = [...MINIMUM_WAGES]
  .sort((a, b) => a.year - b.year)
  .map((wage) => ({
    value: String(wage.year) as Year,
    label: `${wage.year}년`,
  }));

/** 처음 열었을 때는 오늘 기준으로 적용되는 연도를 고른다(2026-12 이면 2026년). */
const initialWage = currentMinimumWage() ?? MINIMUM_WAGES[0];

const viewOptions: { value: PayView; label: string }[] = [
  { value: "gross", label: "세전" },
  { value: "net", label: "세후(간이)" },
];

/**
 * 최저임금 알바 급여·주휴수당 계산기.
 *
 * 아르바이트·단시간 근로자는 "시급 × 시간"만으로는 실제 입금액을 알기 어렵다.
 * 주휴수당이 붙는지, 연장근로가 1.5배로 계산되는지, 이 시급이 올해 최저임금을
 * 넘는지까지 한 화면에서 보여 준다. 모든 계산은 브라우저 안에서만 한다.
 */
export default function PartTimePayCalculator() {
  const [year, setYear] = useState<Year>(String(initialWage.year) as Year);
  const [hourly, setHourly] = useState(String(initialWage.hourly));
  const [weeklyHours, setWeeklyHours] = useState("20");
  const [overtime, setOvertime] = useState("0");
  const [view, setView] = useState<PayView>("gross");

  const minimumWage = useMemo(
    () => MINIMUM_WAGES.find((wage) => String(wage.year) === year) ?? MINIMUM_WAGES[0],
    [year],
  );

  /** 연도를 바꾸면 시급이 이전 연도 최저임금 그대로일 때만 새 최저임금으로 바꾼다. */
  function changeYear(next: Year) {
    const previous = MINIMUM_WAGES.find((wage) => String(wage.year) === year);
    const target = MINIMUM_WAGES.find((wage) => String(wage.year) === next);
    if (!target) return;
    if (!previous || toNumber(hourly) === previous.hourly) {
      setHourly(String(target.hourly));
    }
    setYear(next);
  }

  const result = useMemo(
    () =>
      calcPartTimePay({
        hourlyWage: toNumber(hourly),
        weeklyHours: toNumber(weeklyHours),
        weeklyOvertimeHours: toNumber(overtime),
        minimumWageHourly: minimumWage.hourly,
      }),
    [hourly, weeklyHours, overtime, minimumWage],
  );

  // 세후는 기존 연봉 계산기와 같은 4대보험·소득세 간이 추정을 그대로 쓴다.
  const netEstimate = useMemo(
    () => calcSalary(result.yearlyPay, 1),
    [result.yearlyPay],
  );

  const monthlyPay = view === "net" ? netEstimate.monthlyNet : result.monthlyPay;
  const daily8 = result.hourlyWage > 0 ? result.hourlyWage * 8 : 0;

  const segments = [
    {
      label: "소정근로",
      value: result.weeklyBasePay,
      color: "bg-brand-500",
    },
    {
      label: "주휴수당",
      value: result.weeklyHolidayPay,
      color: "bg-amber-400",
    },
    {
      label: "연장근로",
      value: result.weeklyOvertimePay,
      color: "bg-violet-500",
    },
  ].filter((segment) => segment.value > 0);

  const summary = [
    "[실속허브] 최저임금 알바 급여·주휴수당 계산",
    `• 시급: ${won(result.hourlyWage)} (${minimumWage.year}년 최저임금 ${won(minimumWage.hourly)})`,
    `• 주 소정근로: ${result.weeklyHours}시간 · 연장 ${result.weeklyOvertimeHours}시간`,
    `• 주휴수당: ${result.holidayEligible ? won(result.weeklyHolidayPay) : "대상 아님(주 15시간 미만)"}`,
    `• 주급: ${won(result.weeklyPay)}`,
    `• 월 예상 급여(세전): ${won(result.monthlyPay)}`,
    `• 월 예상 급여(세후 간이): ${won(netEstimate.monthlyNet)}`,
    `• 연 예상 급여(세전): ${won(result.yearlyPay)}`,
    `• 최저임금 대비: ${result.belowMinimumWage ? "미달" : "충족"} (${result.wageGapPct >= 0 ? "+" : ""}${result.wageGapPct.toFixed(1)}%)`,
    "※ 주휴수당은 주 15시간 이상 근무 시 주 소정근로시간/5(최대 8시간)로 계산했습니다.",
  ].join("\n");

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* 입력 */}
        <div className="space-y-4 rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-4 dark:border-zinc-800 dark:bg-zinc-900/40 sm:p-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              기준 최저임금
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <PillTabs
                options={yearOptions}
                value={year}
                onChange={changeYear}
                ariaLabel="최저임금 적용 연도"
              />
              <span className="text-[11.5px] text-zinc-500 dark:text-zinc-400">
                시간급 {won(minimumWage.hourly)} · 월 {won(minimumWage.monthly209)}
              </span>
            </div>
          </div>

          <SliderField
            label="시급"
            value={hourly}
            onChange={setHourly}
            unit="원"
            min={8_000}
            max={30_000}
            step={10}
            hint={`${minimumWage.year}년 최저임금 ${minimumWage.hourly.toLocaleString("ko-KR")}원`}
          />

          <div className="flex flex-wrap gap-2">
            {[String(minimumWage.hourly), "12000", "15000"].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setHourly(preset)}
                className={cn(
                  "rounded-full border px-3 py-1 text-[11.5px] font-semibold transition",
                  hourly === preset
                    ? "border-brand-500 bg-brand-500 text-white"
                    : "border-zinc-200 bg-white text-zinc-600 hover:border-brand-300 hover:text-brand-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300",
                )}
              >
                {toNumber(preset).toLocaleString("ko-KR")}원
              </button>
            ))}
          </div>

          <SliderField
            label="주 소정근로시간"
            value={weeklyHours}
            onChange={setWeeklyHours}
            unit="시간"
            min={0}
            max={52}
            step={1}
            hint="주 15시간 이상이면 주휴수당 대상"
          />

          <SliderField
            label="주 연장근로시간"
            value={overtime}
            onChange={setOvertime}
            unit="시간"
            min={0}
            max={20}
            step={1}
            hint="시급의 1.5배로 계산"
          />

          <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200/70 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900/60">
            <span className="text-[11.5px] font-semibold text-zinc-600 dark:text-zinc-300">
              표시 금액
            </span>
            <PillTabs
              options={viewOptions}
              value={view}
              onChange={setView}
              ariaLabel="세전·세후 표시"
            />
          </div>

          <p
            className={cn(
              "flex items-start gap-2 rounded-xl px-3 py-2 text-[11.5px] leading-relaxed ring-1 ring-inset",
              result.holidayEligible
                ? "bg-brand-50 text-brand-800 ring-brand-200/70 dark:bg-brand-500/10 dark:text-brand-200 dark:ring-brand-500/25"
                : "bg-amber-50 text-amber-800 ring-amber-200/70 dark:bg-amber-500/10 dark:text-amber-200 dark:ring-amber-500/25",
            )}
          >
            {result.holidayEligible ? (
              <BadgeCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
            ) : (
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
            )}
            <span>
              {result.holidayEligible
                ? `주 ${result.weeklyHours}시간 근무로 주휴 ${result.weeklyHolidayHours.toFixed(1)}시간이 붙습니다.`
                : "주 15시간 미만이라 주휴수당은 없습니다(근로기준법 제55조)."}
            </span>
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
                <Wallet className="h-3.5 w-3.5" aria-hidden />
                월 예상 급여 {view === "net" ? "(세후·간이)" : "(세전)"}
              </p>
              <AnimatedNumber
                value={monthlyPay}
                format={(value) => won(value)}
                duration={0.45}
                className="mt-1 block text-[32px] font-extrabold leading-tight tracking-tight"
              />
              <p className="mt-1 text-[12.5px] text-zinc-400">
                주급{" "}
                <AnimatedNumber
                  value={result.weeklyPay}
                  format={(value) => won(value)}
                  duration={0.45}
                  className="font-bold text-white"
                />{" "}
                × {WEEKS_PER_MONTH.toFixed(2)}주 기준
              </p>

              <dl className="mt-4 grid grid-cols-2 gap-2 text-[12px]">
                <div className="rounded-xl bg-white/5 px-3 py-2.5 ring-1 ring-inset ring-white/10">
                  <dt className="flex items-center gap-1 text-[10.5px] text-zinc-400">
                    <Coins className="h-3 w-3" aria-hidden />
                    주휴수당(주)
                  </dt>
                  <dd className="mt-0.5 font-bold tabular-nums text-amber-300">
                    {result.holidayEligible ? won(result.weeklyHolidayPay) : "대상 아님"}
                  </dd>
                </div>
                <div className="rounded-xl bg-white/5 px-3 py-2.5 ring-1 ring-inset ring-white/10">
                  <dt className="flex items-center gap-1 text-[10.5px] text-zinc-400">
                    <Clock className="h-3 w-3" aria-hidden />
                    일급(8시간)
                  </dt>
                  <dd className="mt-0.5 font-bold tabular-nums">{won(daily8)}</dd>
                </div>
                <div className="rounded-xl bg-white/5 px-3 py-2.5 ring-1 ring-inset ring-white/10">
                  <dt className="flex items-center gap-1 text-[10.5px] text-zinc-400">
                    <CalendarClock className="h-3 w-3" aria-hidden />
                    월 근로시간
                  </dt>
                  <dd className="mt-0.5 font-bold tabular-nums">
                    {result.monthlyHours.toFixed(1)}시간
                  </dd>
                </div>
                <div className="rounded-xl bg-white/5 px-3 py-2.5 ring-1 ring-inset ring-white/10">
                  <dt className="flex items-center gap-1 text-[10.5px] text-zinc-400">
                    <Wallet className="h-3 w-3" aria-hidden />
                    연 예상(세전)
                  </dt>
                  <dd className="mt-0.5 font-bold tabular-nums">{won(result.yearlyPay)}</dd>
                </div>
              </dl>

              <p
                className={cn(
                  "mt-3 flex items-center gap-1.5 rounded-xl px-3 py-2 text-[11.5px] font-semibold ring-1 ring-inset",
                  result.hourlyWage === 0
                    ? "bg-white/5 text-zinc-400 ring-white/10"
                    : result.belowMinimumWage
                      ? "bg-rose-500/15 text-rose-200 ring-rose-400/30"
                      : "bg-brand-500/15 text-brand-200 ring-brand-400/30",
                )}
              >
                {result.belowMinimumWage ? (
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden />
                ) : (
                  <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
                )}
                {result.hourlyWage === 0
                  ? "시급을 입력하면 최저임금과 비교해 드립니다."
                  : result.belowMinimumWage
                    ? `${minimumWage.year}년 최저임금보다 ${Math.abs(result.wageGapPct).toFixed(1)}% 낮습니다.`
                    : Math.abs(result.wageGapPct) < 0.05
                      ? `${minimumWage.year}년 최저임금과 같은 시급입니다.`
                      : `${minimumWage.year}년 최저임금보다 ${result.wageGapPct.toFixed(1)}% 높습니다.`}
              </p>

              <ResultActions
                text={summary}
                title="알바 급여·주휴수당 계산 결과"
                variant="glass"
                className="mt-3"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              주급 구성
            </p>
            <div
              className="mt-2 flex h-3.5 w-full gap-0.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800"
              role="img"
              aria-label={`주급 구성: ${segments
                .map((segment) => `${segment.label} ${won(segment.value)}`)
                .join(", ")}`}
            >
              {segments.map((segment) => (
                <span
                  key={segment.label}
                  className={cn("h-full", segment.color)}
                  style={{
                    width: `${result.weeklyPay > 0 ? (segment.value / result.weeklyPay) * 100 : 0}%`,
                  }}
                />
              ))}
            </div>
            <ul className="mt-3 grid gap-1.5 text-[11.5px]">
              {segments.length === 0 ? (
                <li className="text-zinc-400">근무시간을 입력하면 구성이 표시됩니다.</li>
              ) : (
                segments.map((segment) => (
                  <li
                    key={segment.label}
                    className="flex items-center justify-between gap-2 text-zinc-600 dark:text-zinc-300"
                  >
                    <span className="flex items-center gap-1.5">
                      <span className={cn("h-2 w-2 rounded-full", segment.color)} />
                      {segment.label}
                    </span>
                    <span className="font-bold tabular-nums">{won(segment.value)}</span>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      </div>

      <p className="text-[11.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
        간이 추정입니다. 실제 급여는 근로계약서의 소정근로시간·휴게시간, 주휴수당
        지급 규정, 4대보험 가입 여부, 소득세 간이세액표에 따라 달라집니다. 주휴수당은
        주 15시간 이상 근무하고 소정근로일을 개근한 주에 발생하며, 연장·야간·휴일
        근로의 가산과 연차수당은 여기에 포함하지 않았습니다. 최저임금은 고용노동부
        고시({minimumWage.year}년 시간급 {won(minimumWage.hourly)})를 기준으로 했습니다.
      </p>
    </div>
  );
}
