import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://twiza-mobility.vercel.app";

  return [
    { url: base, lastModified: new Date(), priority: 1 },
    { url: `${base}/recherche`, lastModified: new Date(), priority: 0.9 },
    { url: `${base}/aide`, lastModified: new Date(), priority: 0.5 },
    { url: `${base}/agence/connexion`, lastModified: new Date(), priority: 0.6 },
  ];
}