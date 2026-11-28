"use client";

import { useMemo, useState } from "react";
import { toNumber, won } from "@/lib/format";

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

export default function SavingsCalculator() {
  const [mode, setMode] = useState<Mode>("deposit");
  const [principal, setPrincipal] = useState("10000000");
  const [months, setMonths] = useState("12");
  const [rate, setRate] = useState("3.5");
  const [tax, setTax] = useState<TaxType>("general");

  const result = useMemo(() => {
    const amount = toNumber(principal);
    const period = Math.max(0, Math.round(toNumber(months)));
    const annualRate = toNumber(rate) / 100;

    const grossInterest =
      mode === "deposit"
        ? amount * annualRate * (period / 12)
        : // 적립식은 매월 같은 금액을 납입한다고 보고 단리로 계산한다.
          (amount / Math.max(period, 1)) *
            (annualRate / 12) *
            ((period * (period + 1)) / 2);

    const taxAmount = grossInterest * taxRate[tax];
    const netInterest = grossInterest - taxAmount;

    return {
      amount,
      period,
      grossInterest,
      taxAmount,
      netInterest,
      total: amount + netInterest,
    };
  }, [mode, principal, months, rate, tax]);

  return (
    <div className="space-y-4">
      <div className="flex rounded-xl bg-slate-100 p-1 text-sm font-semibold">
        {(
          [
            { value: "deposit", label: "예금 (만기 일시)" },
            { value: "installment", label: "적금 (매월 납입)" },
          ] as { value: Mode; label: string }[]
        ).map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setMode(option.value)}
            aria-pressed={mode === option.value}
            className={`flex-1 rounded-lg px-3 py-2 transition ${
              mode === option.value
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-xs font-semibold text-slate-500">
          {mode === "deposit" ? "예치 원금 (원)" : "매월 납입액 (원)"}
          <input
            inputMode="numeric"
            value={principal}
            onChange={(event) => setPrincipal(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-right text-base font-semibold text-slate-900 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
          />
        </label>

        <label className="flex flex-col gap-1 text-xs font-semibold text-slate-500">
          기간 (개월)
          <input
            inputMode="numeric"
            value={months}
            onChange={(event) => setMonths(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-right text-base font-semibold text-slate-900 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
          />
        </label>

        <label className="flex flex-col gap-1 text-xs font-semibold text-slate-500">
          연이율 (%)
          <input
            inputMode="decimal"
            value={rate}
            onChange={(event) => setRate(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-right text-base font-semibold text-slate-900 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
          />
        </label>

        <label className="flex flex-col gap-1 text-xs font-semibold text-slate-500">
          이자 과세
          <select
            value={tax}
            onChange={(event) => setTax(event.target.value as TaxType)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-base font-semibold text-slate-900 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
          >
            {(Object.keys(taxLabel) as TaxType[]).map((key) => (
              <option key={key} value={key}>
                {taxLabel[key]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="rounded-2xl bg-slate-900 p-5 text-white">
        <p className="text-xs font-semibold text-emerald-300">
          세후 이자 (실수령)
        </p>
        <p className="mt-1 text-3xl font-bold tracking-tight">
          {won(result.netInterest)}
        </p>
        <p className="mt-1 text-sm text-slate-300">
          만기 수령액 <span className="font-semibold text-white">{won(result.total)}</span>
        </p>

        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-xl bg-white/5 p-3">
            <dt className="text-xs text-slate-400">세전 이자</dt>
            <dd className="mt-0.5 font-semibold">{won(result.grossInterest)}</dd>
          </div>
          <div className="rounded-xl bg-white/5 p-3">
            <dt className="text-xs text-slate-400">이자 과세액</dt>
            <dd className="mt-0.5 font-semibold">{won(result.taxAmount)}</dd>
          </div>
        </dl>
      </div>

      <p className="text-xs leading-relaxed text-slate-500">
        단리 기준 간이 계산입니다. 적금은 매월 같은 금액을 납입한다고 가정하며,
        우대금리·중도해지·이자 지급 방식(월복리 등)에 따라 실제 금액은 달라집니다.
      </p>
    </div>
  );
}
