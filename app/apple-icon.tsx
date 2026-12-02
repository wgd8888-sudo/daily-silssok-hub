import { ImageResponse } from "next/og";

/**
 * iOS 홈 화면 아이콘(`app/apple-icon.tsx`).
 * 글자 없이 브랜드 마크만 그려 폰트 의존 없이 만든다.
 */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background:
            "linear-gradient(135deg, #34d399 0%, #14b8a6 55%, #0d9488 100%)",
        }}
      >
        <svg
          width="104"
          height="104"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#042f2e"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5" />
          <path d="M16 12h.01" />
        </svg>
      </div>
    ),
    { ...size },
  );
}
