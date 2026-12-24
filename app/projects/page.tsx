import type { Metadata } from "next";
import Showcase from "@/components/showcase/Showcase";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Projects · Arzoo Rai",
  description:
    "Projects by Arzoo Rai you can take apart: an offline car robot, a trading agent, spoken-PII redaction and more.",
};

export default function ProjectsPage() {
  return (
    <main>
      <link rel="preload" href="/fonts/unbounded.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      <Showcase />
      <Footer />
    </main>
  );
}
