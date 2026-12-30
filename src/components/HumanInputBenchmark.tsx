import { ArrowLeft } from "lucide-react";
import { HUMAN_INPUT_BENCHMARK } from "@/data/humanInput";
import { round2 } from "@/lib/math";

const series = [
  { label: "humanpath / humankeys", glyph: "●", color: "var(--accent)" },
  { label: "Best other tool", glyph: "■", color: "var(--amber)" },
  { label: "Another real person", glyph: "◆", color: "var(--fg-muted)" },
];

function scorePosition(score: number) {
  return `${round2(200 * (score - 0.5))}%`;
}

export function HumanInputBenchmark() {
  return (
    <section aria-labelledby="input-benchmark-heading" className="border-t border-[var(--border)] px-5 py-6 sm:px-7 sm:py-8">
      <h4 id="input-benchmark-heading" className="font-serif text-3xl text-[var(--fg)] sm:text-4xl">Can a classifier tell?</h4>
      <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-[var(--fg-secondary)]">
        The classifier tries to tell generated input from real recordings. Scores closer to 0.50 mean the input was harder to tell apart.
      </p>

      <div className="mt-5 border border-[var(--border-strong)] bg-[var(--panel)]">
        <ul aria-label="Chart legend" className="flex flex-wrap gap-x-5 gap-y-1.5 border-b border-[var(--border)] px-4 py-3 font-mono text-[11px] text-[var(--fg-secondary)] sm:px-5 sm:text-xs">
          {series.map(({ label, glyph, color }) => (
            <li key={label} className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" style={{ color }}>{glyph}</span>
              {label}
            </li>
          ))}
        </ul>
        <div className="px-4 sm:px-5">
          {HUMAN_INPUT_BENCHMARK.map(({ label, task, scores, tools }) => (
            <figure key={label} className="grid border-b border-[var(--border)] py-3 sm:grid-cols-[minmax(11.75rem,1fr)_3fr] sm:items-center sm:gap-4">
              <figcaption>
                <div className="font-medium text-[var(--fg)]">{label}</div>
                <div className="mt-0.5 text-xs text-[var(--fg-muted)]">{task} · {tools} tools beaten</div>
              </figcaption>
              <ul className="sr-only">
                {scores.map((score, i) => (
                  <li key={series[i].label}>{series[i].label} {score.toFixed(2)}</li>
                ))}
              </ul>

              <div aria-hidden="true" className="relative mx-4 mt-2 h-[64px] font-mono tabular-nums sm:mt-0">
                <div className="absolute inset-x-0 top-1/2 h-px bg-[var(--border-strong)]" />
                <div className="absolute inset-y-2 left-0 w-px bg-[var(--border-strong)]" />
                <div className="absolute inset-y-2 left-1/2 border-l border-dashed border-[var(--border)]" />
                <div className="absolute inset-y-2 right-0 w-px bg-[var(--border-strong)]" />
                <div
                  className="absolute top-1/2 h-[3px] -translate-y-1/2 bg-[var(--accent)]/40"
                  style={{ left: scorePosition(scores[0]), width: `${round2(200 * (scores[1] - scores[0]))}%` }}
                />
                {scores.map((score, i) => (
                  <div
                    key={series[i].label}
                    className="absolute top-1/2 size-4 -translate-1/2 text-center leading-4"
                    style={{ left: scorePosition(score), color: series[i].color }}
                  >
                    <span className="relative z-10 text-[15px]">{series[i].glyph}</span>
                    <span className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] ${i === 0 ? "-top-5" : "top-6"} ${i === 0 ? "font-semibold" : ""}`}>
                      {score.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </figure>
          ))}
          <div className="grid pb-3 pt-2 sm:grid-cols-[minmax(11.75rem,1fr)_3fr] sm:gap-4">
            <p className="hidden items-center gap-1.5 font-mono text-[11px] text-[var(--accent)] sm:flex"><ArrowLeft size={13} aria-hidden="true" /> Lower is better</p>
            <div className="mx-4 flex justify-between gap-2 font-mono text-[10px] text-[var(--fg-muted)] sm:text-[11px]">
              <span>0.50 · Guessing</span>
              <span>1.00 · Always right</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
