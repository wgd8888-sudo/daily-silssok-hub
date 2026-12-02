import { createOgImage } from "@/lib/og";

export const alt = "실속허브 3D — 무료 3D 도안과 1개부터 출력 대행";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default createOgImage({
  kicker: "3D PRINTS · FREE FILES",
  headline: ["Print it yourself,", "from free STL files."],
  sub: "Free 3D models for everyday fixes · local print-on-demand",
  chips: ["Free models", "One-off printing", "PETG / PLA guide"],
});
