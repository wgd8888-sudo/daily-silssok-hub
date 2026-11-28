import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  description:
    "실속허브의 개인정보처리방침입니다. 회원가입 없이 이용할 수 있으며, 계산기 입력값은 서버로 전송되지 않습니다. 쿠키와 광고에 대한 안내를 포함합니다.",
  alternates: { canonical: "/privacy" },
  robots: { index: true, follow: true },
};

const updated = "2026년 11월 28일";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          개인정보처리방침
        </h1>
        <p className="text-sm text-slate-500">시행일: {updated}</p>
      </header>

      <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700 sm:p-8">
        <section>
          <h2 className="text-base font-bold text-slate-900">1. 총칙</h2>
          <p className="mt-2">
            실속허브(이하 “사이트”)는 이용자의 개인정보를 소중하게 생각하며,
            「개인정보 보호법」 등 관련 법령을 준수합니다. 본 방침은 사이트가 어떤
            정보를 처리하는지, 이용자가 어떤 권리를 가지는지 안내합니다.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-slate-900">
            2. 수집하는 개인정보 항목
          </h2>
          <p className="mt-2">
            사이트는 회원가입·로그인 기능이 없으며, 이름·전화번호·주민등록번호 등
            개인을 식별할 수 있는 정보를 직접 수집하지 않습니다.
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              계산기 입력값(가격, 금액, 연봉 등)은 이용자의 브라우저 안에서만
              계산되며 서버로 전송되거나 저장되지 않습니다.
            </li>
            <li>
              서비스 운영 과정에서 접속 기록, 브라우저 정보, 접속 환경 등이 자동으로
              생성되어 호스팅 사업자의 로그로 남을 수 있습니다.
            </li>
            <li>
              사이트에서 안내하는 외부 기관(공공기관·금융사 등)의 페이지로 이동해
              참여하는 경우, 해당 기관이 별도로 개인정보를 수집합니다. 이때는 해당
              기관의 개인정보처리방침이 적용됩니다.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-bold text-slate-900">
            3. 개인정보의 처리 목적과 보유 기간
          </h2>
          <p className="mt-2">
            사이트는 별도의 개인정보를 수집·보관하지 않으므로 보유 기간이
            발생하지 않습니다. 호스팅 사업자가 생성하는 접속 로그는 서비스 안정성
            확보와 오류 대응 목적으로만 사용되며, 해당 사업자의 보관 정책에 따릅니다.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-slate-900">
            4. 개인정보의 제3자 제공
          </h2>
          <p className="mt-2">
            사이트는 이용자의 개인정보를 제3자에게 제공하지 않습니다. 다만 광고
            게재를 위해 아래 6항의 쿠키·광고 안내와 같은 처리가 이루어질 수
            있습니다.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-slate-900">
            5. 이용자의 권리
          </h2>
          <p className="mt-2">
            사이트가 보관하는 개인정보가 없으므로 열람·정정·삭제를 요청할 대상이
            제한적입니다. 브라우저의 쿠키 저장을 거부하거나 삭제하면 맞춤형 광고 등
            일부 기능이 제한될 수 있으며, 이는 이용자가 언제든 직접 설정할 수
            있습니다.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-slate-900">6. 쿠키 및 광고</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              사이트는 이용 환경 기억, 통계 확인, 광고 게재를 위해 쿠키를 사용할 수
              있습니다.
            </li>
            <li>
              사이트는 Google AdSense 등 제3자 광고 사업자의 광고를 게재할 수
              있습니다. 이 경우 광고 사업자는 이용자의 이전 방문 기록을 기반으로
              맞춤형 광고를 표시하기 위해 쿠키를 사용할 수 있습니다.
            </li>
            <li>
              Google의 광고 쿠키 사용에 대한 자세한 내용과 맞춤형 광고 해제는{" "}
              <a
                className="font-semibold text-emerald-700 underline underline-offset-2"
                href="https://policies.google.com/technologies/ads"
                target="_blank"
                rel="noopener noreferrer"
              >
                Google 광고 정책 안내
              </a>
              에서 확인할 수 있습니다.
            </li>
            <li>
              이용자는{" "}
              <a
                className="font-semibold text-emerald-700 underline underline-offset-2"
                href="https://www.google.com/settings/ads"
                target="_blank"
                rel="noopener noreferrer"
              >
                Google 광고 설정
              </a>
              에서 맞춤형 광고를 해제할 수 있습니다.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-bold text-slate-900">
            7. 개인정보 처리의 안전성 확보
          </h2>
          <p className="mt-2">
            사이트는 개인정보를 직접 보관하지 않으며, 전 구간 HTTPS 통신을
            사용합니다. 문의 과정에서 이용자가 자발적으로 제공한 정보는 문의 처리
            목적으로만 사용하고, 목적이 달성되면 지체 없이 파기합니다.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-slate-900">
            8. 정보주체의 문의처
          </h2>
          <p className="mt-2">
            개인정보 처리와 관련한 문의는 아래로 연락해 주세요.
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>문의 채널: 사이트 저장소의 이슈 트래커</li>
            <li>
              <a
                className="font-semibold text-emerald-700 underline underline-offset-2"
                href="https://github.com/wgd8888-sudo/daily-silssok-hub/issues"
                target="_blank"
                rel="noopener noreferrer"
              >
                https://github.com/wgd8888-sudo/daily-silssok-hub/issues
              </a>
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-bold text-slate-900">
            9. 고지 및 방침의 변경
          </h2>
          <p className="mt-2">
            본 방침이 변경되는 경우 변경 내용과 시행일을 이 페이지에 게시합니다.
            게시된 시점부터 변경된 방침이 적용됩니다.
          </p>
        </section>
      </div>
    </div>
  );
}
