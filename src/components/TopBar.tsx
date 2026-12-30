"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { SITE } from "@/data/profile";
import { CommandPalette } from "./CommandPalette";
import { ThemeToggle } from "./ThemeToggle";

const NAV_ITEMS = [
  { href: "#experience", label: "Experience" },
  { href: "#projects", label: "Projects" },
  { href: "#project-humanhands", label: "humanhands" },
  { href: "#engineering", label: "Engineering" },
  { href: "#education", label: "Education" },
];

export function TopBar() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let maxScroll = 0;

    function updateProgress() {
      const bar = barRef.current;
      if (!bar) return;
      const p = maxScroll <= 0 ? 0 : Math.min(1, Math.max(0, window.scrollY / maxScroll));
      bar.style.transform = `scaleX(${p})`;
    }

    function measure() {
      maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      updateProgress();
    }

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", updateProgress, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", updateProgress);
    };
  }, []);

  return (
    <header className="relative z-40 border-b border-[var(--border)]/80 bg-[var(--bg)]/94 md:fixed md:top-0 md:left-0 md:right-0">
      <div
        ref={barRef}
        className="absolute top-0 left-0 h-[1.5px] w-full origin-left bg-[var(--accent)]"
        style={{ transform: "scaleX(0)" }}
        aria-hidden="true"
      />
      <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between px-4 sm:px-8">
        <a
          href="#overview"
          className="font-serif text-lg tracking-tight text-[var(--fg)] transition-opacity hover:opacity-75"
        >
          {SITE.shortName}
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-xs text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={SITE.cvPath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center gap-1 rounded border border-[var(--border)] px-2.5 font-mono text-[11px] text-[var(--fg)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface)]"
          >
            CV
            <ArrowUpRight className="h-3 w-3 text-[var(--fg-muted)]" aria-hidden="true" />
          </a>
          <CommandPalette />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
