import { createOgImage } from "@/lib/og";

export const alt = "실속허브 딜 — 생활 필수템 기준가 큐레이션";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default createOgImage({
  kicker: "DEALS · FAIR PRICE",
  headline: ["What to buy,", "and at what price."],
  sub: "Everyday essentials curated with a price-checked baseline",
  chips: ["Price checked", "4-step checklist", "Coupang Partners"],
});
