import { ImageResponse } from "next/og";

/**
 * 페이지별 OG(공유 카드) 이미지 생성 도우미.
 *
 * 각 `app/<route>/opengraph-image.tsx` 가 이 팩토리를 불러 같은 디자인에
 * 문구만 바꿔 쓴다. 한글 폰트를 싣지 않는 Satori 환경이라 이미지 안 글자는
 * 영문으로만 쓴다(한글 제목은 og:title 메타데이터가 담당한다).
 */

export const OG_SIZE = { width: 1200, height: 630 } as const;

export type OgContent = {
  /** 왼쪽 위 작은 라벨 (영문 대문자 권장) */
  kicker: string;
  /** 큰 제목 1~2줄 */
  headline: string[];
  /** 제목 아래 설명 한 줄 */
  sub: string;
  /** 아래쪽 알약형 태그 */
  chips?: readonly string[];
};

const CHIP_TONES: readonly string[] = [
  "rgba(110,231,183,0.16)",
  "rgba(255,255,255,0.08)",
  "rgba(167,139,250,0.18)",
];

export function createOgImage({ kicker, headline, sub, chips = [] }: OgContent) {
  return function OgImage() {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "72px",
            background:
              "radial-gradient(75% 85% at 10% 0%, #064e3b 0%, #052e2b 42%, #09090b 100%)",
            color: "white",
            fontFamily: "sans-serif",
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              right: -140,
              top: -160,
              width: 480,
              height: 480,
              borderRadius: 9999,
              background:
                "radial-gradient(circle, rgba(16,185,129,0.55) 0%, rgba(16,185,129,0) 70%)",
              display: "flex",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: -120,
              bottom: -180,
              width: 420,
              height: 420,
              borderRadius: 9999,
              background:
                "radial-gradient(circle, rgba(45,212,191,0.35) 0%, rgba(45,212,191,0) 70%)",
              display: "flex",
            }}
          />

          {/* 브랜드 + 페이지 라벨 */}
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 18,
                background: "linear-gradient(135deg, #34d399 0%, #14b8a6 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                width="30"
                height="30"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#042f2e"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5" />
                <path d="M16 12h.01" />
              </svg>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: -0.5 }}>
                SILSSOK HUB
              </div>
              <div
                style={{
                  fontSize: 17,
                  color: "#6ee7b7",
                  marginTop: 2,
                  letterSpacing: 1.2,
                }}
              >
                {kicker}
              </div>
            </div>
          </div>

          {/* 제목 */}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                fontSize: 74,
                fontWeight: 800,
                lineHeight: 1.12,
                letterSpacing: -2.2,
                display: "flex",
                flexDirection: "column",
              }}
            >
              {headline.map((line, index) => (
                <span
                  key={line}
                  style={index === headline.length - 1 ? { color: "#6ee7b7" } : undefined}
                >
                  {line}
                </span>
              ))}
            </div>
            <div
              style={{
                fontSize: 26,
                color: "rgba(255,255,255,0.72)",
                marginTop: 24,
                display: "flex",
              }}
            >
              {sub}
            </div>
          </div>

          {/* 태그 */}
          <div style={{ display: "flex", gap: 14 }}>
            {chips.map((label, index) => (
              <div
                key={label}
                style={{
                  background: CHIP_TONES[index % CHIP_TONES.length],
                  border: "1px solid rgba(255,255,255,0.16)",
                  padding: "12px 22px",
                  borderRadius: 9999,
                  fontSize: 23,
                  fontWeight: 700,
                  color: "rgba(255,255,255,0.9)",
                  display: "flex",
                }}
              >
                {label}
              </div>
            ))}
          </div>
        </div>
      ),
      { ...OG_SIZE },
    );
  };
}
