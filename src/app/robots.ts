import type { MetadataRoute } from "next";
import { getPublicEnv } from "../config/public-env";

const siteUrl = (getPublicEnv().siteUrl ?? "https://tanapol-foundry.vercel.app").replace(/\/$/, "");

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteUrl}/sitemap.xml`
  };
}
