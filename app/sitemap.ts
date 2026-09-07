import type { MetadataRoute } from "next";

const VILLES = ["tanger", "rabat", "sale", "temara", "casablanca", "marrakech", "fes", "agadir"];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://twiza-mobility.vercel.app";

  const villesUrls = VILLES.map((ville) => ({
    url: `${base}/location-voiture-${ville}`,
    lastModified: new Date(),
    priority: 0.8,
  }));

  return [
    { url: base, lastModified: new Date(), priority: 1 },
    { url: `${base}/recherche`, lastModified: new Date(), priority: 0.9 },
    { url: `${base}/aide`, lastModified: new Date(), priority: 0.5 },
    { url: `${base}/agence/connexion`, lastModified: new Date(), priority: 0.6 },
    ...villesUrls,
  ];
}