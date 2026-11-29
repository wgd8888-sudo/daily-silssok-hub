import { Info, Receipt } from "lucide-react";
import { affiliateSlot } from "@/lib/ai";
import type { AiPlan } from "@/lib/schemas";
import { cn } from "@/lib/utils";

/**
 * 제휴·전환 슬롯 안내.
 *
 * data/ai-plans.json 의 `affiliateUrl` 이 채워지고 `disclosureRequired` 가 true 인
 * 플랜에서만 렌더된다. 지금 데이터는 모두 null/false 라 화면에는 나타나지 않는다.
 */
export function AffiliateDisclosure({
  plan,
  className,
}: {
  plan: AiPlan;
  className?: string;
}) {
  const slot = affiliateSlot(plan);
  if (!slot) return null;

  return (
    <p
      role="note"
      className={cn(
        "flex gap-1.5 rounded-xl border border-amber-300/60 bg-amber-50/70 px-2.5 py-2 text-[10.5px] leading-relaxed text-amber-800 dark:border-amber-400/25 dark:bg-amber-400/10 dark:text-amber-200",
        className,
      )}
    >
      <Info className="mt-0.5 h-3 w-3 shrink-0" aria-hidden />
      <span>
        <span className="font-bold">대가성 안내</span> · 이 링크를 통해 가입하거나
        결제하면 실속허브가 일정 수수료를 받을 수 있습니다. 표시 가격은 공식 요금
        페이지 기준이며 수수료로 달라지지 않습니다.
      </span>
    </p>
  );
}

/** 제휴 링크임을 링크 버튼 옆에 짧게 알리는 배지 */
export function AffiliateBadge({ plan }: { plan: AiPlan }) {
  const slot = affiliateSlot(plan);
  if (!slot) return null;

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 ring-1 ring-inset ring-amber-300/60 dark:bg-amber-400/10 dark:text-amber-300 dark:ring-amber-400/25">
      <Receipt className="h-2.5 w-2.5" aria-hidden />
      제휴
    </span>
  );
}
