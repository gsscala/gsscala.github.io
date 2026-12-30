import { ArrowUpRight } from "lucide-react";
import type { ProjectBriefData } from "@/data/profile";

interface ProjectBriefProps {
  brief: ProjectBriefData;
}

export function ProjectBrief({ brief }: ProjectBriefProps) {
  return (
    <div>
      {/* Plain-English header and repo links */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] px-5 py-5 sm:flex-row sm:items-start sm:px-7">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
            {brief.index} &middot; {brief.context}
          </p>
          <h3 className="mt-1.5 font-serif text-2xl font-normal tracking-tight text-[var(--fg)] sm:text-3xl">
            {brief.title}
          </h3>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {brief.repos.map((repo) => (
            <a
              key={repo.name}
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded border border-[var(--border-strong)] bg-[var(--surface)]/60 px-2.5 py-1 font-mono text-[11px] text-[var(--fg-secondary)] transition-colors hover:border-[var(--fg)] hover:text-[var(--fg)]"
            >
              {repo.name}
              <ArrowUpRight className="h-3 w-3 opacity-70" aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>

      {/* 3-part scannable case study */}
      <dl className="grid grid-cols-1 divide-y divide-[var(--border)] border-b border-[var(--border)] lg:grid-cols-3 lg:divide-x lg:divide-y-0">
        <div className="px-5 py-4 sm:px-7">
          <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--fg-muted)]">
            Problem
          </dt>
          <dd className="mt-1.5 text-sm leading-relaxed text-[var(--fg-secondary)]">
            {brief.problem}
          </dd>
        </div>
        <div className="px-5 py-4 sm:px-7">
          <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--fg-muted)]">
            What I built
          </dt>
          <dd className="mt-1.5 text-sm leading-relaxed text-[var(--fg-secondary)]">
            {brief.built}
          </dd>
        </div>
        <div className="px-5 py-4 sm:px-7">
          <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--fg-muted)]">
            Result
          </dt>
          <dd className="mt-1.5 text-sm leading-relaxed text-[var(--fg-secondary)]">
            {brief.result}
          </dd>
        </div>
      </dl>

      {brief.tryThis && (
        <p className="border-b border-[var(--border)] bg-[var(--surface)]/25 px-5 py-2.5 text-xs leading-relaxed text-[var(--fg-secondary)] sm:px-7">
          <span className="mr-1.5 font-mono text-[10.5px] uppercase tracking-wider text-[var(--accent)]">
            Try this:
          </span>
          {brief.tryThis}
        </p>
      )}
    </div>
  );
}
