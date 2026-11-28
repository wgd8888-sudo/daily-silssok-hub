import { ImageResponse } from "next/og";

export const alt = "실속허브 — 공공기관 경품·생활 계산기 허브";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "linear-gradient(135deg, #047857 0%, #059669 55%, #0d9488 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 34, opacity: 0.9, letterSpacing: 2 }}>
          SILSSOK HUB
        </div>
        <div style={{ display: "flex", fontSize: 78, fontWeight: 800, marginTop: 18 }}>
          Daily money-saving hub
        </div>
        <div style={{ display: "flex", fontSize: 40, marginTop: 26, opacity: 0.95 }}>
          Public quiz prizes · Living calculators · Benefit guide
        </div>
        <div
          style={{
            display: "flex",
            gap: 18,
            marginTop: 56,
            fontSize: 28,
            fontWeight: 700,
          }}
        >
          <span
            style={{
              background: "rgba(255,255,255,0.16)",
              padding: "14px 26px",
              borderRadius: 18,
            }}
          >
            D-DAY quiz list
          </span>
          <span
            style={{
              background: "rgba(255,255,255,0.16)",
              padding: "14px 26px",
              borderRadius: 18,
            }}
          >
            3 calculators
          </span>
        </div>
      </div>
    ),
    { ...size },
  );
}
