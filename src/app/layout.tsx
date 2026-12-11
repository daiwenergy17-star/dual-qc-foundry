import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { getPublicEnv } from "@/config/public-env";
import { serializeJsonLd } from "../lib/json-ld";
import "./globals.css";

const env = getPublicEnv();

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl ?? "https://tanapol-foundry.vercel.app"),
  alternates: { canonical: "/" },
  title: "Tanapol Foundry | Engineering, Automation & AI Systems",
  description:
    "Human-led engineering with a Dual-AI quality process for software rescue, automation, web, and custom AI systems.",
  applicationName: "Tanapol Foundry",
  robots: { index: true, follow: true }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#0A0A0A"
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="th">
      <body>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd() }}
        />
      </body>
    </html>
  );
}
