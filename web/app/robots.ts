import type { MetadataRoute } from "next";
import { SITE } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    // Pages for signed-in people and form endpoints are of no use in search results.
    rules: [{ userAgent: "*", allow: "/", disallow: ["/dashboard", "/playground", "/checkout", "/signin", "/auth/", "/api/"] }],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
