import { createOgImage } from "@/lib/og";

export const alt = "실속허브 지원금 — 정부·지자체 혜택 확인 가이드";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default createOgImage({
  kicker: "BENEFITS · CLAIM NOW",
  headline: ["Money you can", "claim this month."],
  sub: "Government and local benefit guides, checked against official notices",
  chips: ["Official sources", "Step by step", "Free to check"],
});
