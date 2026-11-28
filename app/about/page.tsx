import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "사이트 소개",
  description:
    "실속허브는 공공기관 퀴즈·설문 경품, 정부 지원금, 생활 계산기, 생필품 체크리스트를 한곳에 모은 생활 정보 사이트입니다. 데이터 기준과 운영 원칙을 안내합니다.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          사이트 소개
        </h1>
        <p className="text-sm leading-relaxed text-slate-600">
          실속허브는 매일 확인해야 하는 생활 정보를 한곳에 모으는 사이트입니다.
        </p>
      </header>

      <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700 sm:p-8">
        <section>
          <h2 className="text-base font-bold text-slate-900">무엇을 제공하나요</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              <strong>공공기관 퀴즈·설문 경품</strong>: 마감일, 경품, 참여 조건을
              정리하고 D-Day를 표시합니다.
            </li>
            <li>
              <strong>생활 계산기 3종</strong>: 단위가격 비교, 예적금 실수령액, 연봉
              실수령액을 브라우저에서 바로 계산합니다.
            </li>
            <li>
              <strong>지원금 가이드</strong>: 정부24·지자체 지원을 확인하고 신청하는
              순서를 안내합니다.
            </li>
            <li>
              <strong>핫딜 체크리스트</strong>: 생필품 결제 전에 확인할 점검 항목을
              제공합니다.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-bold text-slate-900">데이터 기준</h2>
          <p className="mt-2">
            이벤트 정보는 주최 기관이 공개한 공지를 기준으로 정리하며, 확인한 날짜를
            각 페이지에 표시합니다. 마감일이 지난 항목은 자동으로 ‘마감’으로
            표시합니다. 경품·일정은 주최 기관 사정으로 변경되거나 조기 종료될 수
            있으므로, 응모 전 반드시 공식 페이지에서 다시 확인하세요.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-slate-900">운영 원칙</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>공식 공지에 없는 내용은 추정하지 않고 비워 둡니다.</li>
            <li>과장된 수익·당첨 보장 표현을 쓰지 않습니다.</li>
            <li>이용자의 입력값을 수집하지 않습니다.</li>
            <li>
              이 사이트는 공공기관이 운영하는 공식 사이트가 아니며, 기관과 제휴
              관계도 없습니다.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-bold text-slate-900">문의</h2>
          <p className="mt-2">
            정보 오류 제보나 문의는{" "}
            <a
              className="font-semibold text-emerald-700 underline underline-offset-2"
              href="https://github.com/wgd8888-sudo/daily-silssok-hub/issues"
              target="_blank"
              rel="noopener noreferrer"
            >
              이슈 트래커
            </a>
            로 남겨 주세요. 확인 후 반영하겠습니다. 자세한 개인정보 처리 기준은{" "}
            <Link
              className="font-semibold text-emerald-700 underline underline-offset-2"
              href="/privacy"
            >
              개인정보처리방침
            </Link>
            을 참고하세요.
          </p>
        </section>
      </div>
    </div>
  );
}
