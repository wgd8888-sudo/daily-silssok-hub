import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  description:
    "실속허브의 개인정보처리방침입니다. 회원가입 없이 이용할 수 있으며, 계산기 입력값은 서버로 전송되지 않습니다. 쿠키와 광고에 대한 안내를 포함합니다.",
  alternates: { canonical: "/privacy" },
  robots: { index: true, follow: true },
};

const updated = "2026년 11월 28일";

const sections: { title: string; body: React.ReactNode }[] = [
  {
    title: "1. 총칙",
    body: (
      <p>
        실속허브(이하 “사이트”)는 이용자의 개인정보를 소중하게 생각하며, 「개인정보
        보호법」 등 관련 법령을 준수합니다. 본 방침은 사이트가 어떤 정보를
        처리하는지, 이용자가 어떤 권리를 가지는지 안내합니다.
      </p>
    ),
  },
  {
    title: "2. 수집하는 개인정보 항목",
    body: (
      <>
        <p>
          사이트는 회원가입·로그인 기능이 없으며, 이름·전화번호·주민등록번호 등
          개인을 식별할 수 있는 정보를 직접 수집하지 않습니다.
        </p>
        <ul className="mt-2 space-y-1.5">
          {[
            "계산기 입력값(가격, 금액, 연봉 등)은 이용자의 브라우저 안에서만 계산되며 서버로 전송되거나 저장되지 않습니다.",
            "서비스 운영 과정에서 접속 기록, 브라우저 정보, 접속 환경 등이 자동으로 생성되어 호스팅 사업자의 로그로 남을 수 있습니다.",
            "사이트에서 안내하는 외부 기관(공공기관·금융사 등)의 페이지로 이동해 참여하는 경우, 해당 기관이 별도로 개인정보를 수집합니다. 이때는 해당 기관의 개인정보처리방침이 적용됩니다.",
          ].map((item) => (
            <li key={item} className="flex gap-2">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand-500" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </>
    ),
  },
  {
    title: "3. 개인정보의 처리 목적과 보유 기간",
    body: (
      <p>
        사이트는 별도의 개인정보를 수집·보관하지 않으므로 보유 기간이 발생하지
        않습니다. 호스팅 사업자가 생성하는 접속 로그는 서비스 안정성 확보와 오류
        대응 목적으로만 사용되며, 해당 사업자의 보관 정책에 따릅니다.
      </p>
    ),
  },
  {
    title: "4. 개인정보의 제3자 제공",
    body: (
      <p>
        사이트는 이용자의 개인정보를 제3자에게 제공하지 않습니다. 다만 광고 게재를
        위해 아래 6항의 쿠키·광고 안내와 같은 처리가 이루어질 수 있습니다.
      </p>
    ),
  },
  {
    title: "5. 이용자의 권리",
    body: (
      <p>
        사이트가 보관하는 개인정보가 없으므로 열람·정정·삭제를 요청할 대상이
        제한적입니다. 브라우저의 쿠키 저장을 거부하거나 삭제하면 맞춤형 광고 등 일부
        기능이 제한될 수 있으며, 이는 이용자가 언제든 직접 설정할 수 있습니다.
      </p>
    ),
  },
  {
    title: "6. 쿠키 및 광고",
    body: (
      <>
        <ul className="space-y-1.5">
          <li className="flex gap-2">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand-500" />
            <span>
              사이트는 이용 환경 기억, 통계 확인, 광고 게재를 위해 쿠키를 사용할 수
              있습니다.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand-500" />
            <span>
              사이트는 Google AdSense, Adsterra, Monetag 등 제3자 광고 사업자의 광고를
              게재할 수 있습니다. 이 경우 광고 사업자는 이용자의 이전 방문 기록을
              기반으로 맞춤형 광고를 표시하기 위해 쿠키를 사용할 수 있습니다.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand-500" />
            <span>
              Google의 광고 쿠키 사용에 대한 자세한 내용과 맞춤형 광고 해제는{" "}
              <a
                className="font-semibold text-brand-700 underline underline-offset-2 dark:text-brand-300"
                href="https://policies.google.com/technologies/ads"
                target="_blank"
                rel="noopener noreferrer"
              >
                Google 광고 정책 안내
              </a>
              에서 확인할 수 있습니다.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand-500" />
            <span>
              피클 초대 링크의 클릭 수는 누가 눌렀는지 알 수 있는 정보(IP·쿠키·계정
              정보) 없이 총 횟수만 집계합니다. 이 숫자는 어떤 초대장이 도움이
              되었는지 확인하는 용도로만 씁니다.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand-500" />
            <span>
              이용자는{" "}
              <a
                className="font-semibold text-brand-700 underline underline-offset-2 dark:text-brand-300"
                href="https://www.google.com/settings/ads"
                target="_blank"
                rel="noopener noreferrer"
              >
                Google 광고 설정
              </a>
              에서 맞춤형 광고를 해제할 수 있습니다.
            </span>
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "7. 개인정보 처리의 안전성 확보",
    body: (
      <p>
        사이트는 개인정보를 직접 보관하지 않으며, 전 구간 HTTPS 통신을 사용합니다.
        문의 과정에서 이용자가 자발적으로 제공한 정보는 문의 처리 목적으로만
        사용하고, 목적이 달성되면 지체 없이 파기합니다.
      </p>
    ),
  },
  {
    title: "8. 정보주체의 문의처",
    body: (
      <>
        <p>개인정보 처리와 관련한 문의는 아래로 연락해 주세요.</p>
        <ul className="mt-2 space-y-1.5">
          <li className="flex gap-2">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand-500" />
            <span>문의 채널: 사이트 저장소의 이슈 트래커</span>
          </li>
          <li className="flex gap-2">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand-500" />
            <a
              className="font-semibold text-brand-700 underline underline-offset-2 dark:text-brand-300"
              href="https://github.com/wgd8888-sudo/daily-silssok-hub/issues"
              target="_blank"
              rel="noopener noreferrer"
            >
              https://github.com/wgd8888-sudo/daily-silssok-hub/issues
            </a>
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "9. 고지 및 방침의 변경",
    body: (
      <p>
        본 방침이 변경되는 경우 변경 내용과 시행일을 이 페이지에 게시합니다. 게시된
        시점부터 변경된 방침이 적용됩니다.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="relative overflow-hidden rounded-[2rem] border border-zinc-200/70 bg-white p-6 dark:border-zinc-800/70 dark:bg-zinc-900/40 sm:p-8">
        <div aria-hidden className="mesh absolute inset-0 opacity-60" />
        <div className="relative">
          <Badge tone="brand" className="bg-white/70 backdrop-blur dark:bg-white/10">
            <ShieldCheck className="h-3 w-3" aria-hidden />
            Privacy
          </Badge>
          <h1 className="mt-4 text-[26px] font-extrabold tracking-tight text-zinc-900 sm:text-[32px] dark:text-white">
            개인정보처리방침
          </h1>
          <p className="mt-1.5 text-[12px] text-zinc-500 dark:text-zinc-400">
            시행일: {updated}
          </p>
        </div>
      </header>

      <div className="divide-y divide-zinc-100 rounded-3xl border border-zinc-200/80 bg-white px-6 py-2 text-[13.5px] leading-relaxed text-zinc-600 shadow-[var(--shadow-card)] dark:divide-zinc-800 dark:border-zinc-800/80 dark:bg-zinc-900/50 dark:text-zinc-300 sm:px-8">
        {sections.map((section) => (
          <section key={section.title} className="py-5">
            <h2 className="text-[14.5px] font-bold text-zinc-900 dark:text-white">
              {section.title}
            </h2>
            <div className="mt-2 space-y-2">{section.body}</div>
          </section>
        ))}
      </div>
    </div>
  );
}
