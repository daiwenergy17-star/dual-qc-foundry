import type { MetadataRoute } from "next";
import { getPublicEnv } from "../config/public-env";

const siteUrl = (getPublicEnv().siteUrl ?? "https://tanapol-foundry.vercel.app").replace(/\/$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1
    }
  ];
}
