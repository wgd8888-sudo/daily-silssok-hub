import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { ThemeProvider } from "@/components/ThemeProvider";

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://silssok.vercel.app";

const siteName = "실속허브";
const defaultTitle =
  "실속허브 — 공공기관 경품·지원금·생활 계산기·AI 요금 비교";
const defaultDescription =
  "마감 임박 공공기관 퀴즈·설문 경품을 D-Day와 함께 모아 보여주고, 단위가격·예적금·연봉 실수령액 계산기와 지원금 가이드, AI 구독·API 요금 비교, 생필품 최저가 체크리스트를 한곳에서 제공합니다.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: defaultTitle,
    template: `%s | ${siteName}`,
  },
  description: defaultDescription,
  applicationName: siteName,
  keywords: [
    "공공기관 퀴즈",
    "공공기관 이벤트",
    "네이버페이 경품",
    "정부 지원금",
    "지역화폐 인센티브",
    "단위가격 계산기",
    "고향사랑기부제",
    "고향사랑기부 세액공제",
    "연말정산",
    "예적금 계산기",
    "연봉 실수령액 계산기",
    "알바 급여 계산기",
    "주휴수당 계산기",
    "2026 최저임금",
    "AI 구독 비교",
    "ChatGPT 요금제",
    "Claude 요금제",
    "앱테크",
    "생필품 최저가",
  ],
  authors: [{ name: siteName }],
  creator: siteName,
  publisher: siteName,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName,
    url: "/",
    title: defaultTitle,
    description: defaultDescription,
  },
  twitter: {
    // 카드 형태만 정한다. 제목·설명·이미지는 페이지 메타데이터(og)를 그대로 쓰도록
    // 여기서 값을 박지 않는다(서브페이지에서 사이트 대표 제목이 뜨는 것을 막는다).
    card: "summary_large_image",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  category: "finance",
  // 검색엔진 소유 확인용 메타태그 (구글 서치 콘솔·네이버 서치어드바이저)
  verification: {
    google: "_N1IBBr8SjyMcZqM45cycmnAFiYSdcgvKbaI2W5sbUg",
    other: {
      "naver-site-verification": "8dc1ef34e6bf94032b40738d282430edc17752f1",
    },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
  width: "device-width",
  initialScale: 1,
};

/** 첫 페인트 전에 다크 모드 클래스를 넣어 화면 깜빡임을 막는다. */
const themeInitScript = `(function(){try{var k="silssok-theme";var s=localStorage.getItem(k);var d=s?s==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;var r=document.documentElement;r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light";}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: siteName,
        inLanguage: "ko-KR",
        description: defaultDescription,
      },
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: siteName,
        url: siteUrl,
      },
    ],
  };

  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-zinc-50 text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-100">
        <script
          type="application/ld+json"
          // 구조화 데이터: 검색엔진이 사이트 이름과 소개를 인식하도록 한다.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ThemeProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-zinc-900 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
          >
            본문으로 건너뛰기
          </a>
          <SiteHeader />
          <main
            id="main"
            className="mx-auto w-full max-w-6xl px-4 pb-20 pt-6 sm:px-6 sm:pt-8 lg:px-8"
          >
            {children}
          </main>
          <SiteFooter />
        </ThemeProvider>
        {/* Vercel Web Analytics: 쿠키 없이 방문자·페이지뷰만 집계한다(Hobby 무료). */}
        <Analytics />
        {/* Vercel Speed Insights: 실제 방문자의 Core Web Vitals(LCP·INP·CLS)를 모은다. */}
        <SpeedInsights />
      </body>
    </html>
  );
}
