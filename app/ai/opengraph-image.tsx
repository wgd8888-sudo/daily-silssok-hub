import { createOgImage } from "@/lib/og";

export const alt = "실속허브 AI — AI 구독·API 요금 비교와 손익분기 계산";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default createOgImage({
  kicker: "AI PLANS · VS API",
  headline: ["AI subscriptions", "vs API, priced."],
  sub: "15 plans compared by monthly cost, limits and API access",
  chips: ["15 plans", "Break-even calc", "Official pricing"],
});
