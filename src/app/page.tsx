import fs from "node:fs";
import path from "node:path";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { CopyEmailButton } from "@/components/CopyEmailButton";
import { HeroNetworkCanvas } from "@/components/HeroNetworkCanvas";
import { HumanInputLab } from "@/components/HumanInputLab";
import { LlmBenchmarkLab } from "@/components/LlmBenchmarkLab";
import { NullModelLab } from "@/components/NullModelLab";
import { PinnSimulatorLab } from "@/components/PinnSimulatorLab";
import { TopBar } from "@/components/TopBar";
import {
  EDUCATION,
  EXPERIENCE,
  HONORS,
  LANGUAGES_NOTE,
  REPOSITORIES,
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
    <div className="relative min-h-screen">
      <HeroNetworkCanvas />
      <div className="relative z-10 md:pt-14">
      <TopBar />

      {/* Hero Stage: Live Signed-Network Physics Simulation */}
      <section
        id="overview"
        className="relative flex flex-col justify-center sm:min-h-[76vh]"
      >
        <div className="relative mx-auto w-full max-w-[1200px] px-4 pt-10 pb-10 sm:px-8 sm:pt-14 sm:pb-12">
          <div className="card mx-auto max-w-4xl px-5 py-10 text-center sm:px-12 sm:py-14">
            <div className="mx-auto mb-6 w-fit">
              {portraitSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={portraitSrc}
                  alt={SITE.name}
                  width={96}
                  height={96}
                  className="h-24 w-24 rounded-full border border-[var(--border-strong)] object-cover object-center shadow-lg"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--panel)] font-serif text-3xl italic text-[var(--fg)]">
                  {SITE.monogram}
                </div>
              )}
            </div>

            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--fg-muted)]">
              {SITE.location} &middot; {SITE.role}
            </p>

            <h1 className="mt-4 font-serif text-[3.1rem] leading-[0.98] font-normal tracking-[-0.025em] text-[var(--fg)] sm:text-[4.6rem] md:text-[5.25rem]">
              {SITE.name}
            </h1>

            <p className="mx-auto mt-6 max-w-[58ch] text-base leading-[1.7] text-[var(--fg-secondary)] sm:text-[1.08rem]">
              {SITE.intro}
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-2.5">
              <a
                href="#experience"
                className="inline-flex items-center gap-2 rounded bg-[var(--fg)] px-4 py-2 font-mono text-xs font-medium text-[var(--bg)] transition-opacity hover:opacity-85"
              >
                View Experience
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href="#project-humanhands"
                className="inline-flex items-center gap-1.5 rounded border border-[var(--border-strong)] bg-[var(--bg)]/94 px-4 py-2 font-mono text-xs text-[var(--fg)] transition-colors hover:bg-[var(--surface)]"
              >
                humanhands
                <ArrowDown className="h-3.5 w-3.5 text-[var(--fg-muted)]" aria-hidden="true" />
              </a>
              <a
                href={SITE.cvPath}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded border border-[var(--border-strong)] bg-[var(--bg)]/94 px-4 py-2 font-mono text-xs text-[var(--fg)] transition-colors hover:bg-[var(--surface)]"
              >
                CV (PDF)
                <ArrowUpRight className="h-3.5 w-3.5 text-[var(--fg-muted)]" aria-hidden="true" />
              </a>
              <a
                href={SITE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded border border-[var(--border)] bg-[var(--bg)]/94 px-3.5 py-2 font-mono text-xs text-[var(--fg-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
              >
                GitHub
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
              <a
                href={SITE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded border border-[var(--border)] bg-[var(--bg)]/94 px-3.5 py-2 font-mono text-xs text-[var(--fg-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
              >
                LinkedIn
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
              <CopyEmailButton email={SITE.email} />
            </div>
          </div>

          <dl className="card mx-auto mt-6 grid max-w-4xl grid-cols-2 divide-y divide-[var(--border)] sm:grid-cols-[1fr_1fr_1.65fr_1fr] sm:divide-x sm:divide-y-0">
            {[
              { k: "Class Rank", v: "#1 / 97" },
              { k: "GPA", v: "3.8 / 4.0" },
              { k: "2025 Gold Medal", v: "Maratona Paulista de Programação" },
              { k: "Citizenship", v: "US & Brazil" },
            ].map((item) => (
              <div key={item.k} className="flex flex-col justify-center px-4 py-3.5 text-center">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--fg-muted)]">
                  {item.k}
                </dt>
                <dd className="mt-1 font-mono text-xs font-medium leading-snug tabular-nums text-[var(--fg)] sm:text-[13px]">
                  {item.v}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <main className="mx-auto max-w-[1200px] px-4 sm:px-8">
        {/* 01 Experience */}
        <section
          id="experience"
          className="scroll-mt-20 py-10 sm:py-14"
        >
          <div className="card mb-6 flex flex-col justify-between gap-4 px-5 py-5 sm:flex-row sm:items-end sm:px-7">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
                01 / Experience
              </p>
              <h2 className="mt-2 font-serif text-4xl font-normal tracking-tight text-[var(--fg)] sm:text-5xl">
                Industry &amp; Applied Research
              </h2>
            </div>
            <p className="max-w-[40ch] text-sm leading-relaxed text-[var(--fg-muted)]">
              Production backend automation, graph fraud analysis, open-weight
              LLM deployment, and battery telemetry modeling.
            </p>
          </div>

          <div className="space-y-6">
            {EXPERIENCE.map((item) => (
              <article
                key={item.company}
                className="card grid grid-cols-1 gap-4 px-5 py-7 sm:px-7 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-12"
              >
                <div className="space-y-1.5 lg:sticky lg:top-20 lg:self-start">
                  <h3 className="font-serif text-3xl font-normal tracking-tight text-[var(--fg)]">
                    {item.company}
                  </h3>
                  <p className="text-sm text-[var(--fg-secondary)]">{item.role}</p>
                  <p className="font-mono text-[11px] tabular-nums text-[var(--fg-muted)]">
                    {item.period}
                  </p>
                  <p className="font-mono text-[11px] text-[var(--fg-muted)]/80">
                    {item.location}
                  </p>
                </div>

                <div>
                  <p className="text-base leading-relaxed text-[var(--fg-secondary)]">
                    {item.summary}
                  </p>
                  <ul className="mt-5 space-y-3 text-[0.95rem] leading-[1.65] text-[var(--fg-secondary)]">
                    {item.highlights.map((bullet) => (
                      <li key={bullet} className="relative pl-5">
                        <span
                          className="absolute left-0 top-[0.68em] h-px w-2.5 bg-[var(--accent)]"
                          aria-hidden="true"
                        />
                        {bullet}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-5 font-mono text-[11px] text-[var(--fg-muted)]">
                    {item.stack}
                  </p>
                  {item.relatedProjects && item.relatedProjects.length > 0 && (
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      {item.relatedProjects.map((link) => (
                        <a
                          key={link.href}
                          href={link.href}
                          className="inline-flex items-center gap-1 rounded border border-[var(--border-strong)] bg-[var(--surface)]/55 px-2.5 py-1 font-mono text-[11px] text-[var(--accent)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)]/10"
                        >
                          {link.label}
                          <ArrowDown className="h-3 w-3" aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 02 Projects & Research */}
        <section id="projects" className="scroll-mt-20 pt-4 pb-10 sm:pt-6 sm:pb-14">
          <div className="card mb-6 flex flex-col justify-between gap-4 px-5 py-5 sm:flex-row sm:items-end sm:px-7">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
                02 / Projects &amp; Research
              </p>
              <h2 className="mt-2 font-serif text-4xl font-normal tracking-tight text-[var(--fg)] sm:text-5xl">
                Problems, systems, and live results.
              </h2>
            </div>
            <p className="max-w-[42ch] text-sm leading-relaxed text-[var(--fg-muted)]">
              Open-source tools and research, with recorded demos, benchmark data, and interactive simulations.
            </p>
          </div>

          <div className="space-y-8">
            <HumanInputLab />
            <div id="project-signed-networks" className="scroll-mt-20">
              <NullModelLab />
            </div>
            <div id="project-llm" className="scroll-mt-20">
              <LlmBenchmarkLab />
            </div>
            <div id="project-pinn" className="scroll-mt-20">
              <PinnSimulatorLab />
            </div>
          </div>
        </section>

        {/* 03 Engineering / Open Source */}
        <section
          id="engineering"
          className="scroll-mt-20 py-10 sm:py-14"
        >
          <div className="card mb-6 flex flex-col justify-between gap-4 px-5 py-5 sm:flex-row sm:items-end sm:px-7">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
                03 / Open Source
              </p>
              <h2 className="mt-2 font-serif text-4xl font-normal tracking-tight text-[var(--fg)] sm:text-5xl">
                Selected Repositories
              </h2>
            </div>
            <a
              href={SITE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-fit items-center gap-1 font-mono text-xs text-[var(--fg-secondary)] underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--fg)]"
            >
              github.com/{SITE.handle}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="card divide-y divide-[var(--border)]">
            {REPOSITORIES.map((repo) => (
              <a
                key={repo.name}
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group grid grid-cols-1 gap-2 py-6 transition-colors hover:bg-[var(--surface)]/50 sm:grid-cols-[220px_minmax(0,1fr)_auto] sm:items-baseline sm:gap-8 px-5 sm:px-7"
              >
                <span className="font-mono text-sm font-medium text-[var(--fg)] group-hover:text-[var(--accent)]">
                  {repo.name}
                </span>
                <span className="text-sm leading-relaxed text-[var(--fg-secondary)]">
                  {repo.summary}
                </span>
                <span className="inline-flex items-center gap-2 font-mono text-[11px] tabular-nums text-[var(--fg-muted)]">
                  <span>{repo.language}</span>
                  {repo.stars !== undefined && <span>{repo.stars}★</span>}
                  <ArrowUpRight
                    className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </span>
              </a>
            ))}
          </div>
        </section>

        {/* 04 Education, Honors & Stack */}
        <section
          id="education"
          className="scroll-mt-20 py-10 sm:py-14"
        >
          <div className="card mb-6 px-5 py-5 sm:px-7">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
              04 / Foundation
            </p>
            <h2 className="mt-2 font-serif text-4xl font-normal tracking-tight text-[var(--fg)] sm:text-5xl">
              Education, Honors &amp; Stack
            </h2>
          </div>

          <div className="card mb-6 grid grid-cols-1 gap-10 px-5 py-7 sm:px-7 lg:grid-cols-2">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--fg-muted)]">
                {EDUCATION.period}
              </p>
              <h3 className="mt-2 font-serif text-2xl font-normal tracking-tight text-[var(--fg)]">
                {EDUCATION.school}
              </h3>
              <p className="mt-1 text-sm text-[var(--fg-secondary)]">
                {EDUCATION.degree} &middot; {EDUCATION.rank} &middot; {EDUCATION.gpa}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[var(--fg-muted)]">
                Coursework: {EDUCATION.coursework}.
              </p>
            </div>

            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--fg-muted)]">
                Olympiads &amp; Honors
              </p>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--fg-secondary)]">
                {HONORS.map((honor) => (
                  <li key={honor} className="relative pl-4">
                    <span
                      className="absolute left-0 top-[0.68em] h-px w-2 bg-[var(--accent)]"
                      aria-hidden="true"
                    />
                    {honor}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <dl className="card divide-y divide-[var(--border)] px-5 sm:px-7">
            <div className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-8">
              <dt className="font-mono text-xs text-[var(--fg-muted)]">Languages spoken</dt>
              <dd className="text-sm text-[var(--fg-secondary)]">{LANGUAGES_NOTE}</dd>
            </div>
            {SKILLS.map((row) => (
              <div
                key={row.category}
                className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-8"
              >
                <dt className="font-mono text-xs text-[var(--fg-muted)]">{row.category}</dt>
                <dd className="text-sm text-[var(--fg-secondary)]">{row.items}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <footer className="pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-8">
        <div className="card flex flex-col items-start justify-between gap-4 px-5 py-6 text-xs text-[var(--fg-muted)] sm:flex-row sm:items-center sm:px-7">
          <p className="font-mono">{SITE.name}</p>
          <div className="flex flex-wrap items-center gap-5 font-mono">
            <a href={`mailto:${SITE.email}`} className="hover:text-[var(--fg)]">
              Email
            </a>
            <a
              href={SITE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--fg)]"
            >
              GitHub
            </a>
            <a
              href={SITE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--fg)]"
            >
              LinkedIn
            </a>
            <a
              href={SITE.cvPath}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--fg)]"
            >
              CV
            </a>
          </div>
        </div>
        </div>
      </footer>
      </div>
    </div>
  );
}
