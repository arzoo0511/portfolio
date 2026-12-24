import type { Metadata, Viewport } from "next";
import "./globals.css";
import StarBanner from "@/components/StarBanner";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Arzoo Rai · AI / ML Engineer",
  description:
    "Portfolio of Arzoo Rai, an AI/ML engineer building intelligent systems: BEV perception for autonomous driving, on-device voice assistants, and self-critiquing RL trading agents.",
  metadataBase: new URL("https://arzoorai.dev"),
  openGraph: {
    title: "Arzoo Rai · AI / ML Engineer",
    description:
      "Intelligent systems that see, listen and decide. Perception · On-device AI · RL · Agents.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#fafaf8",
};

// Loaded at runtime via <link> (React 19 hoists these to <head>) so the build
// never blocks on a font-server fetch.
const FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Libre+Baskerville:wght@400;700&family=JetBrains+Mono:wght@400;500&display=swap";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth" data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link rel="stylesheet" href={FONTS_HREF} />
      </head>
      <body className="antialiased bg-[var(--color-bg)] text-[var(--color-foreground)] font-sans">
        <StarBanner />
        <Navbar />
        {children}
      </body>
    </html>
  );
}
