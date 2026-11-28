import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  // 로컬 검증 빌드처럼 기본 .next 를 쓰지 않아야 할 때만 환경변수로 경로를 바꾼다.
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
};

export default nextConfig;
