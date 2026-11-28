"use client";

import * as React from "react";
import { animate, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/** 값이 바뀔 때 숫자가 부드럽게 굴러가는 카운터. */
export function AnimatedNumber({
  value,
  format,
  duration = 0.8,
  className,
}: {
  value: number;
  format?: (value: number) => string;
  duration?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const formatRef = React.useRef(format);
  const previousRef = React.useRef(0);
  const reduceMotion = useReducedMotion();

  formatRef.current = format;

  const render = React.useCallback((input: number) => {
    const formatter = formatRef.current;
    return formatter ? formatter(input) : Math.round(input).toLocaleString("ko-KR");
  }, []);

  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const from = previousRef.current;
    previousRef.current = value;

    if (reduceMotion || !Number.isFinite(value)) {
      node.textContent = render(value);
      return;
    }

    // 값이 바뀔 때는 0이 아니라 직전 값에서 이어서 굴러가게 한다.
    const controls = animate(from, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate(latest) {
        node.textContent = render(latest);
      },
    });

    return () => controls.stop();
  }, [value, duration, reduceMotion, render]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {render(Number.isFinite(value) ? value : 0)}
    </span>
  );
}
