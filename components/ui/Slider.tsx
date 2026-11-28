"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/** 네이티브 range 를 브랜드 스타일로 감싼 슬라이더. */
export function Slider({
  value,
  min,
  max,
  step = 1,
  onValueChange,
  ariaLabel,
  className,
}: {
  value: number;
  min: number;
  max: number;
  step?: number;
  onValueChange: (value: number) => void;
  ariaLabel: string;
  className?: string;
}) {
  const safeValue = Number.isFinite(value) ? value : min;
  const percent = Math.min(
    100,
    Math.max(0, ((safeValue - min) / Math.max(1e-9, max - min)) * 100),
  );

  return (
    <input
      type="range"
      className={cn("range", className)}
      min={min}
      max={max}
      step={step}
      value={Math.min(max, Math.max(min, safeValue))}
      aria-label={ariaLabel}
      onChange={(event) => onValueChange(Number(event.target.value))}
      style={{ ["--fill" as string]: `${percent}%` }}
    />
  );
}
