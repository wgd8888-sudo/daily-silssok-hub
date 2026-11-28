"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Banknote, Receipt, Wallet } from "lucide-react";
import { decimal, toNumber, won } from "@/lib/format";
import { useTheme } from "@/components/ThemeProvider";
import { chartColors } from "@/lib/chart-theme";
import { SliderField } from "@/components/ui/SliderField";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { ChartFrame } from "@/components/charts/ChartFrame";
import { ChartTooltipBox } from "@/components/charts/ChartTooltip";
import { ResultActions } from "@/components/ui/ResultActions";
import { cn } from "@/lib/utils";

/** 근로소득공제 (총급여 기준, 소득세법 제47조) */
function earnedIncomeDeduction(gross: number): number {
  if (gross <= 5_000_000) return Math.min(gross * 0.7, 3_500_000);
  if (gross <= 15_000_000)
    return Math.min(3_500_000 + (gross - 5_000_000) * 0.4, 9_500_000);
  if (gross <= 45_000_000)
    return Math.min(9_500_000 + (gross - 15_000_000) * 0.15, 14_000_000);
  if (gross <= 100_000_000)
    return Math.min(14_000_000 + (gross - 45_000_000) * 0.05, 20_000_000);
  return 20_000_000 + (gross - 100_000_000) * 0.02;
}

/** 과세표준에 따른 산출세액 */
function incomeTax(base: number): number {
  if (base <= 14_000_000) return base * 0.06;
  if (base <= 50_000_000) return base * 0.15 - 1_260_000;
  if (base <= 88_000_000) return base * 0.24 - 5_760_000;
  if (base <= 150_000_000) return base * 0.35 - 15_440_000;
  if (base <= 300_000_000) return base * 0.38 - 19_940_000;
  if (base <= 500_000_000) return base * 0.4 - 25_940_000;
  if (base <= 1_000_000_000) return base * 0.42 - 35_940_000;
  return base * 0.45 - 65_940_000;
}

/** 근로소득세액공제 (개략) */
function earnedIncomeTaxCredit(gross: number, calculated: number): number {
  if (gross <= 33_000_000) return Math.min(calculated * 0.55, 740_000);
  if (gross <= 70_000_000) return Math.min(calculated * 0.3, 660_000);
  return Math.min(calculated * 0.2, 500_000);
}

const pensionRate = 0.045;
const healthRate = 0.03545;
const longTermCareRateOfHealth = 0.1295;
const employmentRate = 0.009;

export default function SalaryCalculator() {
  const [salaryMan, setSalaryMan] = useState("4000");
  const [dependents, setDependents] = useState("1");
  const { theme } = useTheme();
  const colors = chartColors(theme === "dark");

  const result = useMemo(() => {
    const gross = Math.max(0, toNumber(salaryMan) * 10_000);
    const people = Math.max(1, Math.round(toNumber(dependents)));
    const monthly = gross / 12;

    const monthlyPension = monthly * pensionRate;
    const monthlyHealth = monthly * healthRate;
    const monthlyCare = monthlyHealth * longTermCareRateOfHealth;
    const monthlyEmployment = monthly * employmentRate;
    const monthlyInsurance =
      monthlyPension + monthlyHealth + monthlyCare + monthlyEmployment;
    const yearlyInsurance = monthlyInsurance * 12;

    const deduction = earnedIncomeDeduction(gross);
    const basicDeduction = 1_500_000 * people;
    const taxBase = Math.max(0, gross - deduction - basicDeduction - yearlyInsurance);
    const calculated = incomeTax(taxBase);
    const credit = earnedIncomeTaxCredit(gross, calculated);
    const standardCredit = 130_000;
    const incomeTaxYear = Math.max(0, calculated - credit - standardCredit);
    const localTaxYear = incomeTaxYear * 0.1;

    const yearlyNet = gross - yearlyInsurance - incomeTaxYear - localTaxYear;
    const monthlyTax = (incomeTaxYear + localTaxYear) / 12;

    return {
      gross,
      monthly,
      monthlyPension,
      monthlyHealth,
      monthlyCare,
      monthlyEmployment,
      monthlyInsurance,
      yearlyInsurance,
      deduction,
      basicDeduction,
      taxBase,
      incomeTaxYear,
      localTaxYear,
      monthlyIncomeTax: incomeTaxYear / 12,
      monthlyLocalTax: localTaxYear / 12,
      monthlyTax,
      monthlyNet: yearlyNet / 12,
      yearlyNet,
      deductionRate: gross > 0 ? 1 - yearlyNet / gross : 0,
    };
  }, [salaryMan, dependents]);

  const rows = useMemo(
    () => [
      { label: "국민연금", rate: "4.5%", value: result.monthlyPension, color: colors.brand },
      { label: "건강보험", rate: "3.545%", value: result.monthlyHealth, color: colors.teal },
      {
        label: "장기요양",
        rate: "건보료의 12.95%",
        value: result.monthlyCare,
        color: colors.sky,
      },
      { label: "고용보험", rate: "0.9%", value: result.monthlyEmployment, color: colors.violet },
      { label: "소득세", rate: "간이세액", value: result.monthlyIncomeTax, color: colors.amber },
      { label: "지방소득세", rate: "소득세의 10%", value: result.monthlyLocalTax, color: colors.rose },
    ],
    [result, colors],
  );

  const totalDeduction = result.monthlyInsurance + result.monthlyTax;
  const netShare = result.monthly > 0 ? (result.monthlyNet / result.monthly) * 100 : 0;
  const insuranceShare =
    result.monthly > 0 ? (result.monthlyInsurance / result.monthly) * 100 : 0;
  const taxShare = result.monthly > 0 ? (result.monthlyTax / result.monthly) * 100 : 0;

  const summary = [
    "[실속허브] 연봉 실수령액 간이 계산",
    `• 연봉: ${won(result.gross)} (부양가족 ${toNumber(dependents)}명)`,
    `• 월 급여: ${won(result.monthly)}`,
    `• 4대보험(월): ${won(result.monthlyInsurance)}`,
    `• 소득세+지방소득세(월): ${won(result.monthlyTax)}`,
    `• 월 실수령액: ${won(result.monthlyNet)}`,
    `• 연 실수령액: ${won(result.yearlyNet)} · 공제율 ${decimal(result.deductionRate * 100, 1)}%`,
    "※ 비과세·상여·연말정산을 반영하지 않은 간이 추정입니다.",
  ].join("\n");

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <div className="space-y-5 rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-4 dark:border-zinc-800 dark:bg-zinc-900/40 sm:p-5">
            <SliderField
              label="연봉"
              value={salaryMan}
              onChange={setSalaryMan}
              unit="만원"
              min={2_000}
              max={20_000}
              step={100}
              hint="슬라이더로 100만원 단위 조절"
            />
            <SliderField
              label="부양가족 수 (본인 포함)"
              value={dependents}
              onChange={setDependents}
              unit="명"
              min={1}
              max={6}
              step={1}
              hint="기본공제 150만원 × 인원"
            />
            <div className="grid grid-cols-2 gap-2 text-[11.5px]">
              <div className="rounded-xl border border-zinc-200/70 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900/60">
                <p className="flex items-center gap-1 text-[10.5px] text-zinc-400">
                  <Wallet className="h-3 w-3" aria-hidden />
                  월 급여 (세전)
                </p>
                <p className="mt-0.5 font-bold tabular-nums text-zinc-800 dark:text-zinc-100">
                  {won(result.monthly)}
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200/70 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900/60">
                <p className="flex items-center gap-1 text-[10.5px] text-zinc-400">
                  <Receipt className="h-3 w-3" aria-hidden />
                  월 공제 합계
                </p>
                <p className="mt-0.5 font-bold tabular-nums text-rose-500">
                  -{won(totalDeduction)}
                </p>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white dark:border-zinc-800 dark:bg-zinc-900/60">
            <table className="w-full text-[12.5px]">
              <caption className="sr-only">월 급여에서 공제되는 항목</caption>
              <thead className="bg-zinc-50/80 text-[11px] text-zinc-500 dark:bg-zinc-800/40 dark:text-zinc-400">
                <tr>
                  <th scope="col" className="px-3 py-2.5 text-left font-semibold">
                    공제 항목
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-right font-semibold">
                    월 공제액
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {rows.map((row) => (
                  <tr key={row.label} className="transition-colors hover:bg-zinc-50/60 dark:hover:bg-zinc-800/30">
                    <td className="px-3 py-2 text-zinc-600 dark:text-zinc-300">
                      <span className="flex items-center gap-2">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ background: row.color }}
                        />
                        {row.label}
                        <span className="text-[10.5px] text-zinc-400">{row.rate}</span>
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right font-semibold tabular-nums text-zinc-800 dark:text-zinc-100">
                      {won(row.value)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-zinc-50/80 dark:bg-zinc-800/40">
                  <td className="px-3 py-2.5 font-bold text-zinc-700 dark:text-zinc-200">
                    월 공제 합계
                  </td>
                  <td className="px-3 py-2.5 text-right font-extrabold tabular-nums text-rose-500">
                    {won(totalDeduction)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4">
          <div className="relative overflow-hidden rounded-2xl bg-zinc-900 p-5 text-white shadow-[var(--shadow-card)] dark:bg-zinc-900/90 dark:ring-1 dark:ring-white/10">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-violet-500/30 blur-3xl"
            />
            <div className="relative">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-violet-300">
                <Banknote className="h-3.5 w-3.5" aria-hidden />
                월 실수령액 (약)
              </p>
              <AnimatedNumber
                value={result.monthlyNet}
                format={(value) => won(value)}
                duration={0.45}
                className="mt-1 block text-[32px] font-extrabold leading-tight tracking-tight"
              />
              <p className="mt-1 text-[12.5px] text-zinc-400">
                연 실수령{" "}
                <AnimatedNumber
                  value={result.yearlyNet}
                  format={(value) => won(value)}
                  duration={0.45}
                  className="font-bold text-white"
                />
                <span className="mx-1.5 text-zinc-600">·</span>
                공제율{" "}
                <span className="font-bold text-white tabular-nums">
                  {decimal(result.deductionRate * 100, 1)}%
                </span>
              </p>

              {/* 실수령 vs 공제 비율 */}
              <div className="mt-5">
                <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full bg-brand-400 transition-all duration-500"
                    style={{ width: `${netShare}%` }}
                  />
                  <div
                    className="h-full bg-sky-400/80 transition-all duration-500"
                    style={{ width: `${insuranceShare}%` }}
                  />
                  <div
                    className="h-full bg-rose-400/80 transition-all duration-500"
                    style={{ width: `${taxShare}%` }}
                  />
                </div>
                <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-zinc-400">
                  <li className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-brand-400" />실수령{" "}
                    <span className="font-bold text-white">{netShare.toFixed(1)}%</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-sky-400/80" />4대보험{" "}
                    <span className="font-bold text-white">{insuranceShare.toFixed(1)}%</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-rose-400/80" />세금{" "}
                    <span className="font-bold text-white">{taxShare.toFixed(1)}%</span>
                  </li>
                </ul>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-2 text-[12px]">
                <div className="rounded-xl bg-white/5 px-3 py-2.5 ring-1 ring-inset ring-white/10">
                  <dt className="text-[10.5px] text-zinc-400">4대보험 (월)</dt>
                  <dd className="mt-0.5 font-bold tabular-nums">
                    {won(result.monthlyInsurance)}
                  </dd>
                </div>
                <div className="rounded-xl bg-white/5 px-3 py-2.5 ring-1 ring-inset ring-white/10">
                  <dt className="text-[10.5px] text-zinc-400">소득세+지방세 (월)</dt>
                  <dd className="mt-0.5 font-bold tabular-nums text-rose-300">
                    {won(result.monthlyTax)}
                  </dd>
                </div>
              </dl>

              <ResultActions
                text={summary}
                title="연봉 실수령액 계산 결과"
                variant="glass"
                className="mt-4"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-[12px] font-bold text-zinc-700 dark:text-zinc-200">
                항목별 월 공제액
              </p>
              <p className="text-[10.5px] text-zinc-400">단위: 원</p>
            </div>
            <ChartFrame height={210} label="국민연금·건강보험·소득세 등 항목별 월 공제액 막대 차트">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={rows}
                  layout="vertical"
                  margin={{ top: 4, right: 62, bottom: 4, left: 0 }}
                  barCategoryGap={9}
                >
                  <CartesianGrid horizontal={false} stroke={colors.grid} />
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={62}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: colors.axis, fontSize: 11 }}
                  />
                  <Tooltip
                    cursor={{ fill: colors.zincSoft }}
                    content={
                      <ChartTooltipBox
                        dark={theme === "dark"}
                        formatter={(value) => won(value)}
                      />
                    }
                  />
                  <Bar dataKey="value" name="월 공제액" radius={[4, 6, 6, 4]} barSize={13}>
                    {rows.map((row) => (
                      <Cell key={row.label} fill={row.color} />
                    ))}
                    <LabelList
                      dataKey="value"
                      position="right"
                      fill={colors.text}
                      fontSize={10.5}
                      fontWeight={700}
                      formatter={(value: React.ReactNode) =>
                        `${Math.round(Number(value)).toLocaleString("ko-KR")}`
                      }
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartFrame>
          </div>
        </div>
      </div>

      <p className={cn("text-[11.5px] leading-relaxed text-zinc-500 dark:text-zinc-400")}>
        간이 추정입니다. 실제 급여명세서와는 다를 수 있어요. 비과세 항목(식대·차량
        지원 등), 상여·성과급, 부양가족 세대 구성, 4대보험 상한액, 연말정산 결과는
        반영하지 않았습니다.
      </p>
    </div>
  );
}
