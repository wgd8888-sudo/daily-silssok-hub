import type { Metadata } from "next";
import QuizBoard from "@/components/QuizBoard";
import { quizData, openQuizzes } from "@/lib/data";
import { todayInKorea } from "@/lib/date";

export const revalidate = 1800;

export const metadata: Metadata = {
  title: "공공기관 퀴즈·설문 경품 모음 (마감일 D-Day)",
  description:
    "경기도·제주관광공사·한국전력·행정안전부 등 공공기관이 진행하는 퀴즈와 설문 이벤트를 마감일 D-Day, 경품, 참여 방법과 함께 정리했습니다. 마감 지난 이벤트는 자동으로 표시됩니다.",
  alternates: { canonical: "/quiz" },
  openGraph: {
    url: "/quiz",
    title: "공공기관 퀴즈·설문 경품 모음 (마감일 D-Day)",
    description:
      "마감 임박 공공기관 퀴즈·설문 이벤트를 경품과 참여 조건으로 비교하세요.",
  },
};

function formatUpdatedAt(iso: string): string {
  const [date, time] = iso.split("T");
  return `${date.replaceAll("-", ".")} ${time?.slice(0, 5) ?? ""}`.trim();
}

export default function QuizPage() {
  const today = todayInKorea();
  const open = openQuizzes(quizData.items, today);

  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
          공공기관 퀴즈 · 경품
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          마감 전에 챙길 공공기관 이벤트
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
          주최 기관이 공개한 공지를 기준으로 마감일, 경품, 참여 조건을 정리했습니다.
          현재 진행중인 이벤트는 {open.length}건이며, 마감일이 지나면 자동으로
          ‘마감’으로 바뀝니다.
        </p>
        <p className="text-xs text-slate-500">
          데이터 기준 {formatUpdatedAt(quizData.updatedAt)} · 경품·일정은 주최 기관
          사정으로 바뀔 수 있으니 응모 전 공식 공지를 확인하세요.
        </p>
      </header>

      <QuizBoard items={quizData.items} today={today} />

      <section className="rounded-2xl border border-slate-200 bg-white p-5 text-sm leading-relaxed text-slate-600">
        <h2 className="text-base font-bold text-slate-900">참여 전 확인할 점</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>설문·퀴즈 참여가 곧 당첨을 뜻하지 않습니다. 대부분 추첨 방식입니다.</li>
          <li>
            개인정보 수집·이용에 동의해야 추첨 대상에 포함되는 경우가 많습니다.
            연락처를 잘못 입력하면 경품이 발송되지 않을 수 있습니다.
          </li>
          <li>
            마감 시각이 공지에 없는 경우 마감일 23:59로 단정하지 않았습니다. 여유
            있게 참여하세요.
          </li>
        </ul>
      </section>
    </div>
  );
}
