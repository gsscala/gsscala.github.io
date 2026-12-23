"use client";

import { useState } from "react";

const TIME_POINTS = [
  0, 0.08, 0.16, 0.24, 0.32, 0.4, 0.48, 0.56, 0.64, 0.72, 0.8, 0.88, 1,
];

const TRUE_SOC = [
  0.96, 0.9, 0.84, 0.77, 0.71, 0.64, 0.57, 0.5, 0.43, 0.36, 0.29, 0.22, 0.15,
];

const NN_CLEAN = [
  0.95, 0.89, 0.85, 0.76, 0.72, 0.63, 0.58, 0.49, 0.44, 0.35, 0.3, 0.21, 0.16,
];

const NN_GLITCH = [
  0.95, 0.89, 0.85, 0.76, 0.72, 0.42, 0.33, 0.68, 0.44, 0.35, 0.3, 0.21, 0.16,
];

const PINN_CLEAN = [
  0.96, 0.9, 0.84, 0.77, 0.71, 0.64, 0.57, 0.5, 0.43, 0.36, 0.29, 0.22, 0.15,
];

const PINN_GLITCH = [
  0.96, 0.9, 0.84, 0.77, 0.71, 0.63, 0.55, 0.51, 0.43, 0.36, 0.29, 0.22, 0.15,
];

function toPath(values: number[]) {
  const xStart = 38;
  const xEnd = 492;
  const yTop = 18;
  const yBottom = 148;
  return values
    .map((v, i) => {
      const x = xStart + TIME_POINTS[i] * (xEnd - xStart);
      const y = yTop + (1 - v) * (yBottom - yTop);
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

export function PinnDemo() {
  const [glitch, setGlitch] = useState(true);

  const nnValues = glitch ? NN_GLITCH : NN_CLEAN;
  const pinnValues = glitch ? PINN_GLITCH : PINN_CLEAN;

  return (
    <div className="border-t border-b border-[var(--border)] bg-[var(--surface)]/55 p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
            Conceptual discharge curve
          </p>
          <p className="mt-0.5 font-mono text-xs text-[var(--fg-secondary)]">
            dSoC(t)/dt = -I(t) / C
          </p>
        </div>

        <button
          type="button"
          onClick={() => setGlitch((prev) => !prev)}
          className={`cursor-pointer rounded border px-3 py-1.5 font-mono text-xs transition-colors ${
            glitch
              ? "border-[var(--fg)] bg-[var(--fg)] text-[var(--bg)]"
              : "border-[var(--border-strong)] text-[var(--fg)] hover:border-[var(--fg)]"
          }`}
        >
          {glitch ? "Sensor glitch: ON" : "Inject sensor glitch"}
        </button>
      </div>

      <svg
        viewBox="0 0 512 174"
        className="w-full"
        role="img"
        aria-label="Conceptual comparison of standard neural network and physics-informed neural network during discharge"
      >
        {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
          const y = 18 + (1 - tick) * 130;
          return (
            <g key={tick}>
              <line
                x1={38}
                y1={y}
                x2={492}
                y2={y}
                stroke="var(--border)"
                strokeWidth={1}
              />
              <text
                x={30}
                y={y + 3.5}
                textAnchor="end"
                fill="var(--fg-muted)"
                className="font-mono text-[10px]"
              >
                {Math.round(tick * 100)}%
              </text>
            </g>
          );
        })}

        {glitch && (
          <g>
            <rect
              x={210}
              y={18}
              width={92}
              height={130}
              fill="var(--negative)"
              opacity={0.07}
            />
            <text
              x={256}
              y={31}
              textAnchor="middle"
              fill="var(--negative)"
              className="font-mono text-[9.5px]"
            >
              sensor glitch
            </text>
          </g>
        )}

        <path
          d={toPath(TRUE_SOC)}
          fill="none"
          stroke="var(--fg-muted)"
          strokeWidth={1.5}
          strokeDasharray="4 4"
        />
        <path
          d={toPath(nnValues)}
          fill="none"
          stroke="var(--negative)"
          strokeWidth={1.8}
        />
        <path
          d={toPath(pinnValues)}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={2.2}
        />

        <text
          x={265}
          y={168}
          textAnchor="middle"
          fill="var(--fg-muted)"
          className="font-mono text-[10px]"
        >
          normalized discharge time
        </text>
      </svg>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] text-[var(--fg-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 bg-[var(--accent)]" aria-hidden="true" />
            PINN
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 bg-[var(--negative)]" aria-hidden="true" />
            Standard NN
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-0 w-4 border-t border-dashed border-[var(--fg-muted)]"
              aria-hidden="true"
            />
            True SoC
          </span>
        </div>
        <span className="font-mono text-[11px] text-[var(--fg-secondary)]">
          {glitch
            ? "Measured gain: +17% accuracy vs standard NN"
            : "Clean sensors: both models track discharge"}
        </span>
      </div>
    </div>
  );
}
