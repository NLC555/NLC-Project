import type { MetadataRoute } from "next";

const BASE = process.env.NEXT_PUBLIC_SITE_URL || "https://example.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "/",
    "/logistics",
    "/logistics/services",
    "/logistics/fleet",
    "/logistics/coverage",
    "/logistics/quote",
    "/logistics/about",
    "/logistics/contact",
    "/logistics/careers",
    "/logistics/faqs",
    "/logistics/privacy-policy",
    "/logistics/terms",
    "/construction",
    "/construction/services",
    "/construction/projects",
    "/construction/equipment",
    "/construction/quote",
    "/construction/contact",
  ];

  return routes.map((route) => ({
    url: `${BASE}${route}`,
    changeFrequency: route === "/" || route === "/logistics" || route === "/construction" ? "weekly" : "monthly",
    priority: route === "/" ? 1 : route === "/logistics" || route === "/construction" ? 0.9 : 0.7,
  }));
}
