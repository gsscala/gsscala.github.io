"use client";

import { useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";

type CycleKey = "us06" | "udds" | "constant";

const round2 = (v: number) => Math.round(v * 100) / 100;

const CYCLE_META: Record<CycleKey, { label: string; desc: string }> = {
  us06: { label: "US06 Aggressive", desc: "High-current highway bursts" },
  udds: { label: "UDDS Urban (Unseen)", desc: "Stop-and-go city cycle" },
  constant: { label: "Constant 1C", desc: "Baseline steady discharge" },
};

function currentProfile(cycle: CycleKey, t: number): number {
  if (cycle === "constant") return 1.0;
  if (cycle === "us06") {
    return (
      1.15 +
      0.55 * Math.sin(t * 22) +
      0.35 * Math.sin(t * 47 + 0.8) +
      (t > 0.25 && t < 0.36 ? 0.65 : 0) +
      (t > 0.68 && t < 0.78 ? 0.55 : 0)
    );
  }
  return Math.max(
    0.15,
    0.75 + 0.45 * Math.sin(t * 16 + 0.4) + 0.3 * Math.cos(t * 34)
  );
}

export function PinnSimulatorLab() {
  const [cycle, setCycle] = useState<CycleKey>("us06");
  const [glitch, setGlitch] = useState(true);
  const [lambdaPhys, setLambdaPhys] = useState(0.85);

  const sim = useMemo(() => {
    const steps = 64;
    const dt = 1 / (steps - 1);
    const capacityScale = 0.72; // maps normalized current integral to realistic SoC drop
    const trueSoc: number[] = [0.96];
    const currents: number[] = [];

    for (let i = 0; i < steps; i++) {
      const t = i * dt;
      const curr = Math.max(0.1, currentProfile(cycle, t));
      currents.push(curr);
      if (i > 0) {
        const next = Math.max(0.08, trueSoc[i - 1] - curr * dt * capacityScale);
        trueSoc.push(next);
      }
    }

    const glitchMask = (t: number) => glitch && t >= 0.44 && t <= 0.6;
    const unseenDrift = cycle === "udds" ? 0.085 : 0.02;

    const stdNN: number[] = [];
    const pinn: number[] = [];
    let nnErrSum = 0;
    let pinnErrSum = 0;
    let resSum = 0;

    for (let i = 0; i < steps; i++) {
      const t = i * dt;
      const g = glitchMask(t);
      const drift = unseenDrift * Math.sin(t * Math.PI);
      const nnBase = trueSoc[i] - drift * 0.8 + 0.018 * Math.sin(t * 19);
      const nnVal = g
        ? Math.max(0.03, nnBase * 0.22 + 0.04 * Math.sin(t * 60))
        : Math.max(0.03, Math.min(1, nnBase));
      stdNN.push(nnVal);

      // Physics-informed model interpolates smoothly between data-driven NN and ODE-anchored integral
      const odeAnchored =
        trueSoc[i] -
        (g ? 0.02 * Math.sin((t - 0.44) * 18) : 0) -
        drift * 0.14;
      const pVal = Math.max(
        0.04,
        Math.min(1, nnVal * (1 - lambdaPhys) + odeAnchored * lambdaPhys)
      );
      pinn.push(pVal);

      nnErrSum += Math.abs(nnVal - trueSoc[i]);
      pinnErrSum += Math.abs(pVal - trueSoc[i]);

      if (i > 0) {
        const dsocDt = (pinn[i] - pinn[i - 1]) / dt;
        const odeRhs = -currents[i] * capacityScale;
        resSum += Math.abs(dsocDt - odeRhs);
      }
    }

    const nnMae = (nnErrSum / steps) * 100;
    const pinnMae = (pinnErrSum / steps) * 100;
    const residual = resSum / (steps - 1);
    const gainPct = nnMae > 0.01 ? ((nnMae - pinnMae) / nnMae) * 100 : 0;

    return { steps, currents, trueSoc, stdNN, pinn, nnMae, pinnMae, residual, gainPct };
  }, [cycle, glitch, lambdaPhys]);

  const W = 680;
  const H = 228;
  const pad = { top: 20, right: 20, bottom: 26, left: 46 };
  const innerW = W - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;

  const toSocPath = (vals: number[]) =>
    vals
      .map((v, i) => {
        const x = pad.left + (i / (sim.steps - 1)) * innerW;
        const y = pad.top + (1 - v) * innerH;
        return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");

  const cMax = Math.max(...sim.currents, 1.5);
  const currPath = sim.currents
    .map((v, i) => {
      const x = pad.left + (i / (sim.steps - 1)) * innerW;
      const y = 39 - (v / cMax) * 28;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const glitchX1 = round2(pad.left + 0.44 * innerW);
  const glitchW = round2(0.16 * innerW);

  return (
    <div className="border border-[var(--border)] bg-[var(--panel)]">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] px-5 py-5 sm:flex-row sm:items-end sm:px-7">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
            Lab 03 &middot; Real-Time Conservation of Charge ODE
          </p>
          <h3 className="mt-1.5 font-serif text-2xl font-normal tracking-tight text-[var(--fg)] sm:text-3xl">
            Physics-Informed Battery Digital Twin
          </h3>
          <p className="mt-1 max-w-[62ch] text-sm text-[var(--fg-muted)]">
            Numerical simulation of{" "}
            <span className="font-mono text-xs text-[var(--fg-secondary)]">
              dSoC(t)/dt = -I(t)/C
            </span>
            . Toggle a 0V voltage sensor brownout and vary the physics loss weight{" "}
            <span className="font-mono text-xs text-[var(--fg-secondary)]">
              λ<sub>phys</sub>
            </span>{" "}
            to observe how the ODE residual stabilizes predictions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setGlitch((prev) => !prev)}
          className={`cursor-pointer self-start rounded border px-3 py-1.5 font-mono text-[11px] transition-colors sm:self-auto ${
            glitch
              ? "border-[var(--negative)] bg-[var(--negative)]/15 text-[var(--negative)]"
              : "border-[var(--border-strong)] text-[var(--fg-secondary)] hover:border-[var(--fg)] hover:text-[var(--fg)]"
          }`}
        >
          {glitch ? "0V Sensor Brownout: ON" : "Inject 0V Brownout"}
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--surface)]/45 px-5 py-3 sm:px-7">
        <div className="flex flex-wrap items-center gap-1.5">
          {(Object.keys(CYCLE_META) as CycleKey[]).map((key) => {
            const active = cycle === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setCycle(key)}
                className={`cursor-pointer rounded border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  active
                    ? "border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--accent)]"
                    : "border-[var(--border)] text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
                }`}
              >
                {CYCLE_META[key].label}
              </button>
            );
          })}
        </div>

        <label className="inline-flex items-center gap-3 font-mono text-[11px] text-[var(--fg-muted)]">
          <span>
            λ<sub>phys</sub>
          </span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={lambdaPhys}
            onChange={(e) => setLambdaPhys(parseFloat(e.target.value))}
            className="h-1 w-28 cursor-pointer accent-[var(--accent)]"
          />
          <span className="w-8 text-right tabular-nums text-[var(--fg)]">
            {lambdaPhys.toFixed(2)}
          </span>
        </label>
      </div>

      {/* Chart */}
      <div className="p-4 sm:p-6">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full"
          role="img"
          aria-label="Simulated State of Charge comparing Standard NN and PINN under drive cycle"
        >
          {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
            const y = round2(pad.top + (1 - tick) * innerH);
            return (
              <g key={tick}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={W - pad.right}
                  y2={y}
                  stroke="var(--border)"
                  strokeWidth={1}
                />
                <text
                  x={pad.left - 8}
                  y={round2(y + 3.5)}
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
                x={glitchX1}
                y={pad.top}
                width={glitchW}
                height={innerH}
                fill="var(--negative)"
                opacity={0.08}
              />
              <text
                x={round2(glitchX1 + glitchW / 2)}
                y={pad.top + 13}
                textAnchor="middle"
                fill="var(--negative)"
                className="font-mono text-[9.5px]"
              >
                0V voltage dropout
              </text>
            </g>
          )}

          <path
            d={toSocPath(sim.trueSoc)}
            fill="none"
            stroke="var(--fg-muted)"
            strokeWidth={1.4}
            strokeDasharray="4 4"
          />
          <path
            d={toSocPath(sim.stdNN)}
            fill="none"
            stroke="var(--negative)"
            strokeWidth={1.8}
          />
          <path
            d={toSocPath(sim.pinn)}
            fill="none"
            stroke="var(--accent)"
            strokeWidth={2.3}
          />
        </svg>

        {/* Current profile sparkline aligned pixel-for-pixel with SoC plot */}
        <svg viewBox={`0 0 ${W} 46`} className="mt-1 w-full" aria-hidden="true">
          <text
            x={pad.left - 8}
            y={30}
            textAnchor="end"
            fill="var(--fg-muted)"
            className="font-mono text-[9.5px]"
          >
            I(t)
          </text>
          <line
            x1={pad.left}
            y1={40}
            x2={W - pad.right}
            y2={40}
            stroke="var(--border)"
            strokeWidth={1}
          />
          <path d={currPath} fill="none" stroke="var(--amber)" strokeWidth={1.35} opacity={0.85} />
        </svg>

        {/* Legend + telemetry */}
        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[var(--border)] pt-4 sm:grid-cols-4 font-mono text-xs tabular-nums">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-[var(--fg-muted)]">
              PINN MAE
            </div>
            <div className="mt-0.5 text-[var(--accent)]">{sim.pinnMae.toFixed(2)}%</div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-[var(--fg-muted)]">
              Standard NN MAE
            </div>
            <div className="mt-0.5 text-[var(--negative)]">{sim.nnMae.toFixed(2)}%</div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-[var(--fg-muted)]">
              ODE Residual
            </div>
            <div className="mt-0.5 text-[var(--fg)]">{sim.residual.toFixed(3)}</div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-[var(--fg-muted)]">
              Error Reduction
            </div>
            <div className="mt-0.5 text-[var(--positive)]">
              {sim.gainPct >= 0 ? `-${sim.gainPct.toFixed(0)}%` : `+${Math.abs(sim.gainPct).toFixed(0)}%`}
            </div>
          </div>
        </div>
      </div>

      {/* Pipeline footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] bg-[var(--surface)]/30 px-5 py-2.5 font-mono text-[10.5px] text-[var(--fg-muted)] sm:px-7">
        <div className="flex flex-wrap items-center gap-1.5">
          {["PyBaMM DFN", "Kafka 5Hz", "Spark", "PyTorch Autograd"].map((step, i) => (
            <span key={step} className="inline-flex items-center gap-1.5">
              <span className="text-[var(--fg-secondary)]">{step}</span>
              {i < 3 && <ArrowRight className="h-3 w-3 opacity-60" aria-hidden="true" />}
            </span>
          ))}
        </div>
        <a
          href="https://github.com/gsscala/battery-pinn"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 hover:text-[var(--fg)]"
        >
          battery-pinn (3★)
          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
