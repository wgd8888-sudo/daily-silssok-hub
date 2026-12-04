import Link from "next/link";
import { ArrowUpRight, Wallet } from "lucide-react";

const links = [
  { href: "/quiz", label: "공공기관 퀴즈·경품" },
  { href: "/calc", label: "생활 계산기 5종" },
  { href: "/ai", label: "AI 구독·API 비교" },
  { href: "/benefits", label: "지원금 가이드" },
  { href: "/deals", label: "핫딜 큐레이션" },
  { href: "/3d", label: "3D 도안·출력 대행" },
];

const siteLinks = [
  { href: "/about", label: "사이트 소개" },
  { href: "/privacy", label: "개인정보처리방침" },
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-zinc-200/80 bg-white dark:border-zinc-800/80 dark:bg-zinc-950">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.6fr_1fr_1fr] lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-400 via-brand-500 to-teal-500 text-white">
              <Wallet className="h-4 w-4" aria-hidden />
            </span>
            <span className="text-sm font-extrabold tracking-tight text-zinc-900 dark:text-white">
              실속허브
            </span>
          </div>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
            공공기관 퀴즈·설문 경품, 정부·지자체 지원금, 생활 계산기, AI 구독
            요금 비교, 생필품 최저가 체크리스트, 무료 3D 도안과 출력 대행까지
            한곳에 모은 생활 정보 사이트입니다. 데이터는 공개된 공식 공지와 요금
            페이지를 기준으로 정리합니다.
          </p>
          <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-zinc-50 px-3 py-1.5 text-[11px] font-medium text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
            설치·회원가입 없이 무료로 이용
          </p>
        </div>

        <div>
          <h2 className="text-[13px] font-bold text-zinc-900 dark:text-white">
            바로가기
          </h2>
          <ul className="mt-4 space-y-2.5 text-[13px] text-zinc-500 dark:text-zinc-400">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  className="transition-colors hover:text-brand-700 dark:hover:text-brand-400"
                  href={link.href}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-[13px] font-bold text-zinc-900 dark:text-white">
            사이트 안내
          </h2>
          <ul className="mt-4 space-y-2.5 text-[13px] text-zinc-500 dark:text-zinc-400">
            {siteLinks.map((link) => (
              <li key={link.href}>
                <Link
                  className="transition-colors hover:text-brand-700 dark:hover:text-brand-400"
                  href={link.href}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <a
                className="inline-flex items-center gap-1 transition-colors hover:text-brand-700 dark:hover:text-brand-400"
                href="https://github.com/wgd8888-sudo/daily-silssok-hub/issues"
                target="_blank"
                rel="noopener noreferrer"
              >
                문의·오류 신고
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-zinc-200/60 dark:border-zinc-800/60">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-6 text-[11.5px] leading-relaxed text-zinc-400 sm:px-6 lg:px-8">
          <p>
            © 2026 실속허브. 본 사이트는 공공기관이 운영하는 공식 사이트가 아닙니다.
            행사 내용과 일정은 주최 기관의 공지가 우선하며, 참여 전 공식 페이지에서
            다시 확인하세요.
          </p>
        </div>
      </div>
    </footer>
  );
}
