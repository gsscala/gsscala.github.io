"use client";

import { useState } from "react";
import Image from "next/image";
import { KeyTimingLab } from "@/components/KeyTimingLab";
import { ArrowUpRight } from "lucide-react";
import { HUMAN_INPUT_BENCHMARK, HUMAN_INPUT_SERIES } from "@/data/humanInput";

const seriesColors = ["var(--accent)", "var(--amber)", "var(--fg-muted)"];

export function HumanInputBenchmark() {
  const [selected, setSelected] = useState(0);
  const example = HUMAN_INPUT_BENCHMARK[selected];

  return (
    <section aria-labelledby="input-benchmark-heading" className="border-t border-[var(--border)] px-5 py-6 sm:px-7 sm:py-8">
      <h4 id="input-benchmark-heading" className="font-serif text-3xl text-[var(--fg)]">How close is it to real input?</h4>
      <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-[var(--fg-secondary)]">
        A classifier tries to separate generated input from recordings. At 0.50 it is guessing. At 1.00 it is always right. Lower is better.
      </p>
      <div className="mt-5 grid gap-3 md:grid-cols-3">
        {HUMAN_INPUT_BENCHMARK.map((row, index) => (
          <div key={row.label} className="min-w-0 border border-[var(--border)] bg-[var(--panel)] p-3.5 sm:p-4">
            <button
              type="button"
              aria-pressed={selected === index}
              aria-controls="input-benchmark-figure"
              onClick={() => setSelected(index)}
              className="flex w-full cursor-pointer items-center justify-between gap-2 rounded border border-[var(--border-strong)] px-2.5 py-2 text-left font-mono text-xs text-[var(--fg)] hover:border-[var(--accent)] aria-pressed:border-[var(--accent)] aria-pressed:bg-[var(--accent)]/10"
            >
              {row.label}
              <span aria-hidden="true" className="text-[var(--accent)]">{selected === index ? "●" : "○"}</span>
            </button>
            <p className="mt-2 text-xs text-[var(--fg-muted)]">{row.task} · {row.tools} tools beaten</p>
            <dl className="mt-4 space-y-2.5">
              {row.scores.map((score, i) => (
                <div key={HUMAN_INPUT_SERIES[i]} className="grid grid-cols-[1fr_auto] gap-x-2 gap-y-1 font-mono text-[11px]">
                  <dt className="text-[var(--fg-secondary)]">{HUMAN_INPUT_SERIES[i]}</dt>
                  <dd className="tabular-nums text-[var(--fg)]">{score.toFixed(2)}</dd>
                  <div aria-hidden="true" className="relative col-span-2 h-1.5 bg-[var(--surface)]">
                    <span className="absolute inset-y-0 left-0" style={{ width: `${score * 100}%`, background: seriesColors[i] }} />
                    <span className="absolute inset-y-0 left-1/2 w-px bg-[var(--fg)] opacity-65" />
                  </div>
                </div>
              ))}
            </dl>
            <div aria-hidden="true" className="mt-1 flex justify-between font-mono text-[10px] text-[var(--fg-muted)]">
              <span>0</span><span>0.50</span><span>1.00</span>
            </div>
          </div>
        ))}
      </div>
      <figure id="input-benchmark-figure" className="mt-4 border border-[var(--border)] bg-[var(--panel)]">
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={`${example.label} figure, scroll horizontally on small screens`}>
          <div className="min-w-[660px]">
            {["light", "dark"].map((theme) => (
              <Image
                key={theme}
                src={`/human-input/${example.figure}-${theme}.svg`}
                alt={example.description}
                width={864}
                height={example.figureHeight}
                className={`h-auto w-full ${theme === "light" ? "block dark:hidden" : "hidden dark:block"}`}
              />
            ))}
          </div>
        </div>
        <figcaption aria-live="polite" className="flex flex-wrap items-baseline justify-between gap-2 border-t border-[var(--border)] px-3.5 py-2.5 text-xs text-[var(--fg-muted)]">
          <span>{example.description} <span className="md:hidden">Scroll the figure to see the full comparison.</span></span>
          <a href={example.source} className="inline-flex items-center gap-1 text-[var(--accent)] underline underline-offset-4">
            {example.label} benchmark <ArrowUpRight size={12} aria-hidden="true" />
          </a>
        </figcaption>
      </figure>
      {example.figure === "typing" && <KeyTimingLab />}
    </section>
  );
}
