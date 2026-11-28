"use client";

import * as React from "react";
import { Slider } from "@/components/ui/Slider";
import { cn } from "@/lib/utils";

/** 라벨 + 직접 입력 + 슬라이더를 한 묶음으로 제공하는 계산기 입력 */
export function SliderField({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  sliderMin,
  sliderMax,
  unit,
  hint,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  min?: number;
  max?: number;
  step?: number;
  sliderMin?: number;
  sliderMax?: number;
  unit?: string;
  hint?: string;
  className?: string;
}) {
  const id = React.useId();
  const numeric = Number(value.replaceAll(",", ""));
  const safe = Number.isFinite(numeric) ? numeric : 0;

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between gap-3">
        <label
          htmlFor={id}
          className="text-xs font-semibold text-zinc-600 dark:text-zinc-300"
        >
          {label}
        </label>
        <div className="relative">
          <input
            id={id}
            inputMode="decimal"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className={cn(
              "h-9 w-32 rounded-xl border border-zinc-200 bg-white px-2.5 text-right text-[13px] font-bold tabular-nums text-zinc-900 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50",
              unit ? "pr-9" : "",
            )}
          />
          {unit ? (
            <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-medium text-zinc-400">
              {unit}
            </span>
          ) : null}
        </div>
      </div>
      <Slider
        value={safe}
        min={sliderMin ?? min}
        max={sliderMax ?? max}
        step={step}
        onValueChange={(next) => onChange(String(next))}
        ariaLabel={label}
      />
      {hint ? (
        <div className="flex items-center justify-between text-[10.5px] text-zinc-400">
          <span>{hint}</span>
          <span className="tabular-nums">
            {(sliderMin ?? min).toLocaleString("ko-KR")} ~{" "}
            {(sliderMax ?? max).toLocaleString("ko-KR")}
          </span>
        </div>
      ) : null}
    </div>
  );
}
