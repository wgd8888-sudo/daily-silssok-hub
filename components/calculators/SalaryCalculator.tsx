"use client";

import { useMemo, useState } from "react";
import { decimal, toNumber, won } from "@/lib/format";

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

  const result = useMemo(() => {
    const gross = toNumber(salaryMan) * 10_000;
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
      monthlyNet: yearlyNet / 12,
      yearlyNet,
      deductionRate: gross > 0 ? 1 - yearlyNet / gross : 0,
    };
  }, [salaryMan, dependents]);

  const rows = [
    { label: "국민연금 (4.5%)", value: result.monthlyPension },
    { label: "건강보험 (3.545%)", value: result.monthlyHealth },
    { label: "장기요양 (건보료의 12.95%)", value: result.monthlyCare },
    { label: "고용보험 (0.9%)", value: result.monthlyEmployment },
    { label: "소득세", value: result.monthlyIncomeTax },
    { label: "지방소득세", value: result.monthlyLocalTax },
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-xs font-semibold text-slate-500">
          연봉 (만원)
          <input
            inputMode="numeric"
            value={salaryMan}
            onChange={(event) => setSalaryMan(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-right text-base font-semibold text-slate-900 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-slate-500">
          부양가족 수 (본인 포함)
          <input
            inputMode="numeric"
            value={dependents}
            onChange={(event) => setDependents(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-right text-base font-semibold text-slate-900 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
          />
        </label>
      </div>

      <div className="rounded-2xl bg-slate-900 p-5 text-white">
        <p className="text-xs font-semibold text-emerald-300">월 실수령액 (약)</p>
        <p className="mt-1 text-3xl font-bold tracking-tight">{won(result.monthlyNet)}</p>
        <p className="mt-1 text-sm text-slate-300">
          연 실수령 <span className="font-semibold text-white">{won(result.yearlyNet)}</span>
          {" · "}공제율 <span className="font-semibold text-white">{decimal(result.deductionRate * 100, 1)}%</span>
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200">
        <table className="w-full text-sm">
          <caption className="sr-only">월 급여에서 공제되는 항목</caption>
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>
              <th scope="col" className="px-3 py-2 text-left font-semibold">
                공제 항목
              </th>
              <th scope="col" className="px-3 py-2 text-right font-semibold">
                월 공제액
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => (
              <tr key={row.label}>
                <td className="px-3 py-2 text-slate-600">{row.label}</td>
                <td className="px-3 py-2 text-right font-semibold text-slate-800">
                  {won(row.value)}
                </td>
              </tr>
            ))}
            <tr className="bg-slate-50">
              <td className="px-3 py-2 font-semibold text-slate-700">월 공제 합계</td>
              <td className="px-3 py-2 text-right font-bold text-rose-600">
                {won(result.monthlyInsurance + result.monthlyIncomeTax + result.monthlyLocalTax)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <p className="text-xs leading-relaxed text-slate-500">
        간이 추정입니다. 실제 급여명세서와는 다를 수 있어요. 비과세 항목(식대·차량
        지원 등), 상여·성과급, 부양가족 세대 구성, 4대보험 상한액, 연말정산 결과는
        반영하지 않았습니다.
      </p>
    </div>
  );
}
