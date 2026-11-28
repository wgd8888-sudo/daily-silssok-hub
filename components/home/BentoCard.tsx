import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function BentoCard({
  href,
  icon,
  eyebrow,
  title,
  description,
  footer,
  className,
  accent = "brand",
}: {
  href: string;
  icon: React.ReactNode;
  eyebrow: string;
  title: string;
  description: string;
  footer?: React.ReactNode;
  className?: string;
  accent?: "brand" | "violet" | "amber" | "sky";
}) {
  const accentClass = {
    brand:
      "from-brand-500/15 to-teal-500/5 text-brand-700 dark:text-brand-300",
    violet: "from-violet-500/15 to-indigo-500/5 text-violet-700 dark:text-violet-300",
    amber: "from-amber-400/20 to-orange-500/5 text-amber-700 dark:text-amber-300",
    sky: "from-sky-500/15 to-cyan-500/5 text-sky-700 dark:text-sky-300",
  }[accent];

  const glowClass = {
    brand: "bg-brand-400/30",
    violet: "bg-violet-400/25",
    amber: "bg-amber-300/30",
    sky: "bg-sky-400/25",
  }[accent];

  return (
    <Link
      href={href}
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:border-zinc-300 hover:shadow-[var(--shadow-lift)] dark:border-zinc-800/80 dark:bg-zinc-900/60 dark:hover:border-zinc-700",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full blur-3xl transition-opacity duration-300 opacity-50 group-hover:opacity-90",
          glowClass,
        )}
      />
      <span
        className={cn(
          "relative grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br ring-1 ring-inset ring-white/40 dark:ring-white/10",
          accentClass,
        )}
      >
        {icon}
      </span>
      <p className="relative mt-4 text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
        {eyebrow}
      </p>
      <h3 className="relative mt-1 text-[16px] font-bold tracking-tight text-zinc-900 dark:text-white">
        {title}
      </h3>
      <p className="relative mt-1.5 text-[13px] leading-relaxed text-zinc-500 dark:text-zinc-400">
        {description}
      </p>
      <div className="relative mt-auto flex items-end justify-between gap-3 pt-4">
        <div className="text-[12px] font-semibold text-zinc-500 dark:text-zinc-400">
          {footer}
        </div>
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-zinc-200/80 bg-white text-zinc-500 transition-all duration-300 group-hover:border-brand-500 group-hover:bg-brand-500 group-hover:text-white dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
          <ArrowRight className="h-4 w-4" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
