"use client";

import * as React from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

/** 계산 결과를 클립보드로 복사하거나 공유 시트로 넘긴다. */
export function ResultActions({
  text,
  title = "실속허브 계산 결과",
  className,
  variant = "outline",
}: {
  text: string;
  title?: string;
  className?: string;
  variant?: "outline" | "glass";
}) {
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // clipboard API 가 막힌 환경(구형 브라우저)에서는 임시 textarea 로 처리한다.
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  }

  async function share() {
    const nav = navigator as Navigator & {
      share?: (data: ShareData) => Promise<void>;
    };
    if (typeof nav.share === "function") {
      try {
        await nav.share({ title, text });
        return;
      } catch {
        // 사용자가 공유를 취소한 경우는 복사로 대체하지 않는다.
        return;
      }
    }
    await copy();
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <Button variant={variant} size="sm" onClick={copy}>
        {copied ? (
          <Check
            className={
              variant === "glass"
                ? "h-4 w-4 text-brand-300"
                : "h-4 w-4 text-brand-600"
            }
            aria-hidden
          />
        ) : (
          <Copy className="h-4 w-4" aria-hidden />
        )}
        {copied ? "복사됨" : "결과 복사"}
      </Button>
      <Button variant={variant} size="sm" onClick={share}>
        <Share2 className="h-4 w-4" aria-hidden />
        공유하기
      </Button>
    </div>
  );
}
