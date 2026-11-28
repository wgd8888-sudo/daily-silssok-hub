"use client";

import { useMemo, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Banknote, Landmark, Percent, PiggyBank, Wallet } from "lucide-react";
import { toNumber, won } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/ThemeProvider";
import { chartColors } from "@/lib/chart-theme";
import { PillTabs } from "@/components/ui/Tabs";
import { SliderField } from "@/components/ui/SliderField";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { ChartFrame } from "@/components/charts/ChartFrame";
import { ChartLegend, ChartTooltipBox } from "@/components/charts/ChartTooltip";
import { ResultActions } from "@/components/ui/ResultActions";

type Mode = "deposit" | "installment";
type TaxType = "general" | "low" | "none";

const taxRate: Record<TaxType, number> = {
  general: 0.154,
  low: 0.095,
  none: 0,
};

const taxLabel: Record<TaxType, string> = {
  general: "일반과세 15.4%",
  low: "세금우대 9.5%",
  none: "비과세 0%",
};

const modeOptions: { value: Mode; label: string }[] = [
  { value: "deposit", label: "예금 (만기 일시)" },
  { value: "installment", label: "적금 (매월 납입)" },
];

const taxOptions: { value: TaxType; label: string }[] = [
  { value: "general", label: "일반 15.4%" },
  { value: "low", label: "우대 9.5%" },
  { value: "none", label: "비과세" },
];

export default function SavingsCalculator() {
  const [mode, setMode] = useState<Mode>("deposit");
  const [principal, setPrincipal] = useState("10000000");
  const [months, setMonths] = useState("12");
  const [rate, setRate] = useState("3.5");
  const [tax, setTax] = useState<TaxType>("general");
  const { theme } = useTheme();
  const colors = chartColors(theme === "dark");

  // 예금 원금과 적금 월 납입액은 자릿수가 달라, 모드를 바꿀 때 너무 큰 값은
  // 현실적인 기본값으로 바꿔 준다(입력 필드에서 다시 수정할 수 있다).
  function changeMode(next: Mode) {
    if (next === mode) return;
    if (next === "installment" && toNumber(principal) > 2_000_000) {
      setPrincipal("500000");
    }
    setMode(next);
  }

  const result = useMemo(() => {
    const amount = Math.max(0, toNumber(principal));
    const period = Math.max(0, Math.round(toNumber(months)));
    const annualRate = Math.max(0, toNumber(rate)) / 100;

    const grossInterest =
      mode === "deposit"
        ? amount * annualRate * (period / 12)
        : // 적립식은 매월 같은 금액을 납입한다고 보고 단리로 계산한다.
          amount * (annualRate / 12) * ((period + 1) / 2);

    const principalTotal = mode === "deposit" ? amount : amount * period;
    const taxAmount = grossInterest * taxRate[tax];
    const netInterest = grossInterest - taxAmount;

    return {
      amount,
      period,
      principalTotal,
      grossInterest,
      taxAmount,
      netInterest,
      total: principalTotal + netInterest,
    };
  }, [mode, principal, months, rate, tax]);

  const pieData = useMemo(() => {
    const slices = [
      { name: "원금", value: Math.round(result.principalTotal), color: colors.zinc },
      { name: "세후 이자", value: Math.round(result.netInterest), color: colors.brand },
      { name: "이자 과세", value: Math.round(result.taxAmount), color: colors.rose },
    ];
    return slices.filter((slice) => slice.value > 0);
  }, [result, colors]);

  const summary = [
    `[실속허브] ${mode === "deposit" ? "예금" : "적금"} 실수령액 계산`,
    `• ${mode === "deposit" ? "예치 원금" : "매월 납입액"}: ${won(result.amount)}`,
    `• 기간: ${result.period}개월 · 연이율 ${toNumber(rate)}% · ${taxLabel[tax]}`,
    `• ${mode === "deposit" ? "원금" : "총 납입액"}: ${won(result.principalTotal)}`,
    `• 세전 이자: ${won(result.grossInterest)} / 이자 과세: ${won(result.taxAmount)}`,
    `• 세후 이자: ${won(result.netInterest)}`,
    `• 만기 수령액: ${won(result.total)}`,
    "※ 단리 기준 간이 계산입니다.",
  ].join("\n");

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        {/* 입력 */}
        <div className="space-y-5 rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-4 dark:border-zinc-800 dark:bg-zinc-900/40 sm:p-5">
          <PillTabs
            options={modeOptions}
            value={mode}
            onChange={changeMode}
            ariaLabel="예금 방식"
            fullWidth
          />

          <SliderField
            label={mode === "deposit" ? "예치 원금" : "매월 납입액"}
            value={principal}
            onChange={setPrincipal}
            unit="원"
            min={0}
            max={mode === "deposit" ? 50_000_000 : 2_000_000}
            step={mode === "deposit" ? 500_000 : 50_000}
            hint={mode === "deposit" ? "슬라이더로 50만원 단위 조절" : "슬라이더로 5만원 단위 조절"}
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <SliderField
              label="기간"
              value={months}
              onChange={setMonths}
              unit="개월"
              min={1}
              max={60}
              step={1}
              hint="최대 60개월"
            />
            <SliderField
              label="연이율"
              value={rate}
              onChange={setRate}
              unit="%"
              min={0}
              max={10}
              step={0.1}
              hint="0.1% 단위"
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
              이자 과세
            </p>
            <PillTabs
              options={taxOptions}
              value={tax}
              onChange={setTax}
              ariaLabel="이자 과세 방식"
              fullWidth
            />
            <p className="text-[10.5px] text-zinc-400">
              이자소득세 14% + 지방소득세 1.4%가 일반과세 기준입니다.
            </p>
          </div>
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
                <PiggyBank className="h-3.5 w-3.5" aria-hidden />
                세후 이자 (실수령)
              </p>
              <AnimatedNumber
                value={result.netInterest}
                format={(value) => won(value)}
                duration={0.45}
                className="mt-1 block text-[32px] font-extrabold leading-tight tracking-tight"
              />
              <p className="mt-1 text-[12.5px] text-zinc-400">
                만기 수령액{" "}
                <AnimatedNumber
                  value={result.total}
                  format={(value) => won(value)}
                  duration={0.45}
                  className="font-bold text-white"
                />
              </p>

              <dl className="mt-4 grid grid-cols-2 gap-2 text-[12px]">
                <div className="rounded-xl bg-white/5 px-3 py-2.5 ring-1 ring-inset ring-white/10">
                  <dt className="flex items-center gap-1 text-[10.5px] text-zinc-400">
                    <Wallet className="h-3 w-3" aria-hidden />
                    {mode === "deposit" ? "예치 원금" : "총 납입액"}
                  </dt>
                  <dd className="mt-0.5 font-bold tabular-nums">
                    {won(result.principalTotal)}
                  </dd>
                </div>
                <div className="rounded-xl bg-white/5 px-3 py-2.5 ring-1 ring-inset ring-white/10">
                  <dt className="flex items-center gap-1 text-[10.5px] text-zinc-400">
                    <Banknote className="h-3 w-3" aria-hidden />
                    세전 이자
                  </dt>
                  <dd className="mt-0.5 font-bold tabular-nums">
                    {won(result.grossInterest)}
                  </dd>
                </div>
                <div className="rounded-xl bg-white/5 px-3 py-2.5 ring-1 ring-inset ring-white/10">
                  <dt className="flex items-center gap-1 text-[10.5px] text-zinc-400">
                    <Landmark className="h-3 w-3" aria-hidden />
                    이자 과세
                  </dt>
                  <dd className="mt-0.5 font-bold tabular-nums text-rose-300">
                    -{won(result.taxAmount)}
                  </dd>
                </div>
                <div className="rounded-xl bg-white/5 px-3 py-2.5 ring-1 ring-inset ring-white/10">
                  <dt className="flex items-center gap-1 text-[10.5px] text-zinc-400">
                    <Percent className="h-3 w-3" aria-hidden />
                    실효 수익률
                  </dt>
                  <dd className="mt-0.5 font-bold tabular-nums text-brand-300">
                    {result.principalTotal > 0
                      ? `${((result.netInterest / result.principalTotal) * 100).toFixed(2)}%`
                      : "-"}
                  </dd>
                </div>
              </dl>

              <ResultActions
                text={summary}
                title="예적금 실수령액 계산 결과"
                variant="glass"
                className="mt-4"
              />
            </div>
          </div>

        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/60 sm:p-5">
        <div className="grid gap-5 sm:grid-cols-[220px_minmax(0,1fr)] sm:items-center">
          <div className="relative mx-auto w-full max-w-[240px]">
            <ChartFrame height={220} label="원금과 세후 이자, 세금의 구성 비율 도넛 차트">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius="66%"
                    outerRadius="96%"
                    paddingAngle={3}
                    startAngle={90}
                    endAngle={-270}
                    stroke="none"
                  >
                    {pieData.map((slice) => (
                      <Cell key={slice.name} fill={slice.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={
                      <ChartTooltipBox
                        dark={theme === "dark"}
                        formatter={(value) => won(value)}
                      />
                    }
                    cursor={false}
                  />
                </PieChart>
              </ResponsiveContainer>
            </ChartFrame>
            <div className="pointer-events-none absolute inset-0 grid place-items-center">
              <div className="text-center">
                <p className="text-[10px] font-semibold text-zinc-400">만기 수령액</p>
                <p className="text-[14px] font-extrabold tabular-nums text-zinc-900 dark:text-white">
                  {won(result.total)}
                </p>
              </div>
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-[13px] font-bold text-zinc-800 dark:text-zinc-100">
                원금 vs 이자 구성
              </p>
              <p className="text-[10.5px] text-zinc-400">차트에 마우스를 올려 확인</p>
            </div>
            <ChartLegend
              className="mt-3 grid gap-1.5"
              items={[
                {
                  label: mode === "deposit" ? "원금" : "총 납입액",
                  color: colors.zinc,
                  value: won(result.principalTotal),
                },
                {
                  label: "세후 이자",
                  color: colors.brand,
                  value: won(result.netInterest),
                },
                {
                  label: "이자 과세",
                  color: colors.rose,
                  value: won(result.taxAmount),
                },
              ]}
            />
            <p className="mt-3 text-[11px] leading-relaxed text-zinc-400">
              원금이 대부분을 차지해 이자·세금 조각은 작게 보입니다. 기간과 금리를
              올리면 이자 비중이 커집니다.
            </p>
          </div>
        </div>
      </div>

      <p className={cn("text-[11.5px] leading-relaxed text-zinc-500 dark:text-zinc-400")}>
        단리 기준 간이 계산입니다. 적금은 매월 같은 금액을 납입한다고 가정하며,
        우대금리·중도해지·이자 지급 방식(월복리 등)에 따라 실제 금액은 달라집니다.
      </p>
    </div>
  );
}
