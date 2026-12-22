import { MotionConfig } from "framer-motion";
import {
  ArrowRight,
  Award,
  Briefcase,
  Cpu,
  FileDown,
  GraduationCap,
  Mail,
} from "lucide-react";
import { BentoCard } from "@/components/BentoCard";
import { CopyEmailButton } from "@/components/CopyEmailButton";
import { Navbar } from "@/components/Navbar";
import {
  EDUCATION,
  EXPERIENCE,
  FEATURED_PROJECT,
  METRICS,
  QUICK_FACTS,
  SITE,
  SKILLS,
} from "@/data/profile";

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M19 3a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h14zm-.5 15.5v-5.3a3.26 3.26 0 00-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 011.4 1.4v4.93h2.75zM6.88 8.56a1.68 1.68 0 001.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 00-1.69 1.69c0 .93.76 1.68 1.69 1.68zm1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

export default function Home() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen">
        <Navbar />

        <main className="mx-auto max-w-6xl space-y-5 px-4 py-8 sm:px-6 sm:py-12">
          {/* Hero row */}
          <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <BentoCard className="flex flex-col justify-between lg:col-span-8 sm:p-8">
              <div>
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card-subtle)] px-3 py-1 font-mono text-xs text-[var(--fg-muted)]">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
                  {SITE.role}
                </div>
                <h1 className="text-3xl font-semibold tracking-tight text-[var(--fg)] sm:text-5xl">
                  {SITE.name}
                </h1>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--fg-muted)] sm:text-lg">
                  {SITE.tagline}
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-2.5">
                <a
                  href={SITE.cvPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--fg)] px-4 py-2 text-sm font-medium text-[var(--bg)] transition-opacity hover:opacity-85"
                >
                  <FileDown className="h-4 w-4" aria-hidden="true" />
                  Download CV
                </a>
                <a
                  href={SITE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card-subtle)] px-4 py-2 text-sm font-medium text-[var(--fg)] transition-colors hover:border-[var(--border-hover)]"
                >
                  <GitHubIcon className="h-4 w-4" />
                  GitHub
                </a>
                <a
                  href={SITE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card-subtle)] px-4 py-2 text-sm font-medium text-[var(--fg)] transition-colors hover:border-[var(--border-hover)]"
                >
                  <LinkedInIcon className="h-4 w-4" />
                  LinkedIn
                </a>
                <CopyEmailButton email={SITE.email} />
              </div>
            </BentoCard>

            <BentoCard delay={0.06} className="flex flex-col justify-between lg:col-span-4">
              <div>
                <h2 className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--fg-muted)]">
                  Snapshot
                </h2>
                <dl className="mt-4 space-y-3.5">
                  {QUICK_FACTS.map((fact) => (
                    <div
                      key={fact.label}
                      className="flex items-baseline justify-between gap-4 border-b border-[var(--border)] pb-3 last:border-b-0 last:pb-0"
                    >
                      <dt className="text-xs text-[var(--fg-muted)]">{fact.label}</dt>
                      <dd className="text-right text-sm font-medium text-[var(--fg)]">
                        {fact.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
              <a
                href={`mailto:${SITE.email}`}
                className="mt-6 inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent)] transition-opacity hover:opacity-80"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                {SITE.email}
              </a>
            </BentoCard>
          </section>

          {/* Metrics row */}
          <section aria-label="Selected impact metrics" className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {METRICS.map((metric, idx) => (
              <BentoCard key={metric.value} delay={0.04 * idx} className="flex flex-col justify-between">
                <div>
                  <p className="font-mono text-3xl font-semibold tracking-tight text-[var(--fg)]">
                    {metric.value}
                  </p>
                  <p className="mt-1 text-sm font-medium text-[var(--accent)]">
                    {metric.label}
                  </p>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[var(--fg-muted)]">
                  {metric.detail}
                </p>
              </BentoCard>
            ))}
          </section>

          {/* Experience */}
          <section id="experience" className="scroll-mt-20 space-y-4 pt-4">
            <div className="flex items-center gap-2 px-1">
              <Briefcase className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <h2 className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--fg-muted)]">
                Experience
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {EXPERIENCE.map((item, idx) => (
                <BentoCard key={item.company} delay={0.05 * idx}>
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
                    <div>
                      <h3 className="text-xl font-semibold tracking-tight text-[var(--fg)]">
                        {item.company}
                      </h3>
                      <p className="text-sm text-[var(--fg-muted)]">{item.role}</p>
                    </div>
                    <span className="inline-flex w-fit shrink-0 rounded-full border border-[var(--border)] bg-[var(--card-subtle)] px-3 py-1 font-mono text-xs text-[var(--fg-muted)]">
                      {item.period}
                    </span>
                  </div>

                  <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[var(--fg-muted)]">
                    {item.bullets.map((bullet) => (
                      <li key={bullet} className="flex gap-2.5">
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-[var(--border)] bg-[var(--card-subtle)] px-2.5 py-1 font-mono text-xs text-[var(--fg-muted)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </BentoCard>
              ))}
            </div>
          </section>

          {/* Projects & Education */}
          <section id="projects" className="scroll-mt-20 grid grid-cols-1 gap-4 pt-4 lg:grid-cols-12">
            <BentoCard className="flex flex-col justify-between lg:col-span-7">
              <div>
                <div className="flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  <span className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--fg-muted)]">
                    Featured Project
                  </span>
                </div>
                <h3 className="mt-3 text-xl font-semibold tracking-tight text-[var(--fg)]">
                  {FEATURED_PROJECT.title}
                </h3>
                <p className="mt-1 text-sm text-[var(--fg-muted)]">
                  {FEATURED_PROJECT.subtitle}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[var(--fg-muted)]">
                  {FEATURED_PROJECT.summary}
                </p>

                {FEATURED_PROJECT.equation && (
                  <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--card-subtle)] px-4 py-3">
                    <p className="font-mono text-base font-medium text-[var(--fg)]">
                      {FEATURED_PROJECT.equation}
                    </p>
                    {FEATURED_PROJECT.equationCaption && (
                      <p className="mt-1 text-xs text-[var(--fg-muted)]">
                        {FEATURED_PROJECT.equationCaption}
                      </p>
                    )}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-1.5 font-mono text-xs text-[var(--fg)]">
                  {FEATURED_PROJECT.pipeline.map((step, i) => (
                    <span key={step} className="inline-flex items-center gap-1.5">
                      <span className="rounded-md border border-[var(--border)] bg-[var(--card)] px-2.5 py-1">
                        {step}
                      </span>
                      {i < FEATURED_PROJECT.pipeline.length - 1 && (
                        <ArrowRight className="h-3.5 w-3.5 text-[var(--fg-muted)]" aria-hidden="true" />
                      )}
                    </span>
                  ))}
                </div>

                <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[var(--fg-muted)]">
                  {FEATURED_PROJECT.highlights.map((h) => (
                    <li key={h} className="flex gap-2.5">
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                        aria-hidden="true"
                      />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--accent-soft)] px-4 py-2.5 text-sm font-medium text-[var(--accent)]">
                {FEATURED_PROJECT.highlight}
              </div>
            </BentoCard>

            <BentoCard delay={0.06} className="flex flex-col justify-between lg:col-span-5">
              <div>
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  <span className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--fg-muted)]">
                    Education
                  </span>
                </div>
                <h3 className="mt-3 text-xl font-semibold tracking-tight text-[var(--fg)]">
                  {EDUCATION.school}
                </h3>
                <p className="mt-1 text-sm text-[var(--fg-muted)]">{EDUCATION.degree}</p>
                <div className="mt-3 flex flex-wrap gap-2 font-mono text-xs">
                  <span className="rounded-full border border-[var(--border)] bg-[var(--card-subtle)] px-3 py-1 text-[var(--fg)]">
                    {EDUCATION.rank}
                  </span>
                  <span className="rounded-full border border-[var(--border)] bg-[var(--card-subtle)] px-3 py-1 text-[var(--fg)]">
                    {EDUCATION.gpa}
                  </span>
                  <span className="rounded-full border border-[var(--border)] bg-[var(--card-subtle)] px-3 py-1 text-[var(--fg-muted)]">
                    {EDUCATION.period}
                  </span>
                </div>

                <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--card-subtle)] p-3.5 text-sm text-[var(--fg)]">
                  <Award className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                  <span>{EDUCATION.award}</span>
                </div>
              </div>

              <div className="mt-5">
                <p className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                  Core coursework
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {EDUCATION.coursework.map((course) => (
                    <span
                      key={course}
                      className="rounded-md border border-[var(--border)] bg-[var(--card-subtle)] px-2.5 py-1 text-xs text-[var(--fg-muted)]"
                    >
                      {course}
                    </span>
                  ))}
                </div>
              </div>
            </BentoCard>
          </section>

          {/* Skills */}
          <section id="skills" className="scroll-mt-20 space-y-4 pt-4">
            <h2 className="px-1 font-mono text-xs font-medium uppercase tracking-wider text-[var(--fg-muted)]">
              Technical Skills
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {SKILLS.map((group, idx) => (
                <BentoCard key={group.category} delay={0.04 * idx}>
                  <h3 className="text-sm font-semibold text-[var(--fg)]">{group.category}</h3>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {group.items.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md border border-[var(--border)] bg-[var(--card-subtle)] px-2.5 py-1 font-mono text-xs text-[var(--fg-muted)]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </BentoCard>
              ))}
            </div>
          </section>
        </main>

        <footer className="mt-8 border-t border-[var(--border)]">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-xs text-[var(--fg-muted)] sm:flex-row sm:px-6">
            <p>
              &copy; {new Date().getFullYear()} {SITE.name}
            </p>
            <div className="flex items-center gap-4 font-mono">
              <a
                href={`mailto:${SITE.email}`}
                className="transition-colors hover:text-[var(--fg)]"
              >
                Email
              </a>
              <a
                href={SITE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[var(--fg)]"
              >
                GitHub
              </a>
              <a
                href={SITE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[var(--fg)]"
              >
                LinkedIn
              </a>
              <a
                href={SITE.cvPath}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[var(--fg)]"
              >
                CV
              </a>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
