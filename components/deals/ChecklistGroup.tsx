"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ChecklistGroup({
  index,
  title,
  description,
  items,
  href,
  hrefLabel,
}: {
  index: number;
  title: string;
  description: string;
  items: string[];
  href?: string;
  hrefLabel?: string;
}) {
  const [checked, setChecked] = useState<number[]>([]);
  const cleanTitle = title.replace(/^\d+\.\s*/, "");
  const reduceMotion = useReducedMotion();
  const progress = items.length === 0 ? 0 : (checked.length / items.length) * 100;

  function toggle(itemIndex: number) {
    setChecked((prev) =>
      prev.includes(itemIndex)
        ? prev.filter((value) => value !== itemIndex)
        : [...prev, itemIndex],
    );
  }

  return (
    <article className="flex h-full flex-col rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-[var(--shadow-card)] transition-shadow duration-300 hover:shadow-[var(--shadow-lift)] dark:border-zinc-800/80 dark:bg-zinc-900/50">
      <div className="flex items-start gap-3">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-teal-500 text-[12px] font-extrabold tabular-nums text-white shadow-[0_6px_14px_-8px_rgba(5,150,105,0.9)]">
          {index}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] font-bold tracking-tight text-zinc-900 dark:text-white">
            {cleanTitle}
          </h3>
          <p className="mt-0.5 text-[12px] leading-relaxed text-zinc-500 dark:text-zinc-400">
            {description}
          </p>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-brand-400 to-teal-400"
            animate={{ width: `${progress}%` }}
            transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 30 }}
          />
        </div>
        <span className="shrink-0 text-[10.5px] font-semibold tabular-nums text-zinc-400">
          {checked.length}/{items.length}
        </span>
      </div>

      <ul className="mt-3 space-y-1.5">
        {items.map((item, itemIndex) => {
          const isChecked = checked.includes(itemIndex);
          return (
            <li key={item}>
              <button
                type="button"
                role="checkbox"
                aria-checked={isChecked}
                onClick={() => toggle(itemIndex)}
                className={cn(
                  "flex w-full items-start gap-2.5 rounded-xl px-2 py-2 text-left text-[12.5px] leading-relaxed transition-colors",
                  isChecked
                    ? "bg-brand-50/70 text-zinc-400 line-through decoration-zinc-300 dark:bg-brand-500/10 dark:text-zinc-500"
                    : "text-zinc-600 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800/50",
                )}
              >
                <span
                  className={cn(
                    "relative mt-0.5 grid h-4.5 w-4.5 shrink-0 place-items-center rounded-md border transition-colors",
                    isChecked
                      ? "border-brand-500 bg-brand-500 text-white"
                      : "border-zinc-300 bg-white dark:border-zinc-600 dark:bg-zinc-900",
                  )}
                >
                  <AnimatePresence>
                    {isChecked ? (
                      <motion.span
                        key="check"
                        initial={reduceMotion ? false : { scale: 0.4, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.4, opacity: 0 }}
                        transition={{ duration: 0.16 }}
                      >
                        <Check className="h-3 w-3" strokeWidth={3} aria-hidden />
                      </motion.span>
                    ) : null}
                  </AnimatePresence>
                </span>
                <span>{item}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {href && hrefLabel ? (
        <Link
          href={href}
          className="mt-auto inline-flex items-center gap-1 pt-4 text-[12px] font-bold text-brand-700 transition hover:gap-1.5 dark:text-brand-300"
        >
          {hrefLabel}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      ) : null}
    </article>
  );
}
