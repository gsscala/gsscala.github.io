"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Command, X } from "lucide-react";
import { REPOSITORIES, SECTIONS, SITE } from "@/data/profile";

interface ActionItem {
  id: string;
  label: string;
  group: string;
  hint?: string;
  run: () => void;
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
        setQuery("");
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

    const sectionItems: ActionItem[] = SECTIONS.map((s) => ({
      id: `section-${s.id}`,
      label: s.label,
      group: "Sections",
      hint: s.index,
      run: closeAndRun(() => {
        document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth" });
      }),
    }));

    const linkItems: ActionItem[] = [
      {
        id: "cv",
        label: "Open CV (PDF)",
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
        label: "Toggle light / dark theme",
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
    ];

    const repoItems: ActionItem[] = REPOSITORIES.map((repo) => ({
      id: `repo-${repo.name}`,
      label: repo.name,
      group: "Repositories",
      hint: repo.language,
      run: closeAndRun(() => window.open(repo.url, "_blank", "noopener")),
    }));

    return [...sectionItems, ...linkItems, ...repoItems];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) || a.group.toLowerCase().includes(q)
    );
  }, [actions, query]);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setQuery("");
          setOpen(true);
        }}
        aria-label="Open command menu"
        className="inline-flex h-8 items-center gap-1.5 rounded border border-[var(--border)] px-2 font-mono text-[11px] text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg)] cursor-pointer"
      >
        <Command className="h-3 w-3" aria-hidden="true" />
        <span>K</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-24 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Command menu"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center border-b border-[var(--border)] px-3">
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to section, repo, or action..."
                className="h-11 w-full bg-transparent text-sm text-[var(--fg)] placeholder:text-[var(--fg-muted)] focus:outline-none"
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

            <div className="max-h-72 overflow-y-auto py-1.5">
              {filtered.length === 0 ? (
                <p className="px-4 py-6 text-center text-sm text-[var(--fg-muted)]">
                  No matches found.
                </p>
              ) : (
                filtered.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.run}
                    className="flex w-full cursor-pointer items-center justify-between px-4 py-2 text-left text-sm text-[var(--fg)] transition-colors hover:bg-[var(--surface)]"
                  >
                    <span className="truncate">{item.label}</span>
                    <span className="ml-3 shrink-0 font-mono text-[11px] text-[var(--fg-muted)]">
                      {item.hint ?? item.group}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
