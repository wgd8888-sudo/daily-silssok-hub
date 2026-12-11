"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";

/**
 * 뮤즈 초대 코드 한 개를 클립보드로 복사하는 버튼.
 *
 * 코드는 여섯 글자라 눈으로 옮겨 적기 쉽지만, 대소문자를 헷갈리면 코드가
 * 먹지 않는다. 눌러서 그대로 복사하게 한다.
 * 클립보드가 막힌 환경(구형 브라우저·http 미리보기)에서는 임시 textarea 로 대신한다.
 */
export default function MuseCodeCopyButton({
  code,
  label = "코드 복사",
}: {
  code: string;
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
      await navigator.clipboard.writeText(code);
    } catch {
      const area = document.createElement("textarea");
      area.value = code;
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
      aria-label={`${code} ${label}`}
      className={buttonClass({
        variant: "glass",
        size: "sm",
        className: "text-[12px]",
      })}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-brand-300" aria-hidden />
      ) : (
        <Copy className="h-3.5 w-3.5" aria-hidden />
      )}
      {copied ? "복사됨" : label}
    </button>
  );
}
