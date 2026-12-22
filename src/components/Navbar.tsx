import { FileText } from "lucide-react";
import { SITE } from "@/data/profile";
import { ThemeToggle } from "./ThemeToggle";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)]/80 bg-[var(--bg)]/80 backdrop-blur-md">
      <nav
        aria-label="Primary"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6"
      >
        <a
          href="#"
          className="font-mono text-sm font-semibold tracking-tight text-[var(--fg)] transition-colors hover:text-[var(--accent)]"
        >
          {SITE.handle}
          <span className="text-[var(--accent)]">.</span>com
        </a>

        <div className="flex items-center gap-1 sm:gap-2">
          <div className="hidden items-center gap-1 sm:flex">
            <a
              href="#experience"
              className="rounded-full px-3 py-1.5 text-sm text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
            >
              Experience
            </a>
            <a
              href="#projects"
              className="rounded-full px-3 py-1.5 text-sm text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
            >
              Projects
            </a>
            <a
              href="#skills"
              className="rounded-full px-3 py-1.5 text-sm text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
            >
              Skills
            </a>
          </div>

          <a
            href={SITE.cvPath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--card)] px-3.5 py-1.5 text-sm font-medium text-[var(--fg)] transition-colors hover:border-[var(--border-hover)]"
          >
            <FileText className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            CV
          </a>

          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
