"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";

/**
 * 상세 페이지 본문을 블로그·메모에 붙여 넣을 수 있는 텍스트로 복사한다.
 * 클립보드가 막힌 환경에서는 임시 textarea 로 대신한다.
 */
export default function SeoCopyButton({
  text,
  label = "SEO 포맷 텍스트 복사",
}: {
  text: string;
  label?: string;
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

  return (
    <button
      type="button"
      onClick={copy}
      className={buttonClass({ variant: "outline", size: "sm" })}
    >
      {copied ? (
        <Check className="h-4 w-4 text-brand-600 dark:text-brand-400" aria-hidden />
      ) : (
        <Copy className="h-4 w-4" aria-hidden />
      )}
      {copied ? "복사됨" : label}
    </button>
  );
}
