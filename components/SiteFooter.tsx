import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-600 text-sm font-bold text-white">
              실
            </span>
            <span className="text-sm font-bold text-slate-900">실속허브</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            공공기관 퀴즈·설문 경품, 정부·지자체 지원금, 생활 계산기, 생필품
            최저가 체크리스트를 한곳에 모은 생활 정보 사이트입니다. 데이터는
            공개된 공식 공지를 기준으로 정리합니다.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-slate-900">바로가기</h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>
              <Link className="hover:text-emerald-700" href="/quiz">
                공공기관 퀴즈·경품
              </Link>
            </li>
            <li>
              <Link className="hover:text-emerald-700" href="/calc">
                생활 계산기 3종
              </Link>
            </li>
            <li>
              <Link className="hover:text-emerald-700" href="/benefits">
                지원금 가이드
              </Link>
            </li>
            <li>
              <Link className="hover:text-emerald-700" href="/deals">
                핫딜 체크리스트
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-slate-900">사이트 안내</h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>
              <Link className="hover:text-emerald-700" href="/about">
                사이트 소개
              </Link>
            </li>
            <li>
              <Link className="hover:text-emerald-700" href="/privacy">
                개인정보처리방침
              </Link>
            </li>
            <li>
              <a
                className="hover:text-emerald-700"
                href="https://github.com/wgd8888-sudo/daily-silssok-hub/issues"
                target="_blank"
                rel="noopener noreferrer"
              >
                문의·오류 신고
              </a>
            </li>
          </ul>
          <p className="mt-4 text-xs leading-relaxed text-slate-500">
            본 사이트는 공공기관이 운영하는 공식 사이트가 아닙니다. 행사 내용과
            일정은 주최 기관의 공지가 우선하며, 참여 전 공식 페이지에서 다시
            확인하세요.
          </p>
        </div>
      </div>

      <div className="border-t border-slate-100">
        <div className="mx-auto w-full max-w-6xl px-4 py-5 text-xs text-slate-500 sm:px-6 lg:px-8">
          © 2026 실속허브. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
