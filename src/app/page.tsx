import fs from "node:fs";
import path from "node:path";
import { ArrowUpRight } from "lucide-react";
import { CommandPalette } from "@/components/CommandPalette";
import { CopyEmailButton } from "@/components/CopyEmailButton";
import { PinnDemo } from "@/components/PinnDemo";
import { SidebarNav } from "@/components/SidebarNav";
import { SignedTriadDemo } from "@/components/SignedTriadDemo";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  EDUCATION,
  EXPERIENCE,
  FEATURED_PROJECT,
  HONORS,
  LANGUAGES_NOTE,
  REPOSITORIES,
  RESEARCH,
  SITE,
  SKILLS,
} from "@/data/profile";

function findPortraitPath(): string | null {
  const publicDir = path.join(process.cwd(), "public");
  for (const filename of ["photo.jpg", "photo.jpeg", "photo.png", "photo.webp"]) {
    if (fs.existsSync(path.join(publicDir, filename))) {
      return `/${filename}`;
    }
  }
  return null;
}

export default function Home() {
  const portraitSrc = findPortraitPath();

  return (
    <div className="mx-auto max-w-[1060px] px-5 sm:px-8">
      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 -mx-5 flex h-14 items-center justify-between border-b border-[var(--border)] bg-[var(--bg)]/90 px-5 backdrop-blur-sm lg:hidden">
        <a href="#overview" className="font-mono text-xs font-medium text-[var(--fg)]">
          {SITE.handle}.com
        </a>
        <div className="flex items-center gap-2">
          <a
            href={SITE.cvPath}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-xs text-[var(--fg-secondary)] underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--fg)]"
          >
            CV
          </a>
          <CommandPalette />
          <ThemeToggle />
        </div>
      </header>

      <div className="lg:grid lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-16">
        {/* Left sticky rail */}
        <aside className="hidden lg:block">
          <div className="sticky top-0 flex h-screen flex-col justify-between py-14">
            <div className="space-y-8">
              <div className="space-y-4">
                {portraitSrc ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={portraitSrc}
                    alt={SITE.name}
                    width={96}
                    height={96}
                    className="h-24 w-24 rounded-full border border-[var(--border)] object-cover object-center"
                  />
                ) : (
                  <div
                    aria-label={SITE.name}
                    className="flex h-[76px] w-[76px] items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] font-serif text-2xl italic tracking-tight text-[var(--fg)]"
                  >
                    {SITE.monogram}
                  </div>
                )}

                <div>
                  <p className="font-serif text-xl font-medium tracking-tight text-[var(--fg)]">
                    {SITE.shortName}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--fg-muted)]">
                    {SITE.role}
                    <br />
                    {SITE.location}
                  </p>
                </div>
              </div>

              <SidebarNav />
            </div>

            <div className="space-y-5 border-t border-[var(--border)] pt-5">
              <div className="flex flex-col gap-2 text-xs">
                <a
                  href={SITE.cvPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-fit items-center gap-1 font-medium text-[var(--fg)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:decoration-[var(--fg)]"
                >
                  Curriculum Vitae (PDF)
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
                <a
                  href={SITE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-fit items-center gap-1 text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
                >
                  GitHub
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
                <a
                  href={SITE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-fit items-center gap-1 text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
                >
                  LinkedIn
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
                <CopyEmailButton email={SITE.email} />
              </div>

              <div className="flex items-center gap-2">
                <CommandPalette />
                <ThemeToggle />
              </div>
            </div>
          </div>
        </aside>

        {/* Right editorial column */}
        <main className="py-10 lg:py-14">
          {/* 01 Overview */}
          <section id="overview" className="scroll-mt-20 pb-14">
            <div className="mb-6 flex items-center gap-4 lg:hidden">
              {portraitSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={portraitSrc}
                  alt={SITE.name}
                  width={56}
                  height={56}
                  className="h-14 w-14 rounded-full border border-[var(--border)] object-cover object-center"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] font-serif text-xl italic text-[var(--fg)]">
                  {SITE.monogram}
                </div>
              )}
              <div className="text-xs text-[var(--fg-muted)]">
                <p className="font-medium text-[var(--fg)]">{SITE.role}</p>
                <p>{SITE.location}</p>
              </div>
            </div>

            <h1 className="font-serif text-[2.35rem] leading-[1.08] font-normal tracking-[-0.02em] text-[var(--fg)] sm:text-[3.1rem]">
              {SITE.name}
            </h1>

            <p className="mt-6 max-w-[62ch] text-[1.05rem] leading-[1.7] text-[var(--fg-secondary)]">
              {SITE.intro}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm lg:hidden">
              <a
                href={SITE.cvPath}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[var(--fg)] underline decoration-[var(--border-strong)] underline-offset-4"
              >
                CV (PDF)
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={SITE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--fg-muted)] hover:text-[var(--fg)]"
              >
                GitHub
              </a>
              <a
                href={SITE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--fg-muted)] hover:text-[var(--fg)]"
              >
                LinkedIn
              </a>
              <CopyEmailButton email={SITE.email} />
            </div>

            <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-5 border-t border-[var(--border)] pt-6 sm:grid-cols-4">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--fg-muted)]">
                  Class rank
                </dt>
                <dd className="mt-1 font-mono text-sm tabular-nums text-[var(--fg)]">
                  #1 / 97
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--fg-muted)]">
                  GPA
                </dt>
                <dd className="mt-1 font-mono text-sm tabular-nums text-[var(--fg)]">
                  3.8 / 4.0
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--fg-muted)]">
                  Contest
                </dt>
                <dd className="mt-1 font-mono text-sm text-[var(--fg)]">
                  MPP 2025 Gold
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--fg-muted)]">
                  Citizenship
                </dt>
                <dd className="mt-1 font-mono text-sm text-[var(--fg)]">
                  {SITE.citizenship}
                </dd>
              </div>
            </dl>
          </section>

          {/* 02 Experience */}
          <section
            id="experience"
            className="scroll-mt-20 border-t border-[var(--border)] py-14"
          >
            <div className="mb-8 flex items-baseline gap-3">
              <span className="font-mono text-xs tabular-nums text-[var(--accent)]">
                02
              </span>
              <h2 className="font-serif text-2xl font-normal tracking-tight text-[var(--fg)]">
                Experience
              </h2>
            </div>

            <div className="divide-y divide-[var(--border)]">
              {EXPERIENCE.map((item) => (
                <article
                  key={item.company}
                  className="py-8 first:pt-0 last:pb-0"
                >
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-[164px_minmax(0,1fr)] sm:gap-8">
                    <div className="space-y-1">
                      <p className="font-mono text-xs tabular-nums text-[var(--fg-muted)]">
                        {item.period}
                      </p>
                      <p className="font-mono text-[11px] text-[var(--fg-muted)]/80">
                        {item.location}
                      </p>
                    </div>

                    <div>
                      <h3 className="text-lg font-medium tracking-tight text-[var(--fg)]">
                        {item.company}
                        <span className="font-normal text-[var(--fg-muted)]">
                          {" "}
                          / {item.role}
                        </span>
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[var(--fg-muted)]">
                        {item.summary}
                      </p>

                      <ul className="mt-4 space-y-2.5 text-[0.9375rem] leading-[1.65] text-[var(--fg-secondary)]">
                        {item.highlights.map((bullet) => (
                          <li key={bullet} className="pl-4 relative">
                            <span
                              className="absolute left-0 top-[0.68em] h-px w-2 bg-[var(--border-strong)]"
                              aria-hidden="true"
                            />
                            {bullet}
                          </li>
                        ))}
                      </ul>

                      <p className="mt-4 font-mono text-[11px] text-[var(--fg-muted)]">
                        {item.stack}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* 03 Research */}
          <section
            id="research"
            className="scroll-mt-20 border-t border-[var(--border)] py-14"
          >
            <div className="mb-8 flex items-baseline gap-3">
              <span className="font-mono text-xs tabular-nums text-[var(--accent)]">
                03
              </span>
              <h2 className="font-serif text-2xl font-normal tracking-tight text-[var(--fg)]">
                Research
              </h2>
            </div>

            <div className="space-y-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--fg-muted)]">
                  {RESEARCH.status} &middot; {RESEARCH.affiliation}
                </p>
                <h3 className="mt-2 font-serif text-[1.45rem] leading-snug font-normal italic tracking-tight text-[var(--fg)]">
                  {RESEARCH.title}
                </h3>
                <p className="mt-1.5 text-sm text-[var(--fg-muted)]">
                  {RESEARCH.authors}
                </p>
                <p className="mt-4 max-w-[66ch] text-[0.9375rem] leading-[1.7] text-[var(--fg-secondary)]">
                  {RESEARCH.abstract}
                </p>
              </div>

              <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
                {RESEARCH.metrics.map((m) => (
                  <div key={m.label}>
                    <dt className="text-[11px] text-[var(--fg-muted)]">
                      {m.label}
                    </dt>
                    <dd className="mt-0.5 font-mono text-sm font-medium tabular-nums text-[var(--fg)]">
                      {m.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <SignedTriadDemo />
            </div>
          </section>

          {/* 04 Engineering */}
          <section
            id="engineering"
            className="scroll-mt-20 border-t border-[var(--border)] py-14"
          >
            <div className="mb-8 flex items-baseline gap-3">
              <span className="font-mono text-xs tabular-nums text-[var(--accent)]">
                04
              </span>
              <h2 className="font-serif text-2xl font-normal tracking-tight text-[var(--fg)]">
                Engineering
              </h2>
            </div>

            <div className="space-y-8">
              <div className="space-y-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-lg font-medium tracking-tight text-[var(--fg)]">
                    {FEATURED_PROJECT.title}
                  </h3>
                  <a
                    href={FEATURED_PROJECT.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-xs text-[var(--accent)] hover:underline underline-offset-4"
                  >
                    battery-pinn
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
                <p className="max-w-[66ch] text-[0.9375rem] leading-[1.68] text-[var(--fg-secondary)]">
                  {FEATURED_PROJECT.summary}{" "}
                  <span className="text-[var(--fg)]">
                    {FEATURED_PROJECT.result}
                  </span>
                </p>

                <PinnDemo />
              </div>

              <div>
                <p className="mb-3 font-mono text-[11px] uppercase tracking-wider text-[var(--fg-muted)]">
                  Selected public repositories
                </p>
                <div className="divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
                  {REPOSITORIES.map((repo) => (
                    <a
                      key={repo.name}
                      href={repo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group grid grid-cols-1 gap-1.5 py-4 transition-colors hover:bg-[var(--surface)]/60 sm:grid-cols-[176px_minmax(0,1fr)_auto] sm:items-baseline sm:gap-6 sm:px-2"
                    >
                      <span className="font-mono text-sm font-medium text-[var(--fg)] group-hover:text-[var(--accent)]">
                        {repo.name}
                      </span>
                      <span className="text-sm leading-relaxed text-[var(--fg-muted)]">
                        {repo.summary}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tabular-nums text-[var(--fg-muted)]">
                        {repo.stars ? `${repo.stars}★` : repo.language}
                        <ArrowUpRight
                          className="h-3 w-3 opacity-60 transition-opacity group-hover:opacity-100"
                          aria-hidden="true"
                        />
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 05 Education & Technical Stack */}
          <section
            id="education"
            className="scroll-mt-20 border-t border-[var(--border)] py-14"
          >
            <div className="mb-8 flex items-baseline gap-3">
              <span className="font-mono text-xs tabular-nums text-[var(--accent)]">
                05
              </span>
              <h2 className="font-serif text-2xl font-normal tracking-tight text-[var(--fg)]">
                Education &amp; Stack
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-2 border-b border-[var(--border)] pb-8 sm:grid-cols-[164px_minmax(0,1fr)] sm:gap-8">
              <p className="font-mono text-xs tabular-nums text-[var(--fg-muted)]">
                {EDUCATION.period}
              </p>
              <div className="space-y-2.5">
                <h3 className="text-lg font-medium tracking-tight text-[var(--fg)]">
                  {EDUCATION.school}
                </h3>
                <p className="text-sm text-[var(--fg-secondary)]">
                  {EDUCATION.degree} &middot; {EDUCATION.rank} &middot;{" "}
                  {EDUCATION.gpa}
                </p>
                <p className="text-sm leading-relaxed text-[var(--fg-muted)]">
                  Coursework: {EDUCATION.coursework}.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 border-b border-[var(--border)] py-6 sm:grid-cols-[164px_minmax(0,1fr)] sm:gap-8">
              <p className="font-mono text-xs text-[var(--fg-muted)]">Honors</p>
              <ul className="space-y-1.5 text-sm leading-relaxed text-[var(--fg-secondary)]">
                {HONORS.map((honor) => (
                  <li key={honor} className="relative pl-4">
                    <span
                      className="absolute left-0 top-[0.68em] h-px w-2 bg-[var(--border-strong)]"
                      aria-hidden="true"
                    />
                    {honor}
                  </li>
                ))}
              </ul>
            </div>

            <dl className="divide-y divide-[var(--border)]">
              <div className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-[164px_minmax(0,1fr)] sm:gap-8">
                <dt className="font-mono text-xs text-[var(--fg-muted)]">
                  Languages
                </dt>
                <dd className="text-sm leading-relaxed text-[var(--fg-secondary)]">
                  {LANGUAGES_NOTE}
                </dd>
              </div>
              {SKILLS.map((row) => (
                <div
                  key={row.category}
                  className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-[164px_minmax(0,1fr)] sm:gap-8"
                >
                  <dt className="font-mono text-xs text-[var(--fg-muted)]">
                    {row.category}
                  </dt>
                  <dd className="text-sm leading-relaxed text-[var(--fg-secondary)]">
                    {row.items}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <footer className="border-t border-[var(--border)] pt-8 pb-6">
            <div className="flex flex-col justify-between gap-3 text-xs text-[var(--fg-muted)] sm:flex-row sm:items-center">
              <p className="font-mono">
                {SITE.name} &middot; {SITE.domain}
              </p>
              <p className="font-mono">
                Press <kbd className="rounded border border-[var(--border)] px-1 py-0.5 text-[10px]">⌘K</kbd> to navigate
              </p>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
