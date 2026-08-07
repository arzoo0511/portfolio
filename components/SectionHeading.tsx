export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-10">
      {eyebrow && (
        <span className="mb-2 inline-block font-mono text-xs font-medium uppercase tracking-widest text-[var(--color-accent-deep)]">
          {eyebrow}
        </span>
      )}
      <h2 className="font-heading text-2xl font-bold tracking-tight text-[var(--color-heading)] sm:text-3xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-2 max-w-2xl text-sm text-[var(--color-muted)] sm:text-base">
          {subtitle}
        </p>
      )}
    </div>
  );
}
