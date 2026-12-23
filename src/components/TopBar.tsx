"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { SITE } from "@/data/profile";
import { CommandPalette } from "./CommandPalette";
import { ThemeToggle } from "./ThemeToggle";

const NAV_ITEMS = [
  { href: "#labs", label: "Research Labs" },
  { href: "#experience", label: "Experience" },
  { href: "#engineering", label: "Engineering" },
  { href: "#education", label: "Education" },
];

export function TopBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    function onScroll() {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      if (total <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(1, Math.max(0, window.scrollY / total)));
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-40 border-b border-[var(--border)]/80 bg-[var(--bg)]/85 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div
        className="absolute top-0 left-0 h-[1.5px] bg-[var(--accent)] transition-[width] duration-75"
        style={{ width: `${(progress * 100).toFixed(2)}%` }}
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
