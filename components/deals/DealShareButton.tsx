"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

/**
 * SNS 프로필에서 넘어온 사람이 친구에게 다시 보낼 수 있게 하는 공유 버튼.
 *
 * 모바일은 OS 공유 시트(`navigator.share`), 안 되는 브라우저는 링크 복사로
 * 떨어진다. 실패해도 화면에는 아무 일도 일어나지 않는다(조용히 무시).
 */
export default function DealShareButton() {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    const title = "실속허브 핫딜 큐레이션";

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // 사용자가 공유를 취소했거나 지원하지 않는 환경 — 복사로 넘어간다.
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // 클립보드도 막혀 있으면 아무 것도 하지 않는다.
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/70 bg-white/80 px-3 py-2 text-[11.5px] font-bold text-zinc-700 shadow-sm backdrop-blur transition hover:bg-white dark:border-white/10 dark:bg-white/10 dark:text-zinc-200 dark:hover:bg-white/20"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" aria-hidden />
      ) : (
        <Share2 className="h-3.5 w-3.5" aria-hidden />
      )}
      {copied ? "복사됨" : "공유"}
    </button>
  );
}
