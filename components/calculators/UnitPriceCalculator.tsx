"use client";

import { useMemo, useState } from "react";
import { decimal, toNumber, won } from "@/lib/format";

type Unit = "g" | "ml" | "개";

type Row = {
  id: number;
  name: string;
  price: string;
  amount: string;
  unit: Unit;
};

const unitBaseLabel: Record<Unit, string> = {
  g: "100g당",
  ml: "100ml당",
  개: "1개당",
};

let nextId = 4;

const initialRows: Row[] = [
  { id: 1, name: "상품 A", price: "4900", amount: "500", unit: "g" },
  { id: 2, name: "상품 B", price: "8900", amount: "1000", unit: "g" },
  { id: 3, name: "상품 C", price: "12900", amount: "1500", unit: "g" },
];

export default function UnitPriceCalculator() {
  const [rows, setRows] = useState<Row[]>(initialRows);

  const computed = useMemo(() => {
    const values = rows.map((row) => {
      const price = toNumber(row.price);
      const amount = toNumber(row.amount);
      const unitPrice =
        price > 0 && amount > 0
          ? row.unit === "개"
            ? price / amount
            : (price / amount) * 100
          : null;
      return { row, unitPrice };
    });

    const bestByUnit = new Map<Unit, number>();
    for (const { row, unitPrice } of values) {
      if (unitPrice === null) continue;
      const current = bestByUnit.get(row.unit);
      if (current === undefined || unitPrice < current) {
        bestByUnit.set(row.unit, unitPrice);
      }
    }

    return { values, bestByUnit };
  }, [rows]);

  function updateRow(id: number, patch: Partial<Row>) {
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    );
  }

  function addRow() {
    setRows((prev) => [
      ...prev,
      { id: nextId++, name: `상품 ${prev.length + 1}`, price: "", amount: "", unit: "g" },
    ]);
  }

  function removeRow(id: number) {
    setRows((prev) => (prev.length > 2 ? prev.filter((row) => row.id !== id) : prev));
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] border-separate border-spacing-y-2 text-sm">
          <thead>
            <tr className="text-left text-xs font-semibold text-slate-500">
              <th className="px-1 pb-1">상품명</th>
              <th className="px-1 pb-1">가격 (원)</th>
              <th className="px-1 pb-1">용량·수량</th>
              <th className="px-1 pb-1">단위</th>
              <th className="px-1 pb-1">단위가격</th>
              <th className="px-1 pb-1" />
            </tr>
          </thead>
          <tbody>
            {computed.values.map(({ row, unitPrice }) => {
              const best =
                unitPrice !== null && computed.bestByUnit.get(row.unit) === unitPrice;
              return (
                <tr key={row.id} className="rounded-xl bg-slate-50">
                  <td className="px-1 py-1">
                    <input
                      value={row.name}
                      onChange={(event) => updateRow(row.id, { name: event.target.value })}
                      aria-label="상품명"
                      className="w-full rounded-lg border border-slate-200 bg-white px-2 py-2 outline-none focus:border-emerald-400"
                    />
                  </td>
                  <td className="px-1 py-1">
                    <input
                      inputMode="numeric"
                      value={row.price}
                      onChange={(event) => updateRow(row.id, { price: event.target.value })}
                      aria-label="가격"
                      placeholder="0"
                      className="w-24 rounded-lg border border-slate-200 bg-white px-2 py-2 text-right outline-none focus:border-emerald-400"
                    />
                  </td>
                  <td className="px-1 py-1">
                    <input
                      inputMode="numeric"
                      value={row.amount}
                      onChange={(event) => updateRow(row.id, { amount: event.target.value })}
                      aria-label="용량 또는 수량"
                      placeholder="0"
                      className="w-24 rounded-lg border border-slate-200 bg-white px-2 py-2 text-right outline-none focus:border-emerald-400"
                    />
                  </td>
                  <td className="px-1 py-1">
                    <select
                      value={row.unit}
                      onChange={(event) =>
                        updateRow(row.id, { unit: event.target.value as Unit })
                      }
                      aria-label="단위"
                      className="rounded-lg border border-slate-200 bg-white px-2 py-2 outline-none focus:border-emerald-400"
                    >
                      <option value="g">g</option>
                      <option value="ml">ml</option>
                      <option value="개">개</option>
                    </select>
                  </td>
                  <td className="whitespace-nowrap px-1 py-1 text-right">
                    {unitPrice === null ? (
                      <span className="text-slate-400">-</span>
                    ) : (
                      <span className={best ? "font-bold text-emerald-700" : "text-slate-800"}>
                        {decimal(unitPrice, row.unit === "개" ? 0 : 1)}원
                        <span className="ml-1 text-[11px] font-normal text-slate-500">
                          /{unitBaseLabel[row.unit]}
                        </span>
                        {best ? (
                          <span className="ml-1 rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                            최저
                          </span>
                        ) : null}
                      </span>
                    )}
                  </td>
                  <td className="px-1 py-1 text-right">
                    <button
                      type="button"
                      onClick={() => removeRow(row.id)}
                      className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-400 hover:bg-white hover:text-rose-600"
                      aria-label={`${row.name} 삭제`}
                    >
                      삭제
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={addRow}
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-100"
        >
          + 상품 추가
        </button>
        <p className="text-xs text-slate-500">
          g·ml은 100g·100ml 기준, 개는 1개 기준으로 계산합니다.
        </p>
      </div>

      <div className="rounded-xl bg-slate-900 p-4 text-sm text-slate-100">
        <p className="text-xs font-semibold text-emerald-300">한눈에 보기</p>
        <ul className="mt-2 space-y-1">
          {computed.values
            .filter(({ unitPrice }) => unitPrice !== null)
            .sort((a, b) => (a.unitPrice ?? 0) - (b.unitPrice ?? 0))
            .map(({ row, unitPrice }) => (
              <li key={row.id} className="flex justify-between gap-3">
                <span className="truncate text-slate-300">
                  {row.name || "이름 없음"} ({row.unit})
                </span>
                <span className="shrink-0 font-semibold">
                  {won(unitPrice ?? 0)} /{unitBaseLabel[row.unit]}
                </span>
              </li>
            ))}
          {computed.values.every(({ unitPrice }) => unitPrice === null) ? (
            <li className="text-slate-400">가격과 용량을 입력하면 비교가 시작됩니다.</li>
          ) : null}
        </ul>
      </div>
    </div>
  );
}
