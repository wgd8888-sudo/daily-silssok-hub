import { AdSenseUnit } from "@/components/ads/AdSenseUnit";
import { monetagInstallCode, resolveAdSlot } from "@/lib/ads";
import { cn } from "@/lib/utils";

/**
 * 환경변수만으로 붙는 네이티브 광고 슬롯.
 *
 * 광고를 아직 신청하지 않았거나(대부분의 초기 상태) 환경변수가 비어 있으면
 * **아무것도 렌더링하지 않는다.** 빈 박스·여백·테두리가 남지 않게 하려는 것이고,
 * 나중에 Vercel 에 값만 넣고 다시 배포하면 그때부터 이 자리에 광고가 나온다.
 *
 * 붙이는 법 (Vercel → Project → Settings → Environment Variables, Production):
 *  - Adsterra : NEXT_PUBLIC_ADSTERRA_NATIVE_URL, NEXT_PUBLIC_ADSTERRA_CONTAINER_ID
 *  - AdSense  : NEXT_PUBLIC_ADSENSE_CLIENT, NEXT_PUBLIC_ADSENSE_SLOT
 *  - Monetag  : NEXT_PUBLIC_MONETAG_TAG (존 ID), 선택 NEXT_PUBLIC_MONETAG_SCRIPT
 *
 * 클릭·과금이 걸린 요소라 `aria-hidden` 으로 숨기지 않고 "광고" 라벨을 붙인다.
 */
export function AdSlot({
  className,
  label = "광고",
  minHeight = 250,
}: {
  className?: string;
  label?: string;
  /** 광고가 채워지기 전 레이아웃이 튀지 않도록 잡아 두는 최소 높이(px) */
  minHeight?: number;
}) {
  const config = resolveAdSlot();
  if (!config) return null;

  // Monetag 태그 존은 배너가 아니라 페이지 위에 뜨는 오버레이형이라, 자리를 잡아 두면
  // 빈 박스만 남는다. Monetag 가 발급한 설치 코드를 그대로 넣어 스크립트만 붙인다.
  if (config.provider === "monetag") {
    return (
      <script
        dangerouslySetInnerHTML={{
          __html: monetagInstallCode(config.zone, config.scriptUrl),
        }}
      />
    );
  }

  return (
    <aside
      aria-label={label}
      className={cn(
        "relative overflow-hidden rounded-2xl border border-zinc-200/70 bg-white/60 p-2 dark:border-zinc-800/70 dark:bg-zinc-900/40",
        className,
      )}
    >
      <span className="absolute left-3 top-2 z-10 rounded bg-zinc-900/5 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-zinc-400 dark:bg-white/10 dark:text-zinc-500">
        {label}
      </span>

      {config.provider === "adsterra" ? (
        <div className="pt-4">
          <div id={config.containerId} style={{ minHeight }} className="w-full" />
          {/* eslint-disable-next-line @next/next/no-sync-scripts */}
          <script async data-cfasync="false" src={config.scriptUrl} />
        </div>
      ) : null}

      {config.provider === "adsense" ? (
        <div className="pt-4">
          <script
            async
            crossOrigin="anonymous"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${config.client}`}
          />
          <AdSenseUnit client={config.client} slot={config.slot} />
        </div>
      ) : null}
    </aside>
  );
}
