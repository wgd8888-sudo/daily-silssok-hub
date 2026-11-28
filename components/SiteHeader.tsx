import Link from "next/link";

const nav = [
  { href: "/quiz", label: "공공기관 퀴즈" },
  { href: "/calc", label: "생활 계산기" },
  { href: "/benefits", label: "지원금 가이드" },
  { href: "/deals", label: "핫딜 체크리스트" },
];

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-600 text-base font-bold text-white">
            실
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-base font-bold tracking-tight text-slate-900">
              실속허브
            </span>
            <span className="text-[11px] font-medium text-emerald-700">
              매일 갱신되는 생활 정보
            </span>
          </span>
        </Link>

        <nav
          aria-label="주요 메뉴"
          className="-mx-1 ml-auto flex items-center gap-1 overflow-x-auto px-1 text-sm font-medium text-slate-600"
        >
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap rounded-lg px-3 py-2 transition hover:bg-emerald-50 hover:text-emerald-700"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
