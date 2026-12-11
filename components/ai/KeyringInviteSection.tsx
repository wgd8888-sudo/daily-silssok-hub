import { ArrowRight, ArrowUpRight, BadgeCheck, KeyRound, Smartphone, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { KEYRING_INVITE_LINKS, keyringGoPath } from "@/lib/keyring";

const inviteLinks = KEYRING_INVITE_LINKS;

/** 링크 개수를 우리말 수사로 — 3 → "세", 4 → "네". */
const inviteCountWord =
  ["", "한", "두", "세", "네", "다섯", "여섯"][inviteLinks.length] ??
  String(inviteLinks.length);

/** 목록에 들어 있는 추천인 코드를 순서대로 중복 없이 — "2TMT5H9Z · CXFERDZQ · DU2RZNZZ · 247WRD9T". */
const inviteCodes = [...new Set(inviteLinks.map((link) => link.code))];

/**
 * 키링(Keyring) 추천인 코드 게시물.
 *
 * `/ai` 요금 비교 페이지에서 피클 초대장 바로 다음에 둔다. 둘 다 "구독료를 내지
 * 않고 AI 비서를 쓰는 길"이라 한 자리에서 견주어 볼 수 있다.
 * 링크는 모두 새 탭으로 열고, 어느 링크가 눌리는지는 `/go/keyring-N` 에서 센다.
 */
export function KeyringInviteSection() {
  return (
    <section
      id="keyring"
      aria-labelledby="keyring-title"
      className="relative scroll-mt-24 overflow-hidden rounded-[2rem] border border-teal-200/70 bg-white p-6 shadow-[var(--shadow-card)] dark:border-teal-500/25 dark:bg-zinc-900/60 sm:p-8"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-teal-300/30 blur-3xl dark:bg-teal-500/20"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 left-1/4 h-48 w-48 rounded-full bg-brand-300/20 blur-3xl dark:bg-brand-500/15"
      />

      <div className="relative">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="brand" className="bg-teal-50 text-teal-700 ring-teal-200/80 dark:bg-teal-500/10 dark:text-teal-300 dark:ring-teal-500/25">
            <KeyRound className="h-3 w-3" aria-hidden />
            초대제 AI 비서
          </Badge>
          <Badge tone="outline" className="bg-white/60 backdrop-blur dark:bg-white/5">
            <Smartphone className="h-3 w-3" aria-hidden />
            휴대폰 번호로 시작
          </Badge>
          <Badge tone="outline" className="bg-white/60 backdrop-blur dark:bg-white/5">
            추천인 링크 {inviteCountWord} 개
          </Badge>
        </div>

        <h2
          id="keyring-title"
          className="mt-4 text-[22px] font-extrabold leading-tight tracking-tight text-zinc-900 sm:text-[28px] dark:text-white"
        >
          키링(Keyring) 추천인 코드로 시작하기
        </h2>

        <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-zinc-600 sm:text-[14.5px] dark:text-zinc-300">
          키링은 스마트폰에서 나만의 AI 비서를 쓰는 앱입니다. 초대 링크로 들어가
          휴대폰 번호를 연결하면 그 번호로 초대장이 이어지고, 앱 안내를 따라
          시작하면 됩니다. 아래 링크는 모두 운영자가 받은 키링 초대장으로 가며,
          새 탭에서 열립니다.
        </p>

        <div className="mt-6 grid gap-5 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div className="space-y-3">
            <div className="flex gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-teal-500/15 to-brand-500/5 text-teal-700 ring-1 ring-inset ring-white/40 dark:text-teal-300 dark:ring-white/10">
                <KeyRound className="h-4 w-4" aria-hidden />
              </span>
              <div>
                <p className="text-[13.5px] font-bold text-zinc-900 dark:text-white">
                  추천인 코드는 {inviteCodes.join(" · ")}
                </p>
                <p className="mt-0.5 text-[12.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  네 링크는 추천인 코드가 모두 다릅니다. 코드를 직접 입력하는
                  화면이 나오면, 누른 링크에 들어 있는 값을 번호대로 그대로 쓰면
                  됩니다.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-teal-500/15 to-brand-500/5 text-teal-700 ring-1 ring-inset ring-white/40 dark:text-teal-300 dark:ring-white/10">
                <Smartphone className="h-4 w-4" aria-hidden />
              </span>
              <div>
                <p className="text-[13.5px] font-bold text-zinc-900 dark:text-white">
                  링크를 열면 초대장이 번호에 연결됩니다
                </p>
                <p className="mt-0.5 text-[12.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  초대장 화면에서 &lsquo;시작하기&rsquo;를 누르고 안내에 따라
                  번호를 확인하면 가입이 끝납니다. 한 링크가 열리지 않으면 다른
                  링크를 눌러 주세요.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-teal-500/15 to-brand-500/5 text-teal-700 ring-1 ring-inset ring-white/40 dark:text-teal-300 dark:ring-white/10">
                <Sparkles className="h-4 w-4" aria-hidden />
              </span>
              <div>
                <p className="text-[13.5px] font-bold text-zinc-900 dark:text-white">
                  무료 AI 비서는 한쪽만 고르지 않아도 됩니다
                </p>
                <p className="mt-0.5 text-[12.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  위의 피클(Pickle)과 쓰임이 겹칩니다. 매일 반복되는 일은 한쪽에
                  몰아 맡기고, 남는 한도는 다른 쪽에 쓰는 편이 낫습니다.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-zinc-800/60 bg-zinc-900 p-5 text-white shadow-[var(--shadow-card)] dark:border-zinc-700/60">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-teal-300">
              <KeyRound className="h-3.5 w-3.5" aria-hidden />
              추천인 링크
            </p>
            <p className="mt-2 text-[15px] font-extrabold leading-snug">
              아래 {inviteCountWord} 링크 중 아무거나 눌러도
              <br />
              운영자가 받은 키링 초대장으로 갑니다
            </p>
            <p className="mt-2 text-[12px] leading-relaxed text-zinc-400">
              링크는 새 탭에서 열립니다.
            </p>

            <div className="mt-4 space-y-2">
              {inviteLinks.map((link, index) => (
                <a
                  key={link.id}
                  href={keyringGoPath(link.slug)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClass({
                    variant: index === 0 ? "primary" : "glass",
                    size: "md",
                    className: "w-full justify-between",
                  })}
                >
                  <span className="truncate">{link.label}</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden />
                </a>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {inviteLinks.map((link, index) => (
                <span
                  key={`${link.id}-code`}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/5 px-2 py-1 font-mono text-[10.5px] text-zinc-300 ring-1 ring-inset ring-white/10"
                >
                  {index + 1}번 · {link.code}
                </span>
              ))}
            </div>

            <p className="mt-3 flex gap-2 rounded-2xl bg-white/5 px-3 py-2.5 text-[11px] leading-relaxed text-zinc-400 ring-1 ring-inset ring-white/10">
              <BadgeCheck
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-300"
                aria-hidden
              />
              <span>
                운영자가 받은 추천(초대) 링크입니다. 링크를 눌러도 결제는 일어나지
                않고, 가입·이용 조건과 혜택은 키링 앱 안내를 따릅니다.
              </span>
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-zinc-50/80 px-4 py-3 text-[11.5px] leading-relaxed text-zinc-500 ring-1 ring-inset ring-zinc-200/60 dark:bg-zinc-800/40 dark:text-zinc-400 dark:ring-zinc-700/50">
          <span className="inline-flex items-center gap-1.5">
            <KeyRound className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" aria-hidden />
            초대 링크 {inviteCountWord} 개 · 추천인 코드 {inviteCodes.length} 종
          </span>
          <span className="text-zinc-300 dark:text-zinc-600">|</span>
          <span>
            키링은 스마트폰 앱입니다. 링크를 열면 초대장 화면이 나오고, 앱 설치
            안내가 이어집니다.
          </span>
        </div>
      </div>
    </section>
  );
}

/**
 * 피클 배너 아래에 붙는 한 줄 안내.
 * 홈에서는 피클 버튼 여섯 개로 이미 길어서, 키링은 링크를 나열하지 않고
 * `/ai#keyring` 게시물로 넘긴다.
 */
export function KeyringInviteStrip() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-teal-200/70 bg-teal-50/60 px-4 py-3 dark:border-teal-500/25 dark:bg-teal-500/10">
      <p className="text-[12.5px] leading-relaxed text-zinc-600 dark:text-zinc-300">
        <span className="font-bold text-teal-700 dark:text-teal-300">
          키링(Keyring)
        </span>{" "}
        추천인 코드도 {inviteCountWord} 개 준비돼 있어요.
      </p>
      <a
        href="/ai#keyring"
        className="inline-flex items-center gap-1 text-[12.5px] font-bold text-teal-700 transition hover:gap-1.5 dark:text-teal-300"
      >
        키링 추천인 코드 보기
        <ArrowRight className="h-3.5 w-3.5" aria-hidden />
      </a>
    </div>
  );
}
