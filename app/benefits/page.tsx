import type { Metadata } from "next";
import { benefitsData } from "@/lib/data";

export const metadata: Metadata = {
  title: "정부·지자체 지원금 확인·신청 가이드",
  description:
    "정부24 보조금24, 지역화폐 인센티브, 착한가격업소, 에너지바우처, 청년 정책까지 — 내가 받을 수 있는 지원을 확인하고 신청하는 순서를 정리했습니다.",
  alternates: { canonical: "/benefits" },
  openGraph: {
    url: "/benefits",
    title: "정부·지자체 지원금 확인·신청 가이드",
    description:
      "지원금을 찾는 출발점부터 신청 순서, 놓치기 쉬운 조건까지 정리했습니다.",
  },
};

export default function BenefitsPage() {
  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
          지원금 · 지역 혜택
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          받을 수 있는 지원을 찾는 순서
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
          지원금은 ‘있는지 모르는 것’이 가장 큰 손실입니다. 아래 순서대로 한 번만
          확인해 두면, 이후에는 새 공고만 살펴보면 됩니다.
        </p>
        <div className="rounded-xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900 ring-1 ring-inset ring-amber-200">
          금액·자격·기간은 해마다, 지역마다 달라집니다. 이 페이지는 신청 방법을
          안내하는 가이드이며, 실제 지급 여부는 주최 기관의 심사로 결정됩니다.
          신청 전 공식 공고문을 꼭 확인하세요.
        </div>
      </header>

      <div className="grid gap-5">
        {benefitsData.items.map((item, index) => (
          <article
            key={item.id}
            className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-emerald-600 px-2 py-1 text-[11px] font-bold text-white">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-600">
                {item.category}
              </span>
            </div>

            <h2 className="mt-3 text-lg font-bold leading-snug text-slate-900 sm:text-xl">
              {item.title}
            </h2>
            <p className="mt-1 text-xs font-semibold text-slate-500">
              대상: {item.target}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {item.summary}
            </p>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-4">
                <h3 className="text-xs font-bold text-slate-700">신청 순서</h3>
                <ol className="mt-2 list-decimal space-y-1 pl-4 text-sm text-slate-600">
                  {item.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
              <div className="rounded-2xl bg-emerald-50/60 p-4">
                <h3 className="text-xs font-bold text-emerald-800">놓치기 쉬운 점</h3>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-emerald-900/80">
                  {item.checkpoints.map((checkpoint) => (
                    <li key={checkpoint}>{checkpoint}</li>
                  ))}
                </ul>
              </div>
            </div>

            <a
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              {item.linkLabel} ↗
            </a>
          </article>
        ))}
      </div>
    </div>
  );
}
