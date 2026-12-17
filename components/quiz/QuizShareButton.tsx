"use client";

import * as React from "react";
import { Check, Share2 } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import {
  quizShareClipboardText,
  type QuizShareData,
} from "@/lib/quiz-share";

/**
 * 상세 페이지를 카카오톡·문자로 보내는 버튼.
 *
 * 모바일은 OS 공유 시트(`navigator.share`)로 OG 카드까지 함께 보내고,
 * 지원하지 않는 브라우저는 문구+주소를 클립보드에 넣는다. 공유를 취소해도
 * 화면에는 아무 일도 일어나지 않는다(복사로 넘어가지 않는다 — 취소는 취소다).
 */
export default function QuizShareButton({ data }: { data: QuizShareData }) {
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function share() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share(data);
        return;
      } catch {
        // 사용자가 공유 시트를 닫았다 — 복사로 대신하지 않는다.
        return;
      }
    }

    try {
      await navigator.clipboard.writeText(quizShareClipboardText(data));
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2400);
    } catch {
      // 클립보드도 막혀 있으면 조용히 넘어간다.
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      title="이 이벤트를 카카오톡·문자로 보냅니다(경품·마감일·정답 여부 포함)"
      className={buttonClass({ variant: "ghost", size: "sm" })}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" aria-hidden />
      ) : (
        <Share2 className="h-3.5 w-3.5" aria-hidden />
      )}
      {copied ? "문구 복사됨" : "공유"}
    </button>
  );
}
