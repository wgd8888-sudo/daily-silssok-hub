import { createOgImage } from "@/lib/og";

export const alt = "실속허브 계산기 — 단위가격·예적금·연봉·알바 급여";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default createOgImage({
  kicker: "LIVING CALCULATORS",
  headline: ["Four calculators", "that pay off."],
  sub: "Unit price · savings · take-home pay · part-time wage",
  chips: ["Unit price", "Take-home pay", "Weekly holiday pay"],
});
