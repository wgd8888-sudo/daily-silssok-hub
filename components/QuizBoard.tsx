"use client";

import { useMemo, useState } from "react";
import QuizCard from "@/components/QuizCard";
import type { QuizItem } from "@/lib/data";
import { daysUntil } from "@/lib/date";

type StatusFilter = "open" | "closed" | "all";

const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: "open", label: "진행중" },
  { value: "closed", label: "마감" },
  { value: "all", label: "전체" },
];

export default function QuizBoard({
  items,
  today,
}: {
  items: QuizItem[];
  today: string;
}) {
  const [status, setStatus] = useState<StatusFilter>("open");
  const [host, setHost] = useState("all");
  const [prizeType, setPrizeType] = useState("all");
  const [query, setQuery] = useState("");

  const hosts = useMemo(
    () => Array.from(new Set(items.map((item) => item.host))).sort(),
    [items],
  );
  const prizeTypes = useMemo(
    () => Array.from(new Set(items.map((item) => item.prizeType))).sort(),
    [items],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items
      .filter((item) => {
        const isOpen = daysUntil(item.endDate, today) >= 0;
        if (status === "open" && !isOpen) return false;
        if (status === "closed" && isOpen) return false;
        if (host !== "all" && item.host !== host) return false;
        if (prizeType !== "all" && item.prizeType !== prizeType) return false;
        if (!needle) return true;
        const haystack = [item.title, item.host, item.prize, ...(item.tags ?? [])]
          .join(" ")
          .toLowerCase();
        return haystack.includes(needle);
      })
      .sort((a, b) => a.endDate.localeCompare(b.endDate));
  }, [items, status, host, prizeType, query, today]);

  const openCount = items.filter(
    (item) => daysUntil(item.endDate, today) >= 0,
  ).length;

  return (
    <section aria-label="이벤트 목록">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="진행 상태"
            className="flex rounded-xl bg-slate-100 p-1"
          >
            {statusOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setStatus(option.value)}
                aria-pressed={status === option.value}
                className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                  status === option.value
                    ? "bg-white text-emerald-700 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <span className="text-sm text-slate-500">
            진행중 <strong className="text-emerald-700">{openCount}</strong>건 ·
            표시 <strong className="text-slate-800">{filtered.length}</strong>건
          </span>
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <label className="flex flex-col gap-1 text-xs font-semibold text-slate-500">
            주최
            <select
              value={host}
              onChange={(event) => setHost(event.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-800 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
            >
              <option value="all">전체 주최</option>
              {hosts.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold text-slate-500">
            경품 종류
            <select
              value={prizeType}
              onChange={(event) => setPrizeType(event.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-800 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
            >
              <option value="all">전체 경품</option>
              {prizeTypes.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold text-slate-500">
            검색
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="기관명·경품·키워드"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-800 outline-none placeholder:font-normal placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
            />
          </label>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          조건에 맞는 이벤트가 없습니다. 필터를 바꾸거나 진행중 목록을 확인해
          보세요.
        </p>
      ) : (
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <QuizCard key={item.id} item={item} today={today} />
          ))}
        </div>
      )}
    </section>
  );
}
