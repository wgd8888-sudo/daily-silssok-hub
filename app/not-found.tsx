import Link from "next/link";
import { ArrowLeft, Calculator, Gift, SearchX } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl">
      <div className="relative overflow-hidden rounded-[2rem] border border-zinc-200/80 bg-white p-10 text-center shadow-[var(--shadow-card)] dark:border-zinc-800/80 dark:bg-zinc-900/50">
        <div aria-hidden className="mesh absolute inset-0 opacity-60" />
        <div className="relative">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900">
            <SearchX className="h-6 w-6" aria-hidden />
          </span>
          <p className="mt-5 text-[11px] font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
            404 Not Found
          </p>
          <h1 className="mt-2 text-[24px] font-extrabold tracking-tight text-zinc-900 dark:text-white">
            페이지를 찾을 수 없습니다
          </h1>
          <p className="mt-2 text-[13.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
            주소가 바뀌었거나 삭제된 페이지입니다. 아래에서 원하는 메뉴로 이동해
            주세요.
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-2">
            <Link href="/" className={buttonClass({ variant: "primary", size: "md" })}>
              <ArrowLeft className="h-4 w-4" aria-hidden />
              홈으로
            </Link>
            <Link href="/quiz" className={buttonClass({ variant: "outline", size: "md" })}>
              <Gift className="h-4 w-4" aria-hidden />
              진행중 이벤트
            </Link>
            <Link href="/calc" className={buttonClass({ variant: "outline", size: "md" })}>
              <Calculator className="h-4 w-4" aria-hidden />
              계산기
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
