import Link from "next/link";
import { ArrowDown } from "lucide-react";
import { aiSectionHref, aiSectionShortcuts } from "@/lib/ai-sections";

/**
 * `/ai` 위쪽의 섹션 바로가기 목차.
 *
 * 초대 게시물(피클·키링·뮤즈)이 세 개로 늘어나면서 모바일에서 요금 비교표까지
 * 스크롤이 길어졌다. 칩을 누르면 그 섹션으로 바로 뛴다.
 *
 * 칩 목록과 개수 문구는 `lib/ai-sections.ts` 가 만들고, 여기서는 그리기만 한다 —
 * 초대장을 더 넣어도 화면 문구가 어긋나지 않는다.
 */
export function AiSectionNav() {
  const shortcuts = aiSectionShortcuts();

  return (
    <nav
      aria-label="이 페이지에서 바로 가기"
      className="rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-[var(--shadow-card)] dark:border-zinc-800/80 dark:bg-zinc-900/50"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="text-[13px] font-bold text-zinc-900 dark:text-white">
          이 페이지에서 바로 가기
        </p>
        <p className="inline-flex items-center gap-1 text-[12px] text-zinc-500 dark:text-zinc-400">
          <ArrowDown className="h-3.5 w-3.5" aria-hidden />
          섹션 {shortcuts.length}곳
        </p>
      </div>

      <ul className="-mx-5 mt-3 flex snap-x snap-mandatory gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {shortcuts.map((shortcut) => (
          <li key={shortcut.id} className="shrink-0 snap-start">
            <Link
              href={aiSectionHref(shortcut.id)}
              className="group flex h-full flex-col rounded-2xl border border-zinc-200/90 bg-zinc-50/80 px-3.5 py-2.5 transition-colors hover:border-brand-300 hover:bg-brand-50/70 dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-brand-500/50 dark:hover:bg-brand-500/10"
            >
              <span className="text-[13px] font-bold text-zinc-900 dark:text-white">
                {shortcut.label}
              </span>
              <span className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                {shortcut.hint}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
