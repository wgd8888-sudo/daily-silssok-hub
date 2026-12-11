import { ArrowUpRight, BadgeCheck, Gift, KeyRound, Sparkles, Ticket, Users } from "lucide-react";
import MuseCodeCopyButton from "@/components/ai/MuseCodeCopyButton";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import {
  MUSE_INVITE_CODES,
  MUSE_INVITE_NOTICE,
  MUSE_JOIN_URL,
  museCodeBadge,
  museCountWord,
  museGoPath,
  museInviteCodes,
} from "@/lib/muse";

const invites = MUSE_INVITE_CODES;

/** 코드 개수를 우리말 수사로 — 2 → "두". 목록을 늘리거나 줄여도 문구가 따라간다. */
const inviteCountWord = museCountWord(invites.length);

/** 실제로 보이는 코드 수 — "초대 코드 2 개" 의 2. */
const inviteCodeCount = museInviteCodes().length;

/**
 * 뮤즈(Muse) 초대 코드 게시물.
 *
 * `/ai` 에서 피클·키링 다음 자리에 둔다. 셋 다 "구독료를 내지 않고 AI를 쓰는 길"이라
 * 한 자리에서 견주어 볼 수 있다. 피클·키링과 달리 코드가 곧 초대장이라서,
 * 버튼은 링크 이동보다 코드 복사를 앞세우고 그 옆에 가입 주소(`/go/muse-N`)를 둔다.
 *
 * 확인된 것만 적는다 — 코드 두 개, 가입 주소, 그리고 운영자가 받은 혜택 안내 문구.
 * 뮤즈의 요금제·무료 한도·가입 조건은 확인되지 않아 화면에 넣지 않는다.
 */
export function MuseInviteSection() {
  return (
    <section
      id="muse"
      aria-labelledby="muse-title"
      className="relative scroll-mt-24 overflow-hidden rounded-[2rem] border border-sky-200/70 bg-white p-6 shadow-[var(--shadow-card)] dark:border-sky-500/25 dark:bg-zinc-900/60 sm:p-8"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-sky-300/30 blur-3xl dark:bg-sky-500/20"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 left-1/4 h-48 w-48 rounded-full bg-brand-300/20 blur-3xl dark:bg-brand-500/15"
      />

      <div className="relative">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            tone="sky"
            className="bg-sky-50 text-sky-700 ring-sky-200/80 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/25"
          >
            <Sparkles className="h-3 w-3" aria-hidden />
            초대 코드 AI 에이전트
          </Badge>
          <Badge tone="outline" className="bg-white/60 backdrop-blur dark:bg-white/5">
            <KeyRound className="h-3 w-3" aria-hidden />
            Muse · muse.ai
          </Badge>
          <Badge tone="outline" className="bg-white/60 backdrop-blur dark:bg-white/5">
            <Ticket className="h-3 w-3" aria-hidden />
            초대 코드 {inviteCountWord} 개
          </Badge>
        </div>

        <h2
          id="muse-title"
          className="mt-4 text-[22px] font-extrabold leading-tight tracking-tight text-zinc-900 sm:text-[28px] dark:text-white"
        >
          뮤즈(Muse) 초대 코드로 시작하기
        </h2>

        <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-zinc-600 sm:text-[14.5px] dark:text-zinc-300">
          뮤즈는 나를 위한 개인 AI 에이전트(Muse — Your Personal AI Agent)입니다.
          운영자가 받은 초대 코드 {inviteCountWord} 개를 그대로 적어 두었습니다.
          코드를 복사해 가입한 뒤 48시간이 지나기 전에 설정에서 입력하면, 코드를
          넣은 사람과 코드를 나눠 준 사람 모두 Muse 토큰 10억 개를 받는다고
          안내되어 있습니다.
        </p>

        <div className="mt-6 grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch">
          <div className="flex flex-col gap-3">
            <div className="flex gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-sky-500/15 to-brand-500/5 text-sky-700 ring-1 ring-inset ring-white/40 dark:text-sky-300 dark:ring-white/10">
                <Ticket className="h-4 w-4" aria-hidden />
              </span>
              <div>
                <p className="text-[13.5px] font-bold text-zinc-900 dark:text-white">
                  코드는 {inviteCountWord} 개, 하나만 넣으면 됩니다
                </p>
                <p className="mt-0.5 text-[12.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {MUSE_INVITE_CODES.map((invite) => invite.code).join(" · ")} 는
                  각각 다른 초대 코드입니다. 둘 다 같은 가입 주소로 가니, 편한
                  쪽 하나를 복사해 쓰면 됩니다.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-sky-500/15 to-brand-500/5 text-sky-700 ring-1 ring-inset ring-white/40 dark:text-sky-300 dark:ring-white/10">
                <Gift className="h-4 w-4" aria-hidden />
              </span>
              <div>
                <p className="text-[13.5px] font-bold text-zinc-900 dark:text-white">
                  가입한 뒤 48시간 이내, 설정에서 입력
                </p>
                <p className="mt-0.5 text-[12.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  초대 안내는 가입한 뒤 48시간 이내에 설정에서 코드를 넣는 것을
                  조건으로 적고 있습니다. 가입하자마자 넣어 두면 시간을 놓칠 일이
                  없습니다.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-sky-500/15 to-brand-500/5 text-sky-700 ring-1 ring-inset ring-white/40 dark:text-sky-300 dark:ring-white/10">
                <Users className="h-4 w-4" aria-hidden />
              </span>
              <div>
                <p className="text-[13.5px] font-bold text-zinc-900 dark:text-white">
                  혜택은 양쪽 모두에게
                </p>
                <p className="mt-0.5 text-[12.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  코드를 넣은 사람과 코드를 나눠 준 사람이 함께 Muse 토큰 10억
                  개를 받습니다. 피클·키링처럼 한쪽에 몰아 쓰고 남는 자리에
                  뮤즈를 더해도 됩니다.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-sky-500/15 to-brand-500/5 text-sky-700 ring-1 ring-inset ring-white/40 dark:text-sky-300 dark:ring-white/10">
                <KeyRound className="h-4 w-4" aria-hidden />
              </span>
              <div>
                <p className="text-[13.5px] font-bold text-zinc-900 dark:text-white">
                  복사한 코드는 설정 화면에 그대로 붙여 넣기
                </p>
                <p className="mt-0.5 text-[12.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  대소문자를 눈으로 옮겨 적기 쉬운 여섯 자리라, 코드 옆 복사
                  버튼을 누르면 그대로 클립보드에 담깁니다. 붙여 넣을 곳은
                  가입한 뒤의 설정 화면입니다.
                </p>
              </div>
            </div>

            <p className="mt-auto flex gap-2 rounded-2xl bg-zinc-50/80 px-3 py-2.5 text-[11px] leading-relaxed text-zinc-500 ring-1 ring-inset ring-zinc-200/60 dark:bg-zinc-800/40 dark:text-zinc-400 dark:ring-zinc-700/50">
              <BadgeCheck
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400"
                aria-hidden
              />
              <span>
                운영자가 받은 초대 안내입니다. 뮤즈의 요금제·무료 한도·가입
                조건은 확인하지 않아 적지 않았고, 실제 조건은 muse.ai 안내를
                따릅니다. 링크를 눌러도 결제는 일어나지 않습니다.
              </span>
            </p>
          </div>

          <div className="flex flex-col rounded-3xl border border-zinc-800/60 bg-zinc-900 p-5 text-white shadow-[var(--shadow-card)] dark:border-zinc-700/60">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-300">
              <Ticket className="h-3.5 w-3.5" aria-hidden />
              초대 코드
            </p>
            <p className="mt-2 text-[15px] font-extrabold leading-snug">
              코드를 복사해 가입한 뒤
              <br />
              설정에서 그대로 붙여 넣으세요
            </p>
            <p className="mt-2 text-[12px] leading-relaxed text-zinc-400">
              가입 주소는 둘 다 같습니다. 코드만 다릅니다.
            </p>

            <div className="mt-4 grid gap-2">
              {invites.map((invite, index) => (
                <div
                  key={invite.id}
                  className="rounded-2xl bg-white/5 p-3.5 ring-1 ring-inset ring-white/10"
                >
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-400">
                    {index + 1}번 코드
                  </p>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                    <span
                      className="font-mono text-[22px] font-extrabold tracking-[0.12em] text-white"
                      title={museCodeBadge(invite, index)}
                    >
                      {invite.code}
                    </span>
                    <MuseCodeCopyButton code={invite.code} />
                  </div>
                  <a
                    href={museGoPath(invite.slug)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonClass({
                      variant: "inverse",
                      size: "sm",
                      className: "mt-2 w-full justify-between",
                    })}
                  >
                    <span>{invite.label}로 뮤즈 가입</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                  </a>
                </div>
              ))}
            </div>

            <p className="mt-auto pt-3 text-[11px] leading-relaxed text-zinc-400">
              두 버튼 모두{" "}
              <span className="text-zinc-300">{MUSE_JOIN_URL.replace("https://", "")}</span>
              로 갑니다. 새 탭에서 열립니다.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-zinc-50/80 px-4 py-3 text-[11.5px] leading-relaxed text-zinc-500 ring-1 ring-inset ring-zinc-200/60 dark:bg-zinc-800/40 dark:text-zinc-400 dark:ring-zinc-700/50">
          <span className="inline-flex items-center gap-1.5">
            <KeyRound className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden />
            초대 코드 {inviteCodeCount} 개 · 가입 주소 1곳
          </span>
          <span className="text-zinc-300 dark:text-zinc-600">|</span>
          <span>
            &lsquo;{MUSE_INVITE_NOTICE}&rsquo; &mdash; 초대 안내에 적힌 문구
            그대로입니다.
          </span>
        </div>
      </div>
    </section>
  );
}
