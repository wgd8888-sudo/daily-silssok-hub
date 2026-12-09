import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { quizByNo } from "@/lib/data";
import { buildQuizDetail } from "@/lib/quiz-detail";
import { formatDotDate, todayInKorea } from "@/lib/date";
import { formatDotDeadline } from "@/lib/deadline";

/**
 * 이벤트별 요약 카드 이미지 (OG / 공유 카드).
 *
 * 기관이 배포한 포스터를 가져다 쓰지 않고, 실속허브 데이터로 직접 그린다.
 * 고유 번호·기관·제목·D-Day·경품·기간(마감 시각이 있으면 시각까지)만 담는 단순한 카드라
 * 저작권 문제가 없다.
 *
 * 빌드 때 12장을 모두 정적 생성하면 빌드 워커에서 큰 PNG 를 연속으로 그리다
 * 실패(svgload_buffer / vips2png)하는 경우가 있어, 이 라우트는 요청 때 그린다.
 * 대신 응답에 CDN 캐시 헤더를 붙여, 한 번 그린 이미지는 오래 재사용된다.
 *
 * Satori 는 기본 글꼴에 한글이 없어 `app/quiz/og/fonts/` 의 한글 서브셋을 쓴다
 * (Pretendard OFL 1.1 을 필요한 범위만 남기고 이름을 SilssokSans 로 바꾼 것 —
 *  라이선스 원문은 같은 폴더 `OFL.txt`). 빌드·요청 때 네트워크를 타지 않는다.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** D-Day 표시가 있어 30분마다 새로 그리고, 그 사이에는 CDN 캐시를 쓴다. */
const CACHE_CONTROL = "public, s-maxage=1800, stale-while-revalidate=86400";

type LoadedFont = {
  name: string;
  data: ArrayBuffer;
  weight: 400 | 700;
  style: "normal";
};

let fontCache: LoadedFont[] | null = null;

function readFont(fileName: string): ArrayBuffer | null {
  try {
    const buffer = readFileSync(join(process.cwd(), "app/quiz/og/fonts", fileName));
    return buffer.buffer.slice(
      buffer.byteOffset,
      buffer.byteOffset + buffer.byteLength,
    ) as ArrayBuffer;
  } catch {
    // 글꼴 파일이 없으면 시스템 글꼴로 떨어진다(한글이 깨질 수 있다).
    return null;
  }
}

function loadFonts(): LoadedFont[] {
  if (fontCache) return fontCache;
  const regular = readFont("SilssokSans-Regular.otf");
  const bold = readFont("SilssokSans-Bold.otf");
  const fonts: LoadedFont[] = [];
  if (regular) {
    fonts.push({ name: "SilssokSans", data: regular, weight: 400, style: "normal" });
  }
  if (bold) {
    fonts.push({ name: "SilssokSans", data: bold, weight: 700, style: "normal" });
  }
  fontCache = fonts;
  return fonts;
}

function clip(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ no: string }> },
) {
  const { no } = await params;
  const item = quizByNo(Number(no));
  if (!item) return new Response("Not found", { status: 404 });

  const detail = buildQuizDetail(item, todayInKorea());
  const fonts = loadFonts();
  const closed = detail.status === "closed";
  const ddayColor = closed
    ? "rgba(255,255,255,0.14)"
    : detail.daysLeft <= 3
      ? "#f43f5e"
      : detail.daysLeft <= 7
        ? "#fbbf24"
        : "rgba(255,255,255,0.14)";
  const ddayTextColor = closed
    ? "rgba(255,255,255,0.5)"
    : detail.daysLeft <= 7
      ? "#111827"
      : "#d1fae5";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "60px 68px",
          background:
            "radial-gradient(90% 120% at 0% 0%, #064e3b 0%, #052e2b 45%, #09090b 100%)",
          color: "white",
          fontFamily: fonts.length > 0 ? "SilssokSans" : "sans-serif",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -120,
            top: -140,
            width: 420,
            height: 420,
            borderRadius: 9999,
            background:
              "radial-gradient(circle, rgba(16,185,129,0.45) 0%, rgba(16,185,129,0) 70%)",
            display: "flex",
          }}
        />

        {/* 브랜드 줄 */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: 14,
                background: "linear-gradient(135deg, #34d399 0%, #14b8a6 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 22,
                color: "#042f2e",
                fontWeight: 700,
              }}
            >
              실
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: 1.4 }}>
                SILSSOK HUB
              </div>
              <div style={{ fontSize: 14, color: "#6ee7b7", letterSpacing: 1 }}>
                공공기관 퀴즈·설문 요약 카드
              </div>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.16)",
              borderRadius: 9999,
              padding: "8px 16px",
              fontSize: 18,
              fontWeight: 700,
              color: "#a7f3d0",
            }}
          >
            <span style={{ fontSize: 22, letterSpacing: 1 }}>{detail.code}</span>
            <span style={{ color: "rgba(255,255,255,0.4)" }}>·</span>
            <span>{clip(item.category, 6)}</span>
          </div>
        </div>

        {/* 기관 + 제목 + 경품 */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: "#6ee7b7" }}>
            {clip(item.host, 24)}
          </div>
          <div
            style={{
              fontSize: 54,
              fontWeight: 700,
              lineHeight: 1.24,
              letterSpacing: -1.2,
              marginTop: 12,
              maxWidth: 980,
              display: "flex",
            }}
          >
            {clip(item.title, 46)}
          </div>
          <div
            style={{
              fontSize: 22,
              color: "rgba(255,255,255,0.72)",
              marginTop: 18,
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <span>경품</span>
            <span style={{ color: "white", fontWeight: 700 }}>{clip(item.prize, 26)}</span>
            {item.winners ? (
              <span style={{ color: "#6ee7b7" }}>
                · {item.winners.toLocaleString("ko-KR")}명 추첨
              </span>
            ) : null}
          </div>
        </div>

        {/* 하단: D-Day + 기간 + 사이트 */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                borderRadius: 14,
                padding: "10px 20px",
                fontSize: 26,
                fontWeight: 700,
                background: ddayColor,
                color: ddayTextColor,
              }}
            >
              {closed ? "마감" : detail.ddayText}
            </div>
            <div style={{ display: "flex", fontSize: 19, color: "rgba(255,255,255,0.62)" }}>
              {formatDotDate(item.startDate)} ~ {formatDotDeadline(item.endDate, item.endTime)}
            </div>
          </div>
          <div style={{ display: "flex", fontSize: 18, color: "rgba(255,255,255,0.42)" }}>
            silssok.vercel.app/quiz
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: { "Cache-Control": CACHE_CONTROL },
      ...(fonts.length > 0 ? { fonts } : {}),
    },
  );
}
