import type { MetadataRoute } from "next";
import { siteUrl } from "@/app/layout";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const routes: { path: string; priority: number; changeFrequency: "daily" | "weekly" | "monthly" }[] = [
    { path: "/", priority: 1, changeFrequency: "daily" },
    { path: "/quiz", priority: 0.9, changeFrequency: "daily" },
    { path: "/calc", priority: 0.9, changeFrequency: "weekly" },
    { path: "/ai", priority: 0.9, changeFrequency: "weekly" },
    { path: "/benefits", priority: 0.8, changeFrequency: "weekly" },
    { path: "/deals", priority: 0.7, changeFrequency: "weekly" },
    { path: "/3d", priority: 0.7, changeFrequency: "weekly" },
    { path: "/about", priority: 0.4, changeFrequency: "monthly" },
    { path: "/privacy", priority: 0.3, changeFrequency: "monthly" },
  ];

  return routes.map((route) => ({
    url: `${siteUrl}${route.path === "/" ? "" : route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
