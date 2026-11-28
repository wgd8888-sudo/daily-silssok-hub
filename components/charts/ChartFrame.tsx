"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * 차트는 브라우저 폭을 측정해야 하므로 마운트 후에 그린다.
 * 서버 렌더 단계에서는 같은 높이의 스켈레톤을 보여 레이아웃 이동을 막는다.
 */
export function ChartFrame({
  height = 240,
  children,
  className,
  label = "차트",
}: {
  height?: number;
  children: React.ReactNode;
  className?: string;
  label?: string;
}) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => setMounted(true), []);

  return (
    <div
      style={{ height }}
      className={cn("relative w-full", className)}
      role="img"
      aria-label={label}
    >
      {mounted ? (
        children
      ) : (
        <div className="h-full w-full animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-800/60" />
      )}
    </div>
  );
}
