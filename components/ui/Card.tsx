import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-zinc-200/80 bg-white shadow-[var(--shadow-card)] dark:border-zinc-800/80 dark:bg-zinc-900/60",
        className,
      )}
      {...props}
    />
  );
}

export function CardTitle({
  className,
  ...props
}: React.ComponentProps<"h2">) {
  return (
    <h2
      className={cn(
        "text-[17px] font-bold tracking-tight text-zinc-900 dark:text-white",
        className,
      )}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      className={cn(
        "text-sm leading-relaxed text-zinc-500 dark:text-zinc-400",
        className,
      )}
      {...props}
    />
  );
}
