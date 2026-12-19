import type { MetadataRoute } from "next";
import { destinations } from "@/modules/destinations/data";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const pages = ["", "/discover", "/smart-map", "/ai-trip-planner", "/local-connect", "/about"];
  return [
    ...pages.map((path) => ({ url: `${base}${path}`, changeFrequency: "weekly" as const, priority: path === "" ? 1 : 0.8 })),
    ...destinations.map((destination) => ({ url: `${base}/destinations/${destination.slug}`, lastModified: destination.lastUpdated, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
