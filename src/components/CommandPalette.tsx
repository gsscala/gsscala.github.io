"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Command, X } from "lucide-react";
import { REPOSITORIES, SITE } from "@/data/profile";

interface ActionItem {
  id: string;
  label: string;
  group: string;
  hint?: string;
  run: () => void;
}

const JUMP_TARGETS = [
  { id: "overview", label: "Overview", hint: "00" },
  { id: "labs", label: "Research Labs", hint: "01" },
  { id: "lab-null-model", label: "Lab 01: Null-Model Sign Reversal", hint: "SVG" },
  { id: "lab-llm", label: "Lab 02: 36-Model LLM Pareto Frontier", hint: "DATA" },
  { id: "lab-pinn", label: "Lab 03: Battery PINN ODE Simulator", hint: "ODE" },
  { id: "experience", label: "Experience (Amazon, Nubank, TotalEnergies)", hint: "02" },
  { id: "engineering", label: "Open-Source Repositories", hint: "03" },
  { id: "education", label: "Education, Honors & Stack", hint: "04" },
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
        setQuery("");
        setActiveIndex(0);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const actions = useMemo<ActionItem[]>(() => {
    const closeAndRun = (fn: () => void) => () => {
      setOpen(false);
      fn();
    };

    return [
      ...JUMP_TARGETS.map((t) => ({
        id: `jump-${t.id}`,
        label: t.label,
        group: "Sections",
        hint: t.hint,
        run: closeAndRun(() => {
          document.getElementById(t.id)?.scrollIntoView({ behavior: "smooth" });
        }),
      })),
      {
        id: "cv",
        label: "Open Curriculum Vitae (PDF)",
        group: "Links",
        hint: "/cv.pdf",
        run: closeAndRun(() => window.open(SITE.cvPath, "_blank", "noopener")),
      },
      {
        id: "github",
        label: "GitHub profile",
        group: "Links",
        hint: "gsscala",
        run: closeAndRun(() => window.open(SITE.github, "_blank", "noopener")),
      },
      {
        id: "linkedin",
        label: "LinkedIn profile",
        group: "Links",
        run: closeAndRun(() => window.open(SITE.linkedin, "_blank", "noopener")),
      },
      {
        id: "copy-email",
        label: `Copy email (${SITE.email})`,
        group: "Actions",
        run: closeAndRun(() => {
          navigator.clipboard?.writeText(SITE.email).catch(() => {});
        }),
      },
      {
        id: "toggle-theme",
        label: "Toggle obsidian / archival paper theme",
        group: "Actions",
        run: closeAndRun(() => {
          const isDark = document.documentElement.classList.contains("dark");
          const next = isDark ? "light" : "dark";
          document.documentElement.classList.toggle("dark", next === "dark");
          try {
            localStorage.setItem("theme", next);
          } catch {
            // ignore
          }
        }),
      },
      ...REPOSITORIES.map((repo) => ({
        id: `repo-${repo.name}`,
        label: repo.name,
        group: "Repositories",
        hint: repo.language,
        run: closeAndRun(() => window.open(repo.url, "_blank", "noopener")),
      })),
    ];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) || a.group.toLowerCase().includes(q)
    );
  }, [actions, query]);

  const clampedIndex = filtered.length
    ? Math.min(activeIndex, filtered.length - 1)
    : 0;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setQuery("");
          setActiveIndex(0);
          setOpen(true);
        }}
        aria-label="Open command menu"
        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded border border-[var(--border)] px-2 font-mono text-[11px] text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
      >
        <Command className="h-3 w-3" aria-hidden="true" />
        <span>K</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-24 backdrop-blur-[3px]"
          role="dialog"
          aria-modal="true"
          aria-label="Command menu"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-md border border-[var(--border-strong)] bg-[var(--panel)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center border-b border-[var(--border)] px-3.5">
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setActiveIndex((i) => Math.min(filtered.length - 1, i + 1));
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setActiveIndex((i) => Math.max(0, i - 1));
                  } else if (e.key === "Enter" && filtered[clampedIndex]) {
                    e.preventDefault();
                    filtered[clampedIndex].run();
                  }
                }}
                placeholder="Jump to lab, section, repo, or action..."
                className="h-12 w-full bg-transparent text-sm text-[var(--fg)] placeholder:text-[var(--fg-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close command menu"
                className="cursor-pointer p-1 text-[var(--fg-muted)] hover:text-[var(--fg)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto py-1.5">
              {filtered.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-[var(--fg-muted)]">
                  No matches found.
                </p>
              ) : (
                filtered.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={item.run}
                    className={`flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-left text-sm transition-colors ${
                      idx === clampedIndex
                        ? "bg-[var(--surface)] text-[var(--fg)]"
                        : "text-[var(--fg-secondary)] hover:bg-[var(--surface)]/60"
                    }`}
                  >
                    <span className="truncate">{item.label}</span>
                    <span className="ml-3 shrink-0 font-mono text-[10.5px] text-[var(--fg-muted)]">
                      {item.hint ?? item.group}
                    </span>
                  </button>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--surface)]/40 px-4 py-2 font-mono text-[10px] text-[var(--fg-muted)]">
              <span>↑↓ navigate &middot; ↵ select</span>
              <span>esc close</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
