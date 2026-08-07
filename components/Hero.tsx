"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { ArrowRight, FileText, Github, Linkedin, Mail, MapPin } from "lucide-react";
import { profile, socials } from "@/lib/data";

export default function Hero() {
  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setRoleIndex((i) => (i + 1) % profile.roles.length);
    }, 2400);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="relative overflow-hidden px-6 pb-20 pt-16 md:pb-28 md:pt-20">
      <div className="dotgrid pointer-events-none absolute inset-0 opacity-60" aria-hidden />
      <div
        className="pointer-events-none absolute -top-24 right-[-10%] h-72 w-72 rounded-full opacity-50 blur-3xl"
        style={{ background: "radial-gradient(circle, #cdeaf7 0%, transparent 70%)" }}
        aria-hidden
      />

      <div className="relative mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="flex flex-col items-center gap-8 text-center md:flex-row md:items-center md:gap-10 md:text-left"
        >
          {profile.avatar && (
            <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-full border-2 border-dashed border-[var(--color-accent-line)] bg-[var(--color-surface)] p-1.5 md:h-36 md:w-36">
              <Image
                src={profile.avatar}
                alt={profile.name}
                width={144}
                height={144}
                className="h-full w-full rounded-full object-cover"
                priority
              />
            </div>
          )}

          <div className="flex-1">
            <div className="mb-3 flex flex-wrap items-center justify-center gap-2 md:justify-start">
              <span className="pill inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent-deep)]" />
                {profile.status}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-xs font-medium text-[var(--color-muted)]">
                <MapPin className="h-3 w-3" /> {profile.location}
              </span>
            </div>

            <h1 className="font-heading text-4xl font-bold tracking-tight text-[var(--color-heading)] sm:text-5xl md:text-6xl">
              Hi, I&apos;m {profile.first}
            </h1>

            <div className="mt-3 h-9 font-heading text-2xl font-semibold text-[var(--color-accent-deep)] sm:text-3xl">
              {profile.roles[roleIndex]}
            </div>

            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[var(--color-foreground)] md:mx-0 md:text-lg">
              {profile.tagline}
            </p>

            <div className="mx-auto mt-3 max-w-2xl md:mx-0">
              <span className="inline-flex items-center gap-2 rounded-lg border border-dashed border-[var(--color-accent-line)] bg-[var(--color-accent-tint)]/60 px-3 py-1.5 font-mono text-xs text-[var(--color-accent-deep)]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--color-accent-deep)]" />
                Currently: {profile.currently}
              </span>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3 md:justify-start">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--color-accent)] px-5 py-2.5 text-sm font-semibold text-[#173444] transition-transform hover:scale-[1.03] hover:brightness-105"
              >
                View Projects <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="/resume"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--color-ink)] transition-colors hover:border-[var(--color-accent-line)] hover:bg-[var(--color-accent-tint)]"
              >
                <FileText className="h-4 w-4" /> Resume
              </a>
            </div>

            <div className="mt-6 flex items-center justify-center gap-4 md:justify-start">
              <SocialIcon href={socials.github} label="GitHub"><Github className="h-4 w-4" /></SocialIcon>
              <SocialIcon href={socials.linkedin} label="LinkedIn"><Linkedin className="h-4 w-4" /></SocialIcon>
              <SocialIcon href={socials.email} label="Email"><Mail className="h-4 w-4" /></SocialIcon>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function SocialIcon({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)] transition-colors hover:border-[var(--color-accent-line)] hover:bg-[var(--color-accent-tint)] hover:text-[var(--color-accent-deep)]"
    >
      {children}
    </a>
  );
}
