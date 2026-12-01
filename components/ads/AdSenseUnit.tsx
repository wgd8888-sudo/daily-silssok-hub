"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    /** AdSense 가 광고 단위를 채울 때 쓰는 큐 (요소는 옵션 객체) */
    adsbygoogle?: Record<string, unknown>[];
  }
}
/**
 * AdSense 광고 단위.
 *
 * AdSense 는 `<ins class="adsbygoogle">` 를 그린 뒤 스크립트에 "이 자리를 채워라"고
 * 알려 줘야 광고가 나온다. 그 호출이 브라우저에서만 가능해서 이 조각만
 * 클라이언트 컴포넌트로 뺐다. 설정(퍼블리셔 ID·슬롯)은 부모가 환경변수에서 읽어
 * 넘긴다.
 */
export function AdSenseUnit({
  client,
  slot,
  className,
}: {
  client: string;
  slot: string;
  className?: string;
}) {
  const pushed = useRef(false);

  useEffect(() => {
    if (pushed.current) return;
    pushed.current = true;
    try {
      const queue: Record<string, unknown>[] = window.adsbygoogle ?? [];
      queue.push({});
      window.adsbygoogle = queue;
    } catch {
      // 광고 차단기·스크립트 미로드 등으로 실패해도 페이지는 그대로 동작한다.
    }
  }, []);

  return (
    <ins
      className={`adsbygoogle block w-full ${className ?? ""}`}
      style={{ display: "block" }}
      data-ad-client={client}
      data-ad-slot={slot}
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  );
}
