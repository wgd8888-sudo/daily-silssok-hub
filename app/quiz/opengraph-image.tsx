import { createOgImage } from "@/lib/og";

export const alt = "실속허브 퀴즈 — 공공기관 경품을 마감일 D-Day 순으로";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default createOgImage({
  kicker: "QUIZ PRIZES · D-DAY",
  headline: ["Prizes sorted by", "closing date."],
  sub: "Public-institution quizzes and surveys, with D-Day at a glance",
  chips: ["D-Day countdown", "No-signup entries", "Checked daily"],
});
