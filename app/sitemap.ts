import type { MetadataRoute } from "next";
import { siteUrl } from "@/app/layout";
import { PAGE_LAST_MODIFIED, QUIZ_DETAIL_LAST_MODIFIED } from "@/lib/sitemap-dates";

/**
 * 사이트맵. `lastmod` 는 `lib/sitemap-dates.ts` 의 URL별 실제 수정일을 쓴다.
 * (빌드 시각을 전부 똑같이 넣으면 크롤러가 변경 여부를 구분하지 못한다.)
 *
 * `/quiz` 상세 페이지는 이벤트마다 URL 이 생기므로 데이터에서 그대로 펼친다
 * (데이터에 이벤트를 추가하면 사이트맵도 자동으로 늘어난다).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const routes: {
    path: keyof typeof PAGE_LAST_MODIFIED;
    priority: number;
    changeFrequency: "daily" | "weekly" | "monthly";
  }[] = [
    { path: "/", priority: 1, changeFrequency: "daily" },
    { path: "/quiz", priority: 0.9, changeFrequency: "daily" },
    { path: "/quiz/answers", priority: 0.8, changeFrequency: "daily" },
    { path: "/calc", priority: 0.9, changeFrequency: "weekly" },
    { path: "/ai", priority: 0.9, changeFrequency: "weekly" },
    { path: "/benefits", priority: 0.8, changeFrequency: "weekly" },
    { path: "/deals", priority: 0.7, changeFrequency: "weekly" },
    { path: "/3d", priority: 0.7, changeFrequency: "weekly" },
    { path: "/about", priority: 0.4, changeFrequency: "monthly" },
    { path: "/privacy", priority: 0.3, changeFrequency: "monthly" },
  ];

  return [
    ...routes.map((route) => ({
      url: `${siteUrl}${route.path === "/" ? "" : route.path}`,
      lastModified: PAGE_LAST_MODIFIED[route.path],
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...Object.entries(QUIZ_DETAIL_LAST_MODIFIED).map(([path, lastModified]) => ({
      url: `${siteUrl}${path}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
