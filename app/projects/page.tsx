import type { Metadata } from "next";
import { projects } from "@/lib/data";
import ProjectCard from "@/components/ProjectCard";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Projects — Arzoo Rai",
  description: "All projects built by Arzoo Rai — AI/ML engineering, research and full-stack work.",
};

export default function ProjectsPage() {
  return (
    <main>
      <section className="px-6 pb-16 pt-14 md:pt-18">
        <div className="mx-auto max-w-6xl">
          <span className="mb-2 inline-block font-mono text-xs font-medium uppercase tracking-widest text-[var(--color-accent-deep)]">
            All Work
          </span>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-[var(--color-heading)] sm:text-4xl">
            Projects
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-muted)] sm:text-base">
            Research pipelines, autonomous-systems work, and full-stack builds — everything in one place.
          </p>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.name} project={project} />
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
