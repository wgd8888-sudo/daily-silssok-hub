import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * 상세 페이지 본문의 강조 표기 렌더러.
 *
 * 본문 문자열은 `lib/quiz-detail.ts` 가 만들고, 여기서는 세 가지 마커만 해석한다.
 *   `**굵게**` · `__밑줄__` · `==형광펜==`
 * 모바일에서 읽기 쉽도록 굵기는 굵게, 핵심 수치·주의는 형광펜으로 보여 준다.
 */
const TOKEN = /(\*\*[^*]+\*\*|__[^_]+__|==[^=]+==)/g;

export function RichText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const parts = text.split(TOKEN).filter((part) => part !== "");

  return (
    <span className={className}>
      {parts.map((part, index) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong
              key={index}
              className="font-bold text-zinc-900 dark:text-white"
            >
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith("__") && part.endsWith("__")) {
          return (
            <u
              key={index}
              className="decoration-brand-400/70 decoration-2 underline-offset-4 dark:decoration-brand-400/50"
            >
              {part.slice(2, -2)}
            </u>
          );
        }
        if (part.startsWith("==") && part.endsWith("==")) {
          return (
            <mark
              key={index}
              className="rounded-[3px] bg-amber-200/80 px-0.5 py-[1px] font-semibold text-zinc-900 dark:bg-amber-300/25 dark:text-amber-100"
            >
              {part.slice(2, -2)}
            </mark>
          );
        }
        return <React.Fragment key={index}>{part}</React.Fragment>;
      })}
    </span>
  );
}

/** 여러 줄 텍스트(문단)용 — 줄바꿈을 그대로 살린다. */
export function RichParagraph({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "break-words text-[13.5px] leading-[1.85] text-zinc-600 [overflow-wrap:anywhere] dark:text-zinc-300 sm:text-[14px]",
        className,
      )}
    >
      <RichText text={text} />
    </p>
  );
}
