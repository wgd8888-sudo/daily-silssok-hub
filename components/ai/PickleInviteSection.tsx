import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarCheck,
  Calculator,
  Gift,
  Mail,
  Search,
  Sparkles,
  Ticket,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { PICKLE_INVITE_LINKS, PICKLE_TIPS, pickleGoPath } from "@/lib/pickle";

/** 팁 순서대로 붙는 아이콘 — lib/pickle.ts 의 PICKLE_TIPS 와 같은 순서다. */
const tipIcons = [Gift, Search, CalendarCheck, Mail, Calculator];

const inviteLinks = PICKLE_INVITE_LINKS;

/**
 * 링크 개수를 우리말 수사로 — 3 → "세", 4 → "네", 5 → "다섯".
 * 초대장을 더 넣거나 빼도 버튼 목록에 맞춰 문구가 따라간다.
 */
const inviteCountWord =
  ["", "한", "두", "세", "네", "다섯", "여섯"][inviteLinks.length] ??
  String(inviteLinks.length);

/**
 * 무료 AI 개인 비서 피클(Pickle) 소개 게시물.
 *
 * `/ai` 요금 비교 페이지에서 "돈을 쓰지 않고 AI를 쓰는 길"로 이어지는 자리에 둔다.
 * 초대 링크는 새 탭으로 열고, 목록의 링크를 모두 노출해 한쪽이 막혀도 들어올 수 있게 한다.
 */
export function PickleInviteSection() {
  return (
    <section
      id="pickle"
      aria-labelledby="pickle-title"
      className="relative scroll-mt-24 overflow-hidden rounded-[2rem] border border-violet-200/70 bg-white p-6 shadow-[var(--shadow-card)] dark:border-violet-500/25 dark:bg-zinc-900/60 sm:p-8"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-violet-300/30 blur-3xl dark:bg-violet-500/20"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 left-1/4 h-48 w-48 rounded-full bg-brand-300/25 blur-3xl dark:bg-brand-500/15"
      />

      <div className="relative">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="violet">
            <Sparkles className="h-3 w-3" aria-hidden />
            무료 AI 개인 비서
          </Badge>
          <Badge tone="outline" className="bg-white/60 backdrop-blur dark:bg-white/5">
            <CalendarCheck className="h-3 w-3" aria-hidden />
            매일 새벽 4시 한도 초기화
          </Badge>
          <Badge tone="outline" className="bg-white/60 backdrop-blur dark:bg-white/5">
            아이폰 · 안드로이드 앱
          </Badge>
        </div>

        <h2
          id="pickle-title"
          className="mt-4 text-[22px] font-extrabold leading-tight tracking-tight text-zinc-900 sm:text-[28px] dark:text-white"
        >
          무료 AI 개인 비서 &lsquo;피클(Pickle)&rsquo;
          <br className="hidden sm:block" /> 초대 링크로 시작하기
        </h2>

        <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-zinc-600 sm:text-[14.5px] dark:text-zinc-300">
          AI 구독료를 내지 않고도 매일 쓰는 개인 비서가 필요하다면, 일일 사용
          한도가 매일 새벽 4시에 다시 채워지는 피클을 먼저 써 보세요. 검색·일정
          정리부터 매일 반복되는 출석체크까지 맡길 수 있고, 쓰지 않은 한도는
          다음 날 다시 돌아옵니다.
        </p>

        <div className="mt-6 grid gap-5 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              이렇게 씁니다
            </p>
            <ul className="mt-3 space-y-3">
              {PICKLE_TIPS.map((tip, index) => {
                const Icon = tipIcons[index] ?? Sparkles;
                return (
                  <li key={tip.title} className="flex gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-violet-500/15 to-brand-500/5 text-violet-700 ring-1 ring-inset ring-white/40 dark:text-violet-300 dark:ring-white/10">
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                    <div>
                      <p className="text-[13.5px] font-bold text-zinc-900 dark:text-white">
                        {tip.title}
                      </p>
                      <p className="mt-0.5 text-[12.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                        {tip.body}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-3xl border border-zinc-800/60 bg-zinc-900 p-5 text-white shadow-[var(--shadow-card)] dark:border-zinc-700/60">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-violet-300">
              <Ticket className="h-3.5 w-3.5" aria-hidden />
              초대 링크
            </p>
            <p className="mt-2 text-[15px] font-extrabold leading-snug">
              아래 {inviteCountWord} 링크 중 아무거나 눌러도
              <br />
              같은 피클 초대장으로 갑니다
            </p>
            <p className="mt-2 text-[12px] leading-relaxed text-zinc-400">
              한쪽이 열리지 않으면 다른 링크를 눌러 주세요. 링크는 새 탭에서
              열립니다.
            </p>

            <div className="mt-4 space-y-2">
              {inviteLinks.map((link, index) => (
                <a
                  key={link.id}
                  href={pickleGoPath(link.slug)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClass({
                    variant: index === 0 ? "primary" : "glass",
                    size: "md",
                    className: "w-full justify-between",
                  })}
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </a>
              ))}
            </div>

            <p className="mt-3 flex gap-2 rounded-2xl bg-white/5 px-3 py-2.5 text-[11px] leading-relaxed text-zinc-400 ring-1 ring-inset ring-white/10">
              <BadgeCheck
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-300"
                aria-hidden
              />
              <span>
                초대 링크로 가입을 마치면 초대한 사람과 가입한 사람 모두
                &lsquo;한도 초기화 티켓&rsquo;을 받습니다. 지급 수량은 앱의 초대
                화면에 표시된 값을 따르며, 현금성 수수료는 없습니다.
              </span>
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-zinc-50/80 px-4 py-3 text-[11.5px] leading-relaxed text-zinc-500 ring-1 ring-inset ring-zinc-200/60 dark:bg-zinc-800/40 dark:text-zinc-400 dark:ring-zinc-700/50">
          <span className="inline-flex items-center gap-1.5">
            <Ticket className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" aria-hidden />
            구독료 없음 · 한도는 매일 04:00에 초기화
          </span>
          <span className="text-zinc-300 dark:text-zinc-600">|</span>
          <span>
            피클은 아이폰·안드로이드 앱으로 제공됩니다. 링크를 열면 피클 초대장이
            나옵니다.
          </span>
        </div>
      </div>
    </section>
  );
}

/**
 * 홈 화면용 짧은 추천 배너.
 * 설명은 /ai 의 게시물로 넘기고, 여기서는 초대 링크를 바로 누를 수 있게 한다.
 */
export function PickleInviteBanner() {
  return (
    <section
      aria-labelledby="pickle-banner-title"
      className="relative overflow-hidden rounded-[2rem] border border-violet-200/70 bg-gradient-to-br from-violet-50 via-white to-brand-50/60 p-6 shadow-[var(--shadow-card)] dark:border-violet-500/25 dark:from-violet-500/10 dark:via-zinc-900 dark:to-brand-500/10 sm:p-8"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-violet-300/40 blur-3xl dark:bg-violet-500/20"
      />
      <div className="relative grid gap-5 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <Badge tone="violet" className="bg-white/70 backdrop-blur dark:bg-white/10">
            <Sparkles className="h-3 w-3" aria-hidden />
            무료 · AI 개인 비서
          </Badge>
          <h2
            id="pickle-banner-title"
            className="mt-3 text-[19px] font-extrabold leading-tight tracking-tight text-zinc-900 sm:text-[22px] dark:text-white"
          >
            구독료 0원, 매일 새벽 4시에 다시 채워지는 AI 비서
          </h2>
          <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-300">
            피클(Pickle)에 출석체크·자료 검색·일정 정리를 맡기고, 남는 시간을
            쓰세요. 초대 링크로 시작하면 한도 초기화 티켓도 함께 받습니다.
          </p>
          <Link
            href="/ai#pickle"
            className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-bold text-violet-700 transition hover:gap-1.5 dark:text-violet-300"
          >
            피클 활용법과 초대 링크 자세히 보기
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>

        <div className="flex flex-col gap-2 sm:w-56">
          {inviteLinks.map((link, index) => (
            <a
              key={link.id}
              href={pickleGoPath(link.slug)}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass({
                variant: index === 0 ? "primary" : "outline",
                size: "sm",
                className:
                  index === 0
                    ? "w-full justify-between"
                    : "w-full justify-between bg-white/80 dark:bg-white/5",
              })}
            >
              <span>{link.label}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
