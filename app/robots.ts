import type { MetadataRoute } from "next";
import { siteUrl } from "@/app/layout";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // 초대 링크 리다이렉트와 집계 API 는 검색 결과에 나올 내용이 아니다.
        disallow: ["/go/", "/api/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
