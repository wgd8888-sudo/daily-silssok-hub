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
import { CirclePlus, Crown, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { decimal, toNumber, won } from "@/lib/format";
import { useTheme } from "@/components/ThemeProvider";
import { chartColors } from "@/lib/chart-theme";
import { ChartFrame } from "@/components/charts/ChartFrame";
import { ChartTooltipBox } from "@/components/charts/ChartTooltip";
import { Badge } from "@/components/ui/Badge";
import { ResultActions } from "@/components/ui/ResultActions";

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

const unitShort: Record<Unit, string> = {
  g: "/100g",
  ml: "/100ml",
  개: "/1개",
};

let nextId = 4;

const initialRows: Row[] = [
  { id: 1, name: "상품 A", price: "4900", amount: "500", unit: "g" },
  { id: 2, name: "상품 B", price: "8900", amount: "1000", unit: "g" },
  { id: 3, name: "상품 C", price: "12900", amount: "1500", unit: "g" },
];

export default function UnitPriceCalculator() {
  const [rows, setRows] = useState<Row[]>(initialRows);
  const { theme } = useTheme();
  const colors = chartColors(theme === "dark");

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
      {
        id: nextId++,
        name: `상품 ${prev.length + 1}`,
        price: "",
        amount: "",
        unit: "g",
      },
    ]);
  }

  function removeRow(id: number) {
    setRows((prev) => (prev.length > 2 ? prev.filter((row) => row.id !== id) : prev));
  }

  const ranked = computed.values
    .filter(
      (entry): entry is { row: Row; unitPrice: number } => entry.unitPrice !== null,
    )
    .sort((a, b) => a.unitPrice - b.unitPrice);

  const chartData = ranked.map(({ row, unitPrice }, index) => ({
    name: row.name || `상품 ${index + 1}`,
    label: `${decimal(unitPrice, row.unit === "개" ? 0 : 1)}원${unitShort[row.unit]}`,
    unitPrice,
    unit: row.unit,
    color:
      computed.bestByUnit.get(row.unit) === unitPrice ? colors.brand : colors.zinc,
  }));

  const summary =
    ranked.length === 0
      ? "[실속허브] 단위가격 비교 — 가격과 용량을 입력하면 비교 결과를 만들 수 있어요."
      : [
          "[실속허브] 단위가격 비교 결과",
          ...ranked.map(
            ({ row, unitPrice }, index) =>
              `${index + 1}. ${row.name || "이름 없음"} — ${won(unitPrice)}/${unitBaseLabel[row.unit]}`,
          ),
        ].join("\n");

  const hasAnyValue = computed.values.some((entry) => entry.unitPrice !== null);

  return (
    <div className="space-y-5">
      <div className="space-y-2.5">
        {computed.values.map(({ row, unitPrice }, index) => {
          const best =
            unitPrice !== null && computed.bestByUnit.get(row.unit) === unitPrice;
          return (
            <div
              key={row.id}
              className={cn(
                "rounded-2xl border bg-white p-3 transition-colors dark:bg-zinc-900/60",
                best
                  ? "border-brand-300/80 ring-1 ring-brand-500/10 dark:border-brand-500/40"
                  : "border-zinc-200/80 dark:border-zinc-800",
              )}
            >
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-12 sm:items-end">
                <label className="col-span-2 flex flex-col gap-1 sm:col-span-3">
                  <span className="text-[10.5px] font-semibold text-zinc-400">
                    상품명
                  </span>
                  <input
                    value={row.name}
                    onChange={(event) =>
                      updateRow(row.id, { name: event.target.value })
                    }
                    aria-label={`상품 ${index + 1} 이름`}
                    className="h-9 rounded-xl border border-zinc-200 bg-white px-2.5 text-[13px] font-semibold text-zinc-900 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                  />
                </label>

                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="text-[10.5px] font-semibold text-zinc-400">
                    가격 (원)
                  </span>
                  <input
                    inputMode="numeric"
                    value={row.price}
                    onChange={(event) =>
                      updateRow(row.id, { price: event.target.value })
                    }
                    aria-label={`${row.name} 가격`}
                    placeholder="0"
                    className="h-9 rounded-xl border border-zinc-200 bg-white px-2.5 text-right text-[13px] font-semibold tabular-nums text-zinc-900 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                  />
                </label>

                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="text-[10.5px] font-semibold text-zinc-400">
                    용량·수량
                  </span>
                  <input
                    inputMode="numeric"
                    value={row.amount}
                    onChange={(event) =>
                      updateRow(row.id, { amount: event.target.value })
                    }
                    aria-label={`${row.name} 용량 또는 수량`}
                    placeholder="0"
                    className="h-9 rounded-xl border border-zinc-200 bg-white px-2.5 text-right text-[13px] font-semibold tabular-nums text-zinc-900 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                  />
                </label>

                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="text-[10.5px] font-semibold text-zinc-400">
                    단위
                  </span>
                  <select
                    value={row.unit}
                    onChange={(event) =>
                      updateRow(row.id, { unit: event.target.value as Unit })
                    }
                    aria-label={`${row.name} 단위`}
                    className="h-9 rounded-xl border border-zinc-200 bg-white px-2 text-[13px] font-semibold text-zinc-800 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                  >
                    <option value="g">g</option>
                    <option value="ml">ml</option>
                    <option value="개">개</option>
                  </select>
                </label>

                <div className="col-span-1 flex flex-col items-end justify-center gap-1 rounded-xl bg-zinc-50 px-3 py-2 sm:col-span-2 sm:bg-transparent sm:px-0 sm:py-0 dark:bg-zinc-800/50 sm:dark:bg-transparent">
                  <span className="text-[10.5px] font-semibold text-zinc-400">
                    {unitBaseLabel[row.unit]}
                  </span>
                  <span
                    className={cn(
                      "text-[14px] font-extrabold tabular-nums",
                      best
                        ? "text-brand-700 dark:text-brand-300"
                        : "text-zinc-800 dark:text-zinc-100",
                    )}
                  >
                    {unitPrice === null
                      ? "-"
                      : `${decimal(unitPrice, row.unit === "개" ? 0 : 1)}원`}
                  </span>
                </div>

                <div className="col-span-2 flex items-center justify-between gap-2 sm:col-span-1 sm:justify-end">
                  {best ? (
                    <Badge tone="brand" className="sm:hidden">
                      <Crown className="h-3 w-3" aria-hidden />
                      최저가
                    </Badge>
                  ) : (
                    <span className="sm:hidden" />
                  )}
                  <button
                    type="button"
                    onClick={() => removeRow(row.id)}
                    disabled={rows.length <= 2}
                    aria-label={`${row.name} 삭제`}
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-zinc-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-zinc-400 dark:hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={addRow}
          className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-[12.5px] font-semibold text-brand-700 transition hover:bg-brand-100 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300 dark:hover:bg-brand-500/20"
        >
          <CirclePlus className="h-4 w-4" aria-hidden />
          상품 추가
        </button>
        <p className="text-[11px] text-zinc-400">
          g·ml은 100g·100ml 기준, 개는 1개 기준으로 계산합니다.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-[12px] font-bold text-zinc-700 dark:text-zinc-200">
              단위가격 비교
            </p>
            <p className="text-[10.5px] text-zinc-400">낮을수록 유리</p>
          </div>
          {hasAnyValue ? (
            <ChartFrame height={220} label="상품별 단위가격 비교 막대 차트">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 22, right: 6, bottom: 2, left: 6 }}
                  barCategoryGap={18}
                >
                  <CartesianGrid vertical={false} stroke={colors.grid} />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: colors.axis, fontSize: 11 }}
                  />
                  <YAxis hide />
                  <Tooltip
                    cursor={{ fill: colors.zincSoft }}
                    content={
                      <ChartTooltipBox
                        dark={theme === "dark"}
                        formatter={(value, entry) => {
                          const unit = (entry.payload?.unit as Unit) ?? "g";
                          return `${decimal(value, unit === "개" ? 0 : 1)}원${unitShort[unit]}`;
                        }}
                      />
                    }
                  />
                  <Bar dataKey="unitPrice" name="단위가격" radius={[8, 8, 2, 2]} maxBarSize={64}>
                    {chartData.map((entry, index) => (
                      <Cell key={`${entry.name}-${index}`} fill={entry.color} />
                    ))}
                    <LabelList
                      dataKey="label"
                      position="top"
                      fill={colors.text}
                      fontSize={10.5}
                      fontWeight={700}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartFrame>
          ) : (
            <div className="mt-4 grid h-[200px] place-items-center rounded-2xl border border-dashed border-zinc-200 text-[12.5px] text-zinc-400 dark:border-zinc-800">
              가격과 용량을 입력하면 막대 그래프가 나타납니다.
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-zinc-900 p-4 text-white dark:bg-zinc-900/90 dark:ring-1 dark:ring-white/10">
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-brand-300">
            <Crown className="h-3.5 w-3.5" aria-hidden />
            단위가격 순위
          </p>
          {ranked.length === 0 ? (
            <p className="mt-3 text-[12.5px] text-zinc-400">
              가격과 용량을 입력하면 순위가 만들어집니다.
            </p>
          ) : (
            <ol className="mt-3 space-y-1.5">
              {ranked.map(({ row, unitPrice }, index) => {
                const best = computed.bestByUnit.get(row.unit) === unitPrice;
                return (
                  <li
                    key={row.id}
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl px-2.5 py-2",
                      index === 0 ? "bg-brand-500/15 ring-1 ring-inset ring-brand-400/30" : "bg-white/5",
                    )}
                  >
                    <span
                      className={cn(
                        "grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-extrabold tabular-nums",
                        index === 0
                          ? "bg-brand-400 text-brand-950"
                          : "bg-white/10 text-zinc-300",
                      )}
                    >
                      {index + 1}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[12.5px] text-zinc-200">
                      {row.name || "이름 없음"}
                      <span className="ml-1 text-[10.5px] text-zinc-500">
                        {row.unit}
                      </span>
                    </span>
                    <span className="shrink-0 text-right text-[12.5px] font-bold tabular-nums">
                      {decimal(unitPrice, row.unit === "개" ? 0 : 1)}원
                      <span className="ml-1 text-[10px] font-normal text-zinc-400">
                        {unitBaseLabel[row.unit]}
                      </span>
                    </span>
                    {best && index > 0 ? (
                      <Crown className="h-3.5 w-3.5 shrink-0 text-brand-300" aria-hidden />
                    ) : null}
                  </li>
                );
              })}
            </ol>
          )}
          <ResultActions
            text={summary}
            title="단위가격 비교 결과"
            variant="glass"
            className="mt-4"
          />
        </div>
      </div>
    </div>
  );
}
