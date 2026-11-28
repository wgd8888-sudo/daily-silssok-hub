import type { Metadata, Viewport } from "next";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://daily-silssok-hub.vercel.app";

const siteName = "실속허브";
const defaultTitle = "실속허브 — 매일 챙기는 공공기관 경품·지원금·생활 계산기";
const defaultDescription =
  "마감 임박 공공기관 퀴즈·설문 경품을 D-Day와 함께 모아 보여주고, 단위가격·예적금·연봉 실수령액 계산기와 지원금 가이드, 생필품 최저가 체크리스트를 한곳에서 제공합니다.";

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
    "예적금 계산기",
    "연봉 실수령액 계산기",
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
    card: "summary_large_image",
    title: defaultTitle,
    description: defaultDescription,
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
};

export const viewport: Viewport = {
  themeColor: "#059669",
  width: "device-width",
  initialScale: 1,
};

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
    <html lang="ko">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <script
          type="application/ld+json"
          // 구조화 데이터: 검색엔진이 사이트 이름과 소개를 인식하도록 한다.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <SiteHeader />
        <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
