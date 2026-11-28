import type { Metadata } from "next";
import Link from "next/link";
import QuizCard from "@/components/QuizCard";
import { quizData, openQuizzes } from "@/lib/data";
import { daysUntil, formatKoreanDate, todayInKorea } from "@/lib/date";

export const revalidate = 1800;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

const categories = [
  {
    href: "/quiz",
    emoji: "🎁",
    title: "공공기관 퀴즈·경품",
    description: "마감 임박 이벤트를 D-Day와 경품 조건으로 정리했습니다.",
  },
  {
    href: "/calc",
    emoji: "🧮",
    title: "생활 계산기",
    description: "단위가격·예적금·연봉 실수령액을 바로 계산합니다.",
  },
  {
    href: "/benefits",
    emoji: "🏛️",
    title: "지원금 가이드",
    description: "정부·지자체 지원금을 확인하고 신청하는 순서를 안내합니다.",
  },
  {
    href: "/deals",
    emoji: "🧾",
    title: "핫딜 체크리스트",
    description: "생필품 결제 전에 확인할 단위가격·배송비·쿠폰 점검표.",
  },
];

const calculators = [
  {
    href: "/calc#unit-price",
    title: "단위가격 비교",
    description: "100g·100ml·1개당 단가로 최저가 찾기",
  },
  {
    href: "/calc#savings",
    title: "예적금 실수령액",
    description: "세금 뺀 실제 이자와 만기 수령액",
  },
  {
    href: "/calc#salary",
    title: "연봉 실수령액",
    description: "4대보험·소득세 뺀 월 실수령액",
  },
];

export default function HomePage() {
  const today = todayInKorea();
  const open = openQuizzes(quizData.items, today);
  const urgent = open.slice(0, 3);
  const closingThisWeek = open.filter(
    (item) => daysUntil(item.endDate, today) <= 7,
  ).length;

  return (
    <div className="space-y-12">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-600 px-6 py-10 text-white sm:px-10 sm:py-14">
        <p className="text-xs font-semibold text-emerald-100">
          {formatKoreanDate(today)} 기준 · 매일 갱신
        </p>
        <h1 className="mt-3 max-w-2xl text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">
          오늘 챙길 돈과 시간을
          <br className="hidden sm:block" /> 한 페이지에 모았습니다
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-emerald-50 sm:text-base">
          마감이 가까운 공공기관 퀴즈·설문 경품, 결제 전에 쓰는 생활 계산기,
          놓치기 쉬운 지원금 안내를 한곳에서 확인하세요.
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href="/quiz"
            className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-800 shadow-sm transition hover:bg-emerald-50"
          >
            진행중 이벤트 {open.length}건 보기
          </Link>
          <Link
            href="/calc"
            className="rounded-xl border border-white/40 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
          >
            계산기 바로 쓰기
          </Link>
        </div>

        <dl className="mt-8 grid max-w-xl grid-cols-3 gap-3 text-center">
          <div className="rounded-2xl bg-white/10 px-3 py-3">
            <dt className="text-[11px] font-medium text-emerald-100">진행중</dt>
            <dd className="mt-0.5 text-xl font-bold">{open.length}건</dd>
          </div>
          <div className="rounded-2xl bg-white/10 px-3 py-3">
            <dt className="text-[11px] font-medium text-emerald-100">7일 내 마감</dt>
            <dd className="mt-0.5 text-xl font-bold">{closingThisWeek}건</dd>
          </div>
          <div className="rounded-2xl bg-white/10 px-3 py-3">
            <dt className="text-[11px] font-medium text-emerald-100">계산기</dt>
            <dd className="mt-0.5 text-xl font-bold">3종</dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="urgent-title">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="urgent-title" className="text-xl font-bold text-slate-900">
              ⏰ 마감 임박 이벤트
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              마감일이 가까운 순서로 정리했습니다.
            </p>
          </div>
          <Link
            href="/quiz"
            className="text-sm font-semibold text-emerald-700 hover:underline"
          >
            전체 보기 →
          </Link>
        </div>

        {urgent.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            지금은 진행중인 이벤트가 없습니다. 데이터가 갱신되면 이곳에 다시
            표시됩니다.
          </p>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {urgent.map((item) => (
              <QuizCard key={item.id} item={item} today={today} />
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="calc-title">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="calc-title" className="text-xl font-bold text-slate-900">
              🧮 인기 계산기
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              결제·가입 전에 30초면 끝나는 확인.
            </p>
          </div>
          <Link
            href="/calc"
            className="text-sm font-semibold text-emerald-700 hover:underline"
          >
            계산기 모음 →
          </Link>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {calculators.map((calc) => (
            <Link
              key={calc.href}
              href={calc.href}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
            >
              <p className="text-base font-bold text-slate-900 group-hover:text-emerald-700">
                {calc.title}
              </p>
              <p className="mt-1 text-sm text-slate-600">{calc.description}</p>
              <span className="mt-4 inline-block text-xs font-bold text-emerald-600">
                바로 계산하기 →
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="category-title">
        <h2 id="category-title" className="text-xl font-bold text-slate-900">
          카테고리
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          지금 필요한 주제부터 골라 보세요.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {categories.map((category) => (
            <Link
              key={category.href}
              href={category.href}
              className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-50 text-xl">
                {category.emoji}
              </span>
              <span>
                <span className="block text-base font-bold text-slate-900">
                  {category.title}
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-slate-600">
                  {category.description}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-lg font-bold text-slate-900">이 사이트는 이렇게 갱신됩니다</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <p className="text-sm font-bold text-emerald-700">1. 공식 공지 확인</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              주최 기관이 공개한 공지의 마감일·경품·참여 조건을 그대로 정리합니다.
            </p>
          </div>
          <div>
            <p className="text-sm font-bold text-emerald-700">2. 데이터 파일 갱신</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              이벤트 목록은 하나의 데이터 파일로 관리해, 내용이 바뀌면 페이지 전체가
              함께 갱신됩니다.
            </p>
          </div>
          <div>
            <p className="text-sm font-bold text-emerald-700">3. 마감 자동 반영</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              마감일이 지난 항목은 자동으로 ‘마감’으로 표시되어 헛걸음을 줄입니다.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
