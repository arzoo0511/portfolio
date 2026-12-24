import type { Metadata, Viewport } from "next";
import "./fonts.css";
import "./globals.css";
import StarBanner from "@/components/StarBanner";
import Navbar from "@/components/Navbar";

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "portfolio-three-nu-11f7kosxp6.vercel.app";

export const metadata: Metadata = {
  title: "Arzoo Rai · AI / ML Engineer",
  description:
    "Portfolio of Arzoo Rai, an AI and machine learning engineer: offline voice assistants, retrieval, computer vision, and the tests behind them.",
  metadataBase: new URL(`https://${host}`),
  // Pages without their own words here share these; the picture is app/opengraph-image.jpg.
  openGraph: { siteName: "Arzoo Rai", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#fafaf8",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth" data-scroll-behavior="smooth">
      <body className="antialiased bg-[var(--color-bg)] text-[var(--color-foreground)] font-sans">
        <StarBanner />
        <Navbar />
        {children}
      </body>
    </html>
  );
}
