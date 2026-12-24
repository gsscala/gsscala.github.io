"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, ChevronDown, ChevronUp } from "lucide-react";
import {
  LLM_BENCHMARK,
  LLM_FAMILIES,
  type LlmFamily,
  type LlmModelResult,
} from "@/data/llmBenchmark";
import { round2 } from "@/lib/math";

type DatasetKey = "sst" | "semeval";
type YMetric = "qwk" | "acc" | "mmae";
type XMetric = "rps" | "vramMiB";

const FAMILY_COLORS: Record<LlmFamily, string> = {
  "Gemma 4": "#34d399",
  "Qwen 3": "#7cb2ff",
  "Phi-4": "#fbbf24",
  Mistral: "#fb7185",
  "Llama 3": "#c084fc",
  "Aya / Granite / Other": "#94a3b8",
  "Zero-Shot Encoders": "#f97316",
};

function computePareto(
  points: { model: LlmModelResult; x: number; y: number }[],
  xLowerBetter: boolean,
  yHigherBetter: boolean
) {
  const frontier = points.filter((p) => {
    return !points.some((q) => {
      if (q.model.id === p.model.id) return false;
      const xBetterOrEq = xLowerBetter ? q.x <= p.x : q.x >= p.x;
      const yBetterOrEq = yHigherBetter ? q.y >= p.y : q.y <= p.y;
      const strictly = xLowerBetter
        ? q.x < p.x || (yHigherBetter ? q.y > p.y : q.y < p.y)
        : q.x > p.x || (yHigherBetter ? q.y > p.y : q.y < p.y);
      return xBetterOrEq && yBetterOrEq && strictly;
    });
  });
  return frontier.sort((a, b) => a.x - b.x);
}

export function LlmBenchmarkLab() {
  const [dataset, setDataset] = useState<DatasetKey>("sst");
  const [yMetric, setYMetric] = useState<YMetric>("qwk");
  const [xMetric, setXMetric] = useState<XMetric>("rps");
  const [activeFamily, setActiveFamily] = useState<LlmFamily | "ALL">("ALL");
  const [selectedId, setSelectedId] = useState<string>("gemma4_12b");
  const [showTable, setShowTable] = useState(false);

  const visiblePoints = useMemo(() => {
    return LLM_BENCHMARK.filter((m) => {
      if (activeFamily !== "ALL" && m.family !== activeFamily) return false;
      if (xMetric === "vramMiB" && m[dataset].vramMiB === null) return false;
      return true;
    }).map((m) => ({
      model: m,
      x:
        xMetric === "rps"
          ? Math.log10(Math.max(0.5, m[dataset].rps))
          : (m[dataset].vramMiB ?? 0),
      rawX: xMetric === "rps" ? m[dataset].rps : (m[dataset].vramMiB ?? 0),
      y: m[dataset][yMetric],
    }));
  }, [dataset, yMetric, xMetric, activeFamily]);

  const frontier = useMemo(() => {
    const xLowerBetter = xMetric === "vramMiB";
    const yHigherBetter = yMetric !== "mmae";
    return computePareto(visiblePoints, xLowerBetter, yHigherBetter);
  }, [visiblePoints, xMetric, yMetric]);

  const frontierIds = useMemo(
    () => new Set(frontier.map((f) => f.model.id)),
    [frontier]
  );

  const selected =
    LLM_BENCHMARK.find((m) => m.id === selectedId) ??
    LLM_BENCHMARK.find((m) => m.isDeployedWinner) ??
    LLM_BENCHMARK[0];

  // Plot geometry
  const W = 680;
  const H = 320;
  const pad = { top: 24, right: 24, bottom: 42, left: 54 };
  const innerW = W - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;

  const plot = useMemo(() => {
    const xValues = visiblePoints.map((p) => p.x);
    const yValues = visiblePoints.map((p) => p.y);
    const xMin = xValues.length ? Math.min(...xValues) : 0;
    const xMax = xValues.length ? Math.max(...xValues) : 1;
    const yMinRaw = yValues.length ? Math.min(...yValues) : 0;
    const yMaxRaw = yValues.length ? Math.max(...yValues) : 1;
    const xPad = (xMax - xMin || 1) * 0.08;
    const yPad = (yMaxRaw - yMinRaw || 0.1) * 0.12;
    const dXMin = xMin - xPad;
    const dXMax = xMax + xPad;
    const dYMin = yMinRaw - yPad;
    const dYMax = yMaxRaw + yPad;

    const toX = (x: number) => round2(pad.left + ((x - dXMin) / (dXMax - dXMin)) * innerW);
    const toY = (y: number) =>
      round2(pad.top + innerH - ((y - dYMin) / (dYMax - dYMin)) * innerH);

    const frontierPath = frontier
      .map((p, i) => `${i === 0 ? "M" : "L"}${toX(p.x).toFixed(1)},${toY(p.y).toFixed(1)}`)
      .join(" ");

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => dYMin + t * (dYMax - dYMin));
    const xTicksRps = [1, 2, 5, 10, 30, 100, 300].filter(
      (v) => Math.log10(v) >= dXMin && Math.log10(v) <= dXMax
    );
    const xTicksVram = [0, 5000, 10000, 15000, 20000, 25000].filter(
      (v) => v >= dXMin && v <= dXMax
    );

    return { dXMin, dXMax, dYMin, dYMax, frontierPath, yTicks, xTicksRps, xTicksVram };
  }, [visiblePoints, frontier, innerW, innerH, pad.left, pad.top]);

  const { dXMin, dXMax, dYMin, dYMax, frontierPath, yTicks, xTicksRps, xTicksVram } = plot;
  const mapX = (x: number) => round2(pad.left + ((x - dXMin) / (dXMax - dXMin)) * innerW);
  const mapY = (y: number) =>
    round2(pad.top + innerH - ((y - dYMin) / (dYMax - dYMin)) * innerH);

  const sortedTable = useMemo(() => {
    const arr = [...visiblePoints];
    arr.sort((a, b) => (yMetric === "mmae" ? a.y - b.y : b.y - a.y));
    return arr;
  }, [visiblePoints, yMetric]);

  const yLabel =
    yMetric === "qwk"
      ? "Quadratic Weighted Kappa (higher is better)"
      : yMetric === "acc"
        ? "Accuracy % (higher is better)"
        : "Macro MAE (lower is better)";

  return (
    <div className="card">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] px-5 py-5 sm:flex-row sm:items-end sm:px-7">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
            Lab 02 &middot; Real Empirical Data (36 Models)
          </p>
          <h3 className="mt-1.5 font-serif text-2xl font-normal tracking-tight text-[var(--fg)] sm:text-3xl">
            Open-Weight LLM Pareto Frontier
          </h3>
          <p className="mt-1 max-w-[62ch] text-sm text-[var(--fg-muted)]">
            Exact evaluation logs from{" "}
            <a
              href="https://github.com/gsscala/llm-comparison"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--fg-secondary)] underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--fg)]"
            >
              llm-comparison
            </a>{" "}
            benchmarking 28 generative LLMs and 8 zero-shot encoders under a
            single 24 GiB GPU budget.
          </p>
        </div>

        {/* Dataset switcher */}
        <div
          role="group"
          aria-label="Dataset selector"
          className="inline-flex shrink-0 self-start rounded border border-[var(--border-strong)] bg-[var(--surface)] p-0.5 sm:self-auto"
        >
          <button
            type="button"
            onClick={() => setDataset("sst")}
            className={`cursor-pointer rounded-sm px-3 py-1.5 font-mono text-[11px] transition-colors ${
              dataset === "sst"
                ? "bg-[var(--fg)] text-[var(--bg)]"
                : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
            }`}
          >
            SST-5 (2,210)
          </button>
          <button
            type="button"
            onClick={() => setDataset("semeval")}
            className={`cursor-pointer rounded-sm px-3 py-1.5 font-mono text-[11px] transition-colors ${
              dataset === "semeval"
                ? "bg-[var(--fg)] text-[var(--bg)]"
                : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
            }`}
          >
            SemEval-2017 (12,379)
          </button>
        </div>
      </div>

      {/* Controls bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface)]/45 px-5 py-3 sm:px-7">
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--fg-muted)]">
            Y:
            <select
              value={yMetric}
              onChange={(e) => setYMetric(e.target.value as YMetric)}
              className="cursor-pointer rounded border border-[var(--border-strong)] bg-[var(--panel)] px-2 py-1 font-mono text-[11px] text-[var(--fg)] focus:outline-none"
            >
              <option value="qwk">QWK (Kappa)</option>
              <option value="acc">Accuracy (%)</option>
              <option value="mmae">Macro MAE</option>
            </select>
          </label>
          <label className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--fg-muted)]">
            X:
            <select
              value={xMetric}
              onChange={(e) => setXMetric(e.target.value as XMetric)}
              className="cursor-pointer rounded border border-[var(--border-strong)] bg-[var(--panel)] px-2 py-1 font-mono text-[11px] text-[var(--fg)] focus:outline-none"
            >
              <option value="rps">Throughput (req/s, log)</option>
              <option value="vramMiB">VRAM Used (MiB)</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveFamily("ALL")}
            className={`cursor-pointer rounded border px-2 py-0.5 font-mono text-[10.5px] transition-colors ${
              activeFamily === "ALL"
                ? "border-[var(--fg)] bg-[var(--fg)] text-[var(--bg)]"
                : "border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)]"
            }`}
          >
            All ({LLM_BENCHMARK.length})
          </button>
          {LLM_FAMILIES.map((fam) => {
            const active = activeFamily === fam;
            return (
              <button
                key={fam}
                type="button"
                onClick={() => setActiveFamily(active ? "ALL" : fam)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[10.5px] transition-colors ${
                  active
                    ? "border-[var(--border-strong)] bg-[var(--panel)] text-[var(--fg)]"
                    : "border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)]"
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: FAMILY_COLORS[fam] }}
                  aria-hidden="true"
                />
                {fam}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scatter + inspector */}
      <div className="grid grid-cols-1 divide-y divide-[var(--border)] lg:grid-cols-[minmax(0,1fr)_272px] lg:divide-x lg:divide-y-0">
        <div className="p-4 sm:p-6">
          <div className="mb-2 flex items-center justify-between font-mono text-[10.5px] text-[var(--fg-muted)]">
            <span>{yLabel}</span>
            <span>
              {xMetric === "vramMiB"
                ? "Encoders omitted (VRAM not logged)"
                : "Dashed line = Pareto frontier"}
            </span>
          </div>

          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full select-none"
            role="img"
            aria-label="Scatter plot of 36 benchmarked open-weight LLMs and zero-shot encoders"
          >
            {/* Horizontal grid */}
            {yTicks.map((t, i) => {
              const y = mapY(t);
              return (
                <g key={i}>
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
                    {yMetric === "acc" ? `${t.toFixed(0)}%` : t.toFixed(2)}
                  </text>
                </g>
              );
            })}

            {/* Vertical grid */}
            {(xMetric === "rps" ? xTicksRps : xTicksVram).map((v) => {
              const xVal = xMetric === "rps" ? Math.log10(v) : v;
              const x = mapX(xVal);
              return (
                <g key={v}>
                  <line
                    x1={x}
                    y1={pad.top}
                    x2={x}
                    y2={H - pad.bottom}
                    stroke="var(--border)"
                    strokeWidth={1}
                    strokeDasharray="2 3"
                  />
                  <text
                    x={x}
                    y={H - pad.bottom + 16}
                    textAnchor="middle"
                    fill="var(--fg-muted)"
                    className="font-mono text-[10px]"
                  >
                    {xMetric === "rps" ? `${v}` : `${Math.round(v / 1000)}k`}
                  </text>
                </g>
              );
            })}

            <text
              x={round2(pad.left + innerW / 2)}
              y={H - 6}
              textAnchor="middle"
              fill="var(--fg-muted)"
              className="font-mono text-[10.5px]"
            >
              {xMetric === "rps"
                ? "throughput (requests / sec, log scale)"
                : "VRAM used (MiB, lower is better)"}
            </text>

            {/* Pareto frontier line */}
            {frontier.length > 1 && (
              <path
                d={frontierPath}
                fill="none"
                stroke="var(--accent)"
                strokeWidth={1.3}
                strokeDasharray="4 4"
                opacity={0.75}
              />
            )}

            {/* Data points */}
            {visiblePoints.map((p) => {
              const cx = mapX(p.x);
              const cy = mapY(p.y);
              const isSelected = p.model.id === selected.id;
              const isWinner = p.model.isDeployedWinner;
              const isFrontier = frontierIds.has(p.model.id);
              const color = FAMILY_COLORS[p.model.family];
              const showLabel = isWinner || isSelected;
              const labelRight = cx < W - 150;

              return (
                <g
                  key={p.model.id}
                  onClick={() => setSelectedId(p.model.id)}
                  onMouseEnter={() => setSelectedId(p.model.id)}
                  className="cursor-pointer"
                >
                  {(isSelected || isWinner) && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isWinner ? 11 : 9}
                      fill="none"
                      stroke={isWinner ? "var(--positive)" : "var(--fg)"}
                      strokeWidth={isWinner ? 1.5 : 1.1}
                      opacity={0.85}
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isSelected ? 5.5 : isFrontier ? 4.8 : 4}
                    fill={color}
                    fillOpacity={isSelected ? 1 : 0.85}
                    stroke="var(--panel)"
                    strokeWidth={1}
                  />
                  {showLabel && (
                    <text
                      x={labelRight ? round2(cx + 10) : round2(cx - 10)}
                      y={round2(cy - 8)}
                      textAnchor={labelRight ? "start" : "end"}
                      fill="var(--fg)"
                      className="font-mono text-[10.5px] font-medium"
                    >
                      {p.model.label}
                      {isWinner ? " ★" : ""}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected model inspector */}
        <div className="flex flex-col justify-between p-5 sm:p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-wider text-[var(--fg-muted)]">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: FAMILY_COLORS[selected.family] }}
                  aria-hidden="true"
                />
                {selected.family}
              </span>
              {selected.isDeployedWinner && (
                <span className="rounded border border-[var(--positive)]/40 bg-[var(--positive)]/10 px-1.5 py-0.5 font-mono text-[10px] text-[var(--positive)]">
                  Deployed
                </span>
              )}
            </div>

            <h4 className="mt-2 font-mono text-base font-medium text-[var(--fg)]">
              {selected.label}
            </h4>
            <p className="mt-1 text-xs text-[var(--fg-muted)]">
              {selected.isDeployedWinner
                ? "Chosen for the Reddit signed-network pipeline: scored 72k replies in under 5 hours."
                : frontierIds.has(selected.id)
                  ? "Lies on the Pareto frontier for the current view."
                  : "Click or hover any point on the chart to compare."}
            </p>

            <dl className="mt-4 divide-y divide-[var(--border)] border-t border-b border-[var(--border)] font-mono text-xs tabular-nums">
              {[
                { k: "QWK", v: selected[dataset].qwk.toFixed(3) },
                { k: "Accuracy", v: `${selected[dataset].acc.toFixed(1)}%` },
                { k: "Macro MAE", v: selected[dataset].mmae.toFixed(3) },
                { k: "Throughput", v: `${selected[dataset].rps.toFixed(2)} req/s` },
                {
                  k: "Gen speed",
                  v:
                    selected[dataset].tokPerSec > 0
                      ? `${selected[dataset].tokPerSec.toFixed(1)} tok/s`
                      : "Encoder",
                },
                {
                  k: "VRAM",
                  v:
                    selected[dataset].vramMiB !== null
                      ? `${selected[dataset].vramMiB.toLocaleString("en-US")} MiB`
                      : "N/A",
                },
              ].map((row) => (
                <div key={row.k} className="flex items-baseline justify-between py-2">
                  <dt className="text-[var(--fg-muted)]">{row.k}</dt>
                  <dd className="text-[var(--fg)]">{row.v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <button
            type="button"
            onClick={() => setShowTable((prev) => !prev)}
            className="mt-4 inline-flex w-full cursor-pointer items-center justify-between rounded border border-[var(--border-strong)] px-3 py-2 font-mono text-[11px] text-[var(--fg-secondary)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--fg)]"
          >
            <span>{showTable ? "Hide full table" : `Show all ${visiblePoints.length} models`}</span>
            {showTable ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Expandable full table */}
      {showTable && (
        <div className="max-h-72 overflow-auto border-t border-[var(--border)]">
          <table className="w-full text-left font-mono text-[11px] tabular-nums">
            <thead className="sticky top-0 bg-[var(--surface)] text-[var(--fg-muted)]">
              <tr className="border-b border-[var(--border)]">
                <th className="px-5 py-2 font-medium">Model</th>
                <th className="px-3 py-2 font-medium">Family</th>
                <th className="px-3 py-2 text-right font-medium">QWK</th>
                <th className="px-3 py-2 text-right font-medium">Acc</th>
                <th className="px-3 py-2 text-right font-medium">MMAE</th>
                <th className="px-3 py-2 text-right font-medium">req/s</th>
                <th className="px-5 py-2 text-right font-medium">VRAM</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {sortedTable.map((p) => (
                <tr
                  key={p.model.id}
                  onClick={() => setSelectedId(p.model.id)}
                  className={`cursor-pointer transition-colors hover:bg-[var(--surface)]/70 ${
                    p.model.id === selected.id ? "bg-[var(--accent)]/10" : ""
                  }`}
                >
                  <td className="px-5 py-2 font-medium text-[var(--fg)]">
                    {p.model.label}
                    {p.model.isDeployedWinner ? " ★" : ""}
                  </td>
                  <td className="px-3 py-2 text-[var(--fg-muted)]">{p.model.family}</td>
                  <td className="px-3 py-2 text-right text-[var(--fg)]">
                    {p.model[dataset].qwk.toFixed(3)}
                  </td>
                  <td className="px-3 py-2 text-right text-[var(--fg-secondary)]">
                    {p.model[dataset].acc.toFixed(1)}%
                  </td>
                  <td className="px-3 py-2 text-right text-[var(--fg-secondary)]">
                    {p.model[dataset].mmae.toFixed(3)}
                  </td>
                  <td className="px-3 py-2 text-right text-[var(--fg-secondary)]">
                    {p.model[dataset].rps.toFixed(1)}
                  </td>
                  <td className="px-5 py-2 text-right text-[var(--fg-muted)]">
                    {p.model[dataset].vramMiB !== null
                      ? `${p.model[dataset].vramMiB.toLocaleString("en-US")}`
                      : "N/A"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--surface)]/30 px-5 py-2.5 font-mono text-[10.5px] text-[var(--fg-muted)] sm:px-7">
        <span>36 models evaluated &middot; RTX 24,564 MiB single-GPU budget</span>
        <a
          href="https://github.com/gsscala/llm-comparison"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 hover:text-[var(--fg)]"
        >
          Source repository
          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
