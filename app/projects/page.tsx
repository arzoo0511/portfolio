import type { Metadata } from "next";
import Showcase from "@/components/showcase/Showcase";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Projects · Arzoo Rai",
  description:
    "Projects by Arzoo Rai you can take apart: an offline car robot, a self-critiquing trading agent, spoken-PII redaction and more.",
};

// Loaded at runtime like the site fonts in app/layout.tsx, so builds never wait on it.
const DISPLAY_FONT =
  "https://fonts.googleapis.com/css2?family=Unbounded:wght@500;600;700;800&display=swap";

export default function ProjectsPage() {
  return (
    <main>
      <link rel="stylesheet" href={DISPLAY_FONT} precedence="default" />
      <Showcase />
      <Footer />
    </main>
  );
}
