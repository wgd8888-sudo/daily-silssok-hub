import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  Gift,
  Landmark,
  ShieldCheck,
  Sparkles,
  Tag,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "사이트 소개",
  description:
    "실속허브는 공공기관 퀴즈·설문 경품, 정부 지원금, 생활 계산기, AI 구독 요금 비교, 생필품 체크리스트를 한곳에 모은 생활 정보 사이트입니다. 데이터 기준과 운영 원칙을 안내합니다.",
  alternates: { canonical: "/about" },
};

const features = [
  {
    Icon: Gift,
    title: "공공기관 퀴즈·설문 경품",
    body: "마감일, 경품, 참여 조건을 정리하고 D-Day를 표시합니다.",
  },
  {
    Icon: Calculator,
    title: "생활 계산기 5종",
    body: "단위가격 비교, 예적금 실수령액, 연봉 실수령액, 최저임금 알바 급여·주휴수당, 고향사랑기부제 세액공제·답례품까지 브라우저에서 바로 계산합니다.",
  },
  {
    Icon: Landmark,
    title: "지원금 가이드",
    body: "정부24·지자체 지원을 확인하고 신청하는 순서를 안내합니다.",
  },
  {
    Icon: Tag,
    title: "핫딜 큐레이션",
    body: "생필품·식품·가전·무료 혜택을 사는 기준가와 함께 모으고, 결제 전 점검 항목을 제공합니다.",
  },
  {
    Icon: Sparkles,
    title: "AI 구독·API 요금 비교",
    body: "구글·클로드·챗GPT와 CLI 가성비 구독을 월 비용·한도·API 키·공유 여부로 비교합니다.",
    wide: true,
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="relative overflow-hidden rounded-[2rem] border border-zinc-200/70 bg-white p-6 dark:border-zinc-800/70 dark:bg-zinc-900/40 sm:p-8">
        <div aria-hidden className="mesh absolute inset-0 opacity-70" />
        <div className="relative">
          <Badge tone="brand" className="bg-white/70 backdrop-blur dark:bg-white/10">
            About
          </Badge>
          <h1 className="mt-4 text-[26px] font-extrabold tracking-tight text-zinc-900 sm:text-[32px] dark:text-white">
            사이트 소개
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-zinc-600 dark:text-zinc-300">
            실속허브는 매일 확인해야 하는 생활 정보를 한곳에 모으는 사이트입니다.
          </p>
        </div>
      </header>

      <div className="space-y-7 rounded-3xl border border-zinc-200/80 bg-white p-6 text-[13.5px] leading-relaxed text-zinc-600 shadow-[var(--shadow-card)] dark:border-zinc-800/80 dark:bg-zinc-900/50 dark:text-zinc-300 sm:p-8">
        <section>
          <h2 className="text-[15px] font-bold text-zinc-900 dark:text-white">
            무엇을 제공하나요
          </h2>
          <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {features.map(({ Icon, title, body, wide }) => (
              <li
                key={title}
                className={
                  wide
                    ? "rounded-2xl border border-zinc-200/70 bg-zinc-50/60 p-3.5 dark:border-zinc-800 dark:bg-zinc-800/30 sm:col-span-2"
                    : "rounded-2xl border border-zinc-200/70 bg-zinc-50/60 p-3.5 dark:border-zinc-800 dark:bg-zinc-800/30"
                }
              >
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-white text-brand-600 ring-1 ring-inset ring-zinc-200/70 dark:bg-zinc-900 dark:text-brand-300 dark:ring-zinc-700">
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
                <p className="mt-2 text-[12.5px] font-bold text-zinc-900 dark:text-white">
                  {title}
                </p>
                <p className="mt-0.5 text-[12px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {body}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-[15px] font-bold text-zinc-900 dark:text-white">
            데이터 기준
          </h2>
          <p className="mt-2">
            이벤트 정보는 주최 기관이 공개한 공지를 기준으로 정리하며, 확인한 날짜를
            각 페이지에 표시합니다. 마감일이 지난 항목은 자동으로 ‘마감’으로
            표시합니다. 경품·일정은 주최 기관 사정으로 변경되거나 조기 종료될 수
            있으므로, 응모 전 반드시 공식 페이지에서 다시 확인하세요.
          </p>
          <p className="mt-2">
            AI 구독 요금은 각 제공자의 공식 요금 페이지에서 확인한 값만 쓰고,
            플랜마다 확인일과 출처 링크를 남깁니다. 한국 결제 화면의 부가세 포함
            가격과 달러 정가를 구분해 적으며, 달러 상품의 원화 환산은 기준 환율을
            함께 표시합니다.
          </p>
        </section>

        <section>
          <h2 className="flex items-center gap-1.5 text-[15px] font-bold text-zinc-900 dark:text-white">
            <ShieldCheck className="h-4 w-4 text-brand-600 dark:text-brand-400" aria-hidden />
            운영 원칙
          </h2>
          <ul className="mt-2 space-y-1.5">
            {[
              "공식 공지에 없는 내용은 추정하지 않고 비워 둡니다.",
              "과장된 수익·당첨 보장 표현을 쓰지 않습니다.",
              "이용자의 입력값을 수집하지 않습니다.",
              "요금·한도는 공식 페이지에서 확인한 값만 쓰고, 추정치를 사실처럼 적지 않습니다.",
              "이 사이트는 공공기관이 운영하는 공식 사이트가 아니며, 기관과 제휴 관계도 없습니다.",
            ].map((item) => (
              <li key={item} className="flex gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand-500" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-[15px] font-bold text-zinc-900 dark:text-white">문의</h2>
          <p className="mt-2">
            정보 오류 제보나 문의는{" "}
            <a
              className="font-semibold text-brand-700 underline underline-offset-2 dark:text-brand-300"
              href="https://github.com/wgd8888-sudo/daily-silssok-hub/issues"
              target="_blank"
              rel="noopener noreferrer"
            >
              이슈 트래커
            </a>
            로 남겨 주세요. 확인 후 반영하겠습니다. 자세한 개인정보 처리 기준은{" "}
            <Link
              className="font-semibold text-brand-700 underline underline-offset-2 dark:text-brand-300"
              href="/privacy"
            >
              개인정보처리방침
            </Link>
            을 참고하세요.
          </p>
        </section>
      </div>

      <Link
        href="/quiz"
        className="group flex items-center justify-between gap-3 rounded-3xl border border-brand-200/70 bg-gradient-to-br from-brand-50 to-teal-50/50 p-5 transition-colors hover:border-brand-300 dark:border-brand-500/20 dark:from-brand-500/10 dark:to-teal-500/5"
      >
        <div>
          <p className="text-[13.5px] font-bold text-brand-900 dark:text-brand-100">
            오늘 마감되는 이벤트부터 확인하세요
          </p>
          <p className="mt-0.5 text-[12px] text-brand-800/70 dark:text-brand-200/70">
            마감 임박 순으로 정리되어 있습니다.
          </p>
        </div>
        <ArrowRight className="h-4 w-4 shrink-0 text-brand-700 transition-transform group-hover:translate-x-1 dark:text-brand-300" aria-hidden />
      </Link>
    </div>
  );
}
