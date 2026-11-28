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
              color: "#042f2e",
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
            <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: -0.5 }}>
              SILSSOK HUB
            </div>
            <div
              style={{
                fontSize: 16,
                color: "#6ee7b7",
                marginTop: 2,
                letterSpacing: 0.5,
              }}
            >
              Daily life-money hub
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 78,
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: -2.4,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>Money and time to claim,</span>
            <span style={{ color: "#6ee7b7" }}>all on one screen.</span>
          </div>
          <div
            style={{
              fontSize: 27,
              color: "rgba(255,255,255,0.72)",
              marginTop: 24,
              display: "flex",
            }}
          >
            Public quiz prizes · Living calculators · Benefits · Deal checklists
          </div>
        </div>

        <div style={{ display: "flex", gap: 14 }}>
          {["D-DAY prize list", "3 live calculators", "Benefit checklist"].map(
            (label) => (
              <div
                key={label}
                style={{
                  background: "rgba(255,255,255,0.08)",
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
            ),
          )}
        </div>
      </div>
    ),
    { ...size },
  );
}
