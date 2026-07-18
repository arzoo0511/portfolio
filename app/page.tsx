import LiquidBackground from "@/components/neo/LiquidBackground";
import NeuralField from "@/components/neo/NeuralField";
import CustomCursor from "@/components/neo/CustomCursor";
import Preloader from "@/components/neo/Preloader";
import ScrollProgress from "@/components/neo/ScrollProgress";
import NavbarNeo from "@/components/neo/NavbarNeo";
import HeroNeo from "@/components/neo/sections/HeroNeo";
import AboutNeo from "@/components/neo/sections/AboutNeo";
import ExperienceNeo from "@/components/neo/sections/ExperienceNeo";
import ProjectsNeo from "@/components/neo/sections/ProjectsNeo";
import ResearchNeo from "@/components/neo/sections/ResearchNeo";
import ArsenalNeo from "@/components/neo/sections/ArsenalNeo";
import LeadershipNeo from "@/components/neo/sections/LeadershipNeo";
import ConnectNeo from "@/components/neo/sections/ConnectNeo";
import FooterNeo from "@/components/neo/sections/FooterNeo";
import { Marquee } from "@/components/neo/ui/Marquee";
import { marquee } from "@/components/neo/data";
import StillMode from "@/components/neo/StillMode";
import MotionPermissionPrompt from "@/components/neo/MotionPermissionPrompt";
import CommandPalette from "@/components/neo/CommandPalette";

export default function Home() {
  return (
    <>
      <StillMode />
      <Preloader />
      <MotionPermissionPrompt />

      {/* fixed art layers */}
      <LiquidBackground />
      <NeuralField />
      {/* readability scrim — mutes the art just enough for text contrast */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[1]"
        style={{ background: "rgba(5,3,8,0.34)" }}
      />
      <div className="grain" aria-hidden />
      <div className="vignette" aria-hidden />

      {/* interface chrome */}
      <CustomCursor />
      <ScrollProgress />
      <NavbarNeo />
      <CommandPalette />

      {/* content */}
      <main className="relative z-10">
        <HeroNeo />

        <div className="border-y border-white/5 bg-[#050308]/20 py-5 backdrop-blur-[2px]">
          <Marquee items={marquee} />
        </div>

        <AboutNeo />
        <ExperienceNeo />
        <ProjectsNeo />
        <ResearchNeo />
        <ArsenalNeo />
        <LeadershipNeo />
        <ConnectNeo />
        <FooterNeo />
      </main>
    </>
  );
}
