"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  Calculator,
  Gift,
  Landmark,
  Printer,
  Sparkles,
  Tag,
  Wallet,
} from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { buttonClass } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/quiz", label: "공공기관 퀴즈", shortLabel: "퀴즈", Icon: Gift },
  { href: "/calc", label: "생활 계산기", shortLabel: "계산기", Icon: Calculator },
  { href: "/ai", label: "AI 요금제", shortLabel: "AI", Icon: Sparkles },
  { href: "/benefits", label: "지원금 가이드", shortLabel: "지원금", Icon: Landmark },
  { href: "/deals", label: "핫딜 큐레이션", shortLabel: "핫딜", Icon: Tag },
  { href: "/3d", label: "3D 도안", shortLabel: "3D", Icon: Printer },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/70 bg-white/80 backdrop-blur-xl dark:border-zinc-800/70 dark:bg-zinc-950/75">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="group flex shrink-0 items-center gap-2.5">
          <span className="relative grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-brand-400 via-brand-500 to-teal-500 text-white shadow-[0_8px_20px_-10px_rgba(5,150,105,0.9)] transition-transform duration-300 group-hover:-rotate-6">
            <Wallet className="h-[18px] w-[18px]" aria-hidden />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-[15px] font-extrabold tracking-tight text-zinc-900 dark:text-white">
              실속허브
            </span>
            <span className="flex items-center gap-1 text-[11px] font-medium text-brand-700 dark:text-brand-400">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand-500" />
              </span>
              매일 갱신되는 생활 정보
            </span>
          </span>
        </Link>

        <nav
          aria-label="주요 메뉴"
          className="ml-auto hidden items-center gap-0.5 md:flex"
        >
          {nav.map(({ href, label, Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-xl px-2.5 py-2 text-[12.5px] font-semibold transition-colors",
                  active
                    ? "text-zinc-900 dark:text-white"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white",
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="header-nav-active"
                    className="absolute inset-0 rounded-xl border border-zinc-200/80 bg-zinc-100/80 dark:border-zinc-700/70 dark:bg-zinc-800/70"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 400, damping: 34 }
                    }
                  />
                ) : null}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <Icon className="h-[15px] w-[15px]" aria-hidden />
                  {label}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <ThemeToggle />
          <Link
            href="/calc"
            className={buttonClass({
              variant: "secondary",
              size: "sm",
              className: "hidden lg:inline-flex",
            })}
          >
            <Calculator className="h-4 w-4" aria-hidden />
            계산기 열기
          </Link>
        </div>
      </div>

      {/* 모바일: 가로 스크롤 메뉴 */}
      <div className="border-t border-zinc-200/60 px-3 pb-2 pt-1.5 dark:border-zinc-800/60 md:hidden">
        <nav
          aria-label="주요 메뉴 (모바일)"
          className="no-scrollbar flex items-center gap-1 overflow-x-auto"
        >
          {nav.map(({ href, shortLabel, Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-semibold transition-colors",
                  active
                    ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                    : "bg-zinc-100 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400",
                )}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden />
                {shortLabel}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
