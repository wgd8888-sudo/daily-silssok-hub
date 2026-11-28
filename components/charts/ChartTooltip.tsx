"use client";

import * as React from "react";

type TooltipEntry = {
  name?: string | number;
  value?: number | string;
  color?: string;
  payload?: Record<string, unknown>;
};

/** Recharts 공통 툴팁 박스 */
export function ChartTooltipBox({
  active,
  payload,
  label,
  formatter,
  dark,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
  formatter?: (value: number, entry: TooltipEntry) => string;
  dark?: boolean;
}) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div
      className={
        dark
          ? "rounded-xl border border-white/10 bg-zinc-900/95 px-3 py-2 text-xs text-zinc-100 shadow-lg backdrop-blur"
          : "rounded-xl border border-zinc-200 bg-white/95 px-3 py-2 text-xs text-zinc-800 shadow-lg backdrop-blur"
      }
    >
      {label !== undefined && label !== "" ? (
        <p className="mb-1 font-bold">{label}</p>
      ) : null}
      <ul className="space-y-0.5">
        {payload.map((entry, index) => {
          const numeric =
            typeof entry.value === "number" ? entry.value : Number(entry.value);
          const shown =
            formatter && Number.isFinite(numeric)
              ? formatter(numeric, entry)
              : `${entry.value}`;
          return (
            <li key={`${entry.name}-${index}`} className="flex items-center gap-1.5">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ background: entry.color }}
              />
              <span className="opacity-70">{entry.name}</span>
              <span className="ml-auto font-semibold tabular-nums">{shown}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** 범례 한 줄 */
export function ChartLegend({
  items,
  className,
}: {
  items: { label: string; color: string; value?: string }[];
  className?: string;
}) {
  return (
    <ul className={className ?? "mt-4 grid gap-2 sm:grid-cols-3"}>
      {items.map((item) => (
        <li
          key={item.label}
          className="flex items-center gap-2 rounded-xl border border-zinc-200/70 bg-zinc-50/60 px-2.5 py-2 text-[12px] dark:border-zinc-800 dark:bg-zinc-800/40"
        >
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ background: item.color }}
          />
          <span className="text-zinc-500 dark:text-zinc-400">{item.label}</span>
          {item.value ? (
            <span className="ml-auto font-bold tabular-nums text-zinc-800 dark:text-zinc-100">
              {item.value}
            </span>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
