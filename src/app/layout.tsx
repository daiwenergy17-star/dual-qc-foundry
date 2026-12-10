import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tanapol Foundry | Engineering, Automation & AI Systems",
  description:
    "Human-led engineering with a Dual-AI quality process for software rescue, automation, high-speed web, and custom AI systems.",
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
      <body>{children}</body>
    </html>
  );
}
