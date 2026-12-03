import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  // 로컬 검증 빌드처럼 기본 .next 를 쓰지 않아야 할 때만 환경변수로 경로를 바꾼다.
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  // 이벤트 요약 카드 이미지가 쓰는 한글 서브셋 글꼴을 서버 번들에 함께 넣는다.
  outputFileTracingIncludes: {
    "/quiz/og/[no]": ["./app/quiz/og/fonts/**"],
  },
};

export default nextConfig;
