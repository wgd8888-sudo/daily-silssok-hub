"use client";

import * as React from "react";
import { CalendarPlus, Check } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { buildDeadlineIcs, deadlineIcsFileName } from "@/lib/deadline-ics";

/**
 * 마감일을 `.ics` 파일로 내려받아 구글·애플·아웃룩 캘린더에 넣는 버튼.
 *
 * 마감을 놓치면 응모 자체가 무의미해지는데, 상세 페이지를 나가면 남는 것이 없었다.
 * 파일 계산은 `lib/deadline-ics.ts` 가 하고, 여기서는 내려받기만 한다.
 */
export default function DeadlineIcsButton({
  code,
  title,
  host,
  endDate,
  endTime,
  url,
  prize,
}: {
  code: string;
  title: string;
  host: string;
  endDate: string;
  endTime?: string;
  url: string;
  prize?: string;
}) {
  const [saved, setSaved] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function save() {
    const ics = buildDeadlineIcs({ code, title, host, endDate, endTime, url, prize });
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const href = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = href;
    link.download = deadlineIcsFileName(code, endDate);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(href);
    setSaved(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setSaved(false), 2400);
  }

  return (
    <button
      type="button"
      onClick={save}
      title="마감 1시간 전 알림이 담긴 일정 파일(.ics)을 내려받습니다"
      className={buttonClass({ variant: "outline", size: "sm" })}
    >
      {saved ? (
        <Check className="h-4 w-4 text-brand-600 dark:text-brand-400" aria-hidden />
      ) : (
        <CalendarPlus className="h-4 w-4" aria-hidden />
      )}
      {saved ? "일정 파일 저장됨" : "마감일 캘린더에 저장"}
    </button>
  );
}
