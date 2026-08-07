import type { Metadata } from "next";
import { Download, Mail, MapPin, Phone } from "lucide-react";
import {
  profile,
  education,
  experience,
  projects,
  publications,
  skills,
} from "@/lib/data";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Resume — Arzoo Rai",
  description: "Resume of Arzoo Rai — AI/ML Engineer.",
};

function driveEmbedUrl(url: string) {
  const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
  return match ? `https://drive.google.com/file/d/${match[1]}/preview` : null;
}

export default function ResumePage() {
  const embedUrl = driveEmbedUrl(profile.resumeUrl);

  return (
    <main>
      <section className="px-6 pb-16 pt-14 md:pt-18">
        <div className="mx-auto max-w-4xl">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="mb-2 inline-block font-mono text-xs font-medium uppercase tracking-widest text-[var(--color-accent-deep)]">
                Resume
              </span>
              <h1 className="font-heading text-3xl font-bold tracking-tight text-[var(--color-heading)] sm:text-4xl">
                {profile.name}
              </h1>
              <p className="mt-1 text-sm text-[var(--color-muted)] sm:text-base">
                {profile.title} · {profile.location}
              </p>
            </div>
            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[var(--color-accent)] px-5 py-2.5 text-sm font-semibold text-[#173444] transition-transform hover:scale-[1.03] hover:brightness-105"
            >
              <Download className="h-4 w-4" /> Download PDF
            </a>
          </div>

          <div className="mt-4 flex flex-wrap gap-4 text-sm text-[var(--color-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5" /> {profile.email}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5" /> {profile.phone}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" /> {profile.location}
            </span>
          </div>

          {/* embedded live preview of the actual resume document */}
          {embedUrl && (
            <div className="card-dashed mt-8 overflow-hidden">
              <iframe
                src={embedUrl}
                title="Resume preview"
                className="h-[70vh] w-full"
                allow="autoplay"
              />
            </div>
          )}

          {/* text resume, kept in sync with the same data — good fallback + skimmable */}
          <div className="mt-10 space-y-10">
            <section>
              <h2 className="font-heading text-lg font-semibold text-[var(--color-heading)]">
                Education
              </h2>
              <div className="card-solid mt-3 p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-1">
                  <h3 className="text-sm font-semibold text-[var(--color-ink)]">
                    {education.school}
                  </h3>
                  <span className="font-mono text-xs text-[var(--color-muted)]">
                    {education.window}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[var(--color-foreground)]">
                  {education.degree} · CGPA {education.cgpa}
                </p>
                <p className="mt-1 text-xs text-[var(--color-muted)]">{education.cert}</p>
              </div>
            </section>

            <section>
              <h2 className="font-heading text-lg font-semibold text-[var(--color-heading)]">
                Experience
              </h2>
              <div className="mt-3 space-y-3">
                {experience.map((job) => (
                  <div key={job.company} className="card-solid p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-1">
                      <h3 className="text-sm font-semibold text-[var(--color-ink)]">
                        {job.role} · {job.company}
                      </h3>
                      <span className="font-mono text-xs text-[var(--color-muted)]">
                        {job.window}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--color-foreground)]">
                      {job.summary}
                    </p>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[var(--color-foreground)]">
                      {job.highlights.map((h) => (
                        <li key={h.title}>
                          <span className="font-medium text-[var(--color-ink)]">
                            {h.title}:
                          </span>{" "}
                          {h.body}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="font-heading text-lg font-semibold text-[var(--color-heading)]">
                Projects
              </h2>
              <div className="mt-3 space-y-3">
                {projects.map((p) => (
                  <div key={p.name} className="card-solid p-5">
                    <h3 className="text-sm font-semibold text-[var(--color-ink)]">
                      {p.name} — <span className="font-normal text-[var(--color-muted)]">{p.tag}</span>
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--color-foreground)]">
                      {p.blurb}
                    </p>
                    <p className="mt-2 font-mono text-xs text-[var(--color-muted)]">
                      {p.stack.join(" · ")}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="font-heading text-lg font-semibold text-[var(--color-heading)]">
                Publications
              </h2>
              <ul className="card-solid mt-3 list-disc space-y-2 p-5 pl-9 text-sm text-[var(--color-foreground)]">
                {publications.map((pub) => (
                  <li key={pub.title}>
                    {pub.title} — <span className="text-[var(--color-muted)]">{pub.venue}, {pub.year}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="font-heading text-lg font-semibold text-[var(--color-heading)]">
                Skills
              </h2>
              <div className="card-solid mt-3 space-y-2 p-5">
                {skills.map((group) => (
                  <p key={group.group} className="text-sm text-[var(--color-foreground)]">
                    <span className="font-medium text-[var(--color-ink)]">{group.group}:</span>{" "}
                    {group.items.join(", ")}
                  </p>
                ))}
              </div>
            </section>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
