import * as React from "react";
import { cn } from "@/lib/utils";

export function Field({
  label,
  hint,
  htmlFor,
  className,
  children,
}: {
  label: string;
  hint?: string;
  htmlFor?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label
        htmlFor={htmlFor}
        className="flex items-baseline justify-between gap-2 text-xs font-semibold text-zinc-600 dark:text-zinc-300"
      >
        <span>{label}</span>
        {hint ? (
          <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
            {hint}
          </span>
        ) : null}
      </label>
      {children}
    </div>
  );
}

export function Input({
  className,
  ...props
}: React.ComponentProps<"input">) {
  return <input className={cn("field", className)} {...props} />;
}

/** 숫자 입력 + 단위 표시 */
export function NumberInput({
  unit,
  className,
  ...props
}: React.ComponentProps<"input"> & { unit?: string }) {
  return (
    <div className="relative">
      <input
        inputMode="numeric"
        className={cn("field pr-11 text-right tabular-nums", className)}
        {...props}
      />
      {unit ? (
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-zinc-400">
          {unit}
        </span>
      ) : null}
    </div>
  );
}
