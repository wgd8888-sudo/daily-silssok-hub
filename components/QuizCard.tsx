import type { QuizItem } from "@/lib/data";
import { dayLabel, daysUntil, formatKoreanDate, formatDotDate } from "@/lib/date";

const toneClass: Record<string, string> = {
  urgent: "bg-rose-50 text-rose-700 ring-rose-200",
  soon: "bg-amber-50 text-amber-700 ring-amber-200",
  normal: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  closed: "bg-slate-100 text-slate-500 ring-slate-200",
};

export default function QuizCard({
  item,
  today,
}: {
  item: QuizItem;
  today: string;
}) {
  const days = daysUntil(item.endDate, today);
  const dday = dayLabel(days);
  const closed = days < 0;

  return (
    <article className="flex h-full flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-300 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-600">
            {item.hostType}
          </span>
          <span className="rounded-md bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700">
            {item.category}
          </span>
        </div>
        <span
          className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${toneClass[dday.tone]}`}
        >
          {dday.text}
        </span>
      </div>

      <div>
        <p className="text-xs font-semibold text-slate-500">{item.host}</p>
        <h3 className="mt-1 text-base font-bold leading-snug text-slate-900">
          {item.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {item.summary}
        </p>
      </div>

      <div className="rounded-xl bg-emerald-50/70 p-3">
        <p className="text-[11px] font-semibold text-emerald-800">경품</p>
        <p className="mt-0.5 text-sm font-bold text-emerald-900">
          {item.prize}
          {item.winners ? (
            <span className="ml-1 font-semibold text-emerald-700">
              · {item.winners.toLocaleString("ko-KR")}명 추첨
            </span>
          ) : null}
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-slate-600">
        <div>
          <dt className="text-slate-400">마감</dt>
          <dd className="font-semibold text-slate-800">
            {formatKoreanDate(item.endDate)}
          </dd>
        </div>
        <div>
          <dt className="text-slate-400">참여 방식</dt>
          <dd className="font-semibold text-slate-800">{item.entryType}</dd>
        </div>
        <div>
          <dt className="text-slate-400">예상 소요</dt>
          <dd className="font-semibold text-slate-800">
            {item.estimatedMinutes ? `약 ${item.estimatedMinutes}분` : "공지 확인"}
          </dd>
        </div>
        <div>
          <dt className="text-slate-400">발표</dt>
          <dd className="font-semibold text-slate-800">
            {item.announceDate ? formatDotDate(item.announceDate) : "공지 확인"}
          </dd>
        </div>
      </dl>

      <details className="group rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-sm">
        <summary className="cursor-pointer list-none font-semibold text-slate-700 marker:hidden">
          참여 방법 보기
          <span className="ml-1 text-xs font-normal text-slate-400 group-open:hidden">
            (펼치기)
          </span>
        </summary>
        <ol className="mt-2 list-decimal space-y-1 pl-4 text-slate-600">
          {item.howTo.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <p className="mt-2 text-xs text-slate-500">
          참여 조건: {item.eligibility}
        </p>
      </details>

      <div className="mt-auto flex items-center gap-2">
        <a
          href={item.link}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex flex-1 items-center justify-center rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
            closed
              ? "cursor-not-allowed bg-slate-100 text-slate-400"
              : "bg-emerald-600 text-white hover:bg-emerald-700"
          }`}
          aria-disabled={closed}
        >
          {closed ? "마감된 이벤트" : item.linkLabel}
        </a>
      </div>
    </article>
  );
}
