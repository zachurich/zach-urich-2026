import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { showPreviewContent } from "@/lib/mdx";

export default function robots(): MetadataRoute.Robots {
  // Keep staging/preview deployments out of search results.
  if (showPreviewContent) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
