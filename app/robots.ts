import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/agence/dashboard"],
    },
    sitemap: "https://twiza-mobility.vercel.app/sitemap.xml",
  };
}