"use client";

import { useEffect, useState } from "react";
import { SECTIONS } from "@/data/profile";

export function SidebarNav() {
  const [activeId, setActiveId] = useState<string>(SECTIONS[0].id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0 && visible[0].target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-18% 0px -65% 0px",
        threshold: 0,
      }
    );

    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <nav aria-label="Sections" className="space-y-1">
      {SECTIONS.map((section) => {
        const isActive = activeId === section.id;
        return (
          <a
            key={section.id}
            href={`#${section.id}`}
            onClick={() => setActiveId(section.id)}
            className={`group flex items-center gap-3 py-1.5 text-sm transition-colors ${
              isActive
                ? "font-medium text-[var(--fg)]"
                : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
            }`}
          >
            <span
              className={`font-mono text-[11px] tabular-nums transition-colors ${
                isActive ? "text-[var(--accent)]" : "text-[var(--fg-muted)]/70"
              }`}
            >
              {section.index}
            </span>
            <span
              className={`h-px transition-all duration-200 ${
                isActive
                  ? "w-5 bg-[var(--accent)]"
                  : "w-2 bg-[var(--border-strong)] group-hover:w-4 group-hover:bg-[var(--fg-muted)]"
              }`}
              aria-hidden="true"
            />
            <span>{section.label}</span>
          </a>
        );
      })}
    </nav>
  );
}
