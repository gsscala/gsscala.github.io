"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { round2 } from "@/lib/math";

interface KeyHold {
  start: number;
  end: number;
}

const sampleLimit = 24;

export function KeyTimingLab() {
  const started = useRef<number | null>(null);
  const active = useRef(new Map<string, number>());
  const [holds, setHolds] = useState<KeyHold[]>([]);

  function press(event: KeyboardEvent<HTMLInputElement>) {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1) return;
    started.current ??= event.timeStamp;
    active.current.set(event.code, event.timeStamp - started.current);
  }

  function release(event: KeyboardEvent<HTMLInputElement>) {
    const start = active.current.get(event.code);
    if (start === undefined || started.current === null) return;
    active.current.delete(event.code);
    const end = event.timeStamp - started.current;
    setHolds((current) => current.length >= sampleLimit ? current : [...current, { start, end }]);
  }

  function reset() {
    started.current = null;
    active.current.clear();
    setHolds([]);
  }

  const end = Math.max(1, ...holds.map((hold) => hold.end));
  const hasOverlap = holds.some((hold, i) =>
    holds.slice(i + 1).some((other) => hold.start < other.end && other.start < hold.end),
  );
  const count = holds.length;

  return (
    <section aria-labelledby="key-timing-heading" className="mt-4 grid gap-4 border border-[var(--border)] bg-[var(--panel)] p-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <form onSubmit={(event) => event.preventDefault()} onReset={reset}>
        <h5 id="key-timing-heading" className="font-serif text-2xl text-[var(--fg)]">See your own keystrokes</h5>
        <label htmlFor="key-timing-input" className="mt-1 block text-xs leading-relaxed text-[var(--fg-secondary)]">
          Type “hello from Chrome” with a physical keyboard. Each bar spans one key press, from down to up.
        </label>
        <div className="mt-3 flex flex-wrap gap-2">
          <input
            id="key-timing-input"
            type="text"
            maxLength={sampleLimit}
            autoComplete="off"
            spellCheck={false}
            onKeyDown={press}
            onKeyUp={release}
            onBlur={() => active.current.clear()}
            className="min-w-0 grow rounded border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-2 font-mono text-sm text-[var(--fg)]"
          />
          <button type="reset" className="cursor-pointer rounded border border-[var(--border-strong)] px-3 py-2 font-mono text-xs text-[var(--fg)] hover:border-[var(--accent)]">Reset</button>
        </div>
      </form>
      <div className="flex min-w-0 flex-col justify-center gap-2">
        <div className="min-h-12 border border-[var(--border)] bg-[var(--bg)] p-2">
          {count > 0 && (
            <svg aria-hidden="true" viewBox={`0 0 400 ${count * 8}`} preserveAspectRatio="none" className="w-full" height={count * 8}>
              {holds.map((hold, i) => (
                <rect key={i} x={round2(400 * hold.start / end)} y={i * 8} width={round2(400 * (hold.end - hold.start) / end)} height={5} fill="var(--accent)" />
              ))}
            </svg>
          )}
        </div>
        <p aria-live="polite" className="font-mono text-[11px] text-[var(--fg-muted)]">
          {count === 0 ? "Key timing appears here." : `${count} ${count === 1 ? "key press" : "key presses"} · ${Math.round(end)} ms${hasOverlap ? " · overlapping keys" : ""}`}
        </p>
      </div>
    </section>
  );
}
