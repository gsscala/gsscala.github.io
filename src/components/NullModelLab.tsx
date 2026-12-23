"use client";

import { useState } from "react";
import { SIGNED_NETWORKS, TRIAD_META } from "@/data/signedNetworks";

type Sign = 1 | -1;
type NullModel = "hom" | "het";

const round2 = (v: number) => Math.round(v * 100) / 100;

const AGGREGATED = SIGNED_NETWORKS.filter((n) => n.group === "aggregated");
const SUBREDDITS = SIGNED_NETWORKS.filter((n) => n.group === "subreddit");

export function NullModelLab() {
  const [networkId, setNetworkId] = useState("bitcoin-otc");
  const [nullModel, setNullModel] = useState<NullModel>("hom");
  const [edges, setEdges] = useState<[Sign, Sign, Sign]>([-1, -1, -1]);

  const network =
    SIGNED_NETWORKS.find((n) => n.id === networkId) ?? SIGNED_NETWORKS[0];
  const zScores = nullModel === "hom" ? network.zHom : network.zHet;

  const activeTriadIdx = edges.filter((s) => s === 1).length; // 0=T0, 1=T1, 2=T2, 3=T3
  const product = edges[0] * edges[1] * edges[2];

  const maxAbs = Math.max(
    10,
    ...network.zHom.map((v) => Math.abs(v)),
    ...network.zHet.map((v) => Math.abs(v))
  );
  const scaleMax = Math.ceil(maxAbs / 5) * 5;

  const t0Flipped =
    (network.zHom[0] > 0 && network.zHet[0] < 0) ||
    (network.zHom[0] < 0 && network.zHet[0] > 0);

  function toggleEdge(idx: 0 | 1 | 2) {
    setEdges((prev) => {
      const next: [Sign, Sign, Sign] = [...prev];
      next[idx] = next[idx] === 1 ? -1 : 1;
      return next;
    });
  }

  function selectTriadPreset(preset: [number, number, number]) {
    setEdges([preset[0] as Sign, preset[1] as Sign, preset[2] as Sign]);
  }

  const edgeSpecs = [
    { index: 0 as const, label: "A-B", x1: 110, y1: 24, x2: 34, y2: 136, mx: 58, my: 72 },
    { index: 1 as const, label: "A-C", x1: 110, y1: 24, x2: 186, y2: 136, mx: 162, my: 72 },
    { index: 2 as const, label: "B-C", x1: 34, y1: 136, x2: 186, y2: 136, mx: 110, my: 152 },
  ];

  // Diverging bar chart dimensions
  const chartW = 540;
  const chartH = 264;
  const padLeft = 104;
  const padRight = 58;
  const plotW = chartW - padLeft - padRight;
  const zeroX = padLeft + plotW / 2;
  const rowY = [46, 102, 158, 214];

  return (
    <div className="border border-[var(--border)] bg-[var(--panel)]">
      {/* Header strip */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] px-5 py-5 sm:flex-row sm:items-end sm:px-7">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
            Lab 01 &middot; IC-UNICAMP DigIT Lab
          </p>
          <h3 className="mt-1.5 font-serif text-2xl font-normal tracking-tight text-[var(--fg)] sm:text-3xl">
            Signed Balance &amp; Null-Model Sign Reversal
          </h3>
          <p className="mt-1 max-w-[60ch] text-sm text-[var(--fg-muted)]">
            Compare triad z-scores across 14 real networks from my journal
            manuscript under uniform sign permutation versus Gallo et al.&rsquo;s
            node-heterogeneous null model.
          </p>
        </div>

        {/* Null model segmented toggle */}
        <div
          role="group"
          aria-label="Null model selector"
          className="inline-flex shrink-0 self-start rounded border border-[var(--border-strong)] bg-[var(--surface)] p-0.5 sm:self-auto"
        >
          <button
            type="button"
            onClick={() => setNullModel("hom")}
            className={`cursor-pointer rounded-sm px-3 py-1.5 font-mono text-[11px] transition-colors ${
              nullModel === "hom"
                ? "bg-[var(--fg)] text-[var(--bg)]"
                : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
            }`}
          >
            M<sub>hom</sub> Uniform
          </button>
          <button
            type="button"
            onClick={() => setNullModel("het")}
            className={`cursor-pointer rounded-sm px-3 py-1.5 font-mono text-[11px] transition-colors ${
              nullModel === "het"
                ? "bg-[var(--fg)] text-[var(--bg)]"
                : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
            }`}
          >
            M<sub>het</sub> Heterogeneous
          </button>
        </div>
      </div>

      {/* Network selector bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface)]/45 px-5 py-3 sm:px-7">
        <div className="flex flex-wrap items-center gap-1.5">
          {AGGREGATED.map((net) => {
            const active = net.id === networkId;
            return (
              <button
                key={net.id}
                type="button"
                onClick={() => setNetworkId(net.id)}
                className={`cursor-pointer rounded border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  active
                    ? "border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--accent)]"
                    : "border-[var(--border)] text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
                }`}
              >
                {net.name}
              </button>
            );
          })}
        </div>

        <label className="inline-flex items-center gap-2 font-mono text-[11px] text-[var(--fg-muted)]">
          <span>Subreddit:</span>
          <select
            value={network.group === "subreddit" ? network.id : ""}
            onChange={(e) => {
              if (e.target.value) setNetworkId(e.target.value);
            }}
            className="cursor-pointer rounded border border-[var(--border-strong)] bg-[var(--panel)] px-2 py-1 font-mono text-[11px] text-[var(--fg)] focus:outline-none"
          >
            <option value="">Select individual...</option>
            {SUBREDDITS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
                {s.id === "worldnews" ? " (counterexample)" : ""}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Main lab grid */}
      <div className="grid grid-cols-1 divide-y divide-[var(--border)] lg:grid-cols-[minmax(0,1fr)_272px] lg:divide-x lg:divide-y-0">
        {/* Diverging z-score chart */}
        <div className="p-5 sm:p-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-mono text-xs font-medium text-[var(--fg)]">
                {network.name}
              </span>
              <span className="font-mono text-[11px] tabular-nums text-[var(--fg-muted)]">
                {network.balancedPct.toFixed(1)}% balanced
                {network.rw !== undefined && network.zw !== undefined && (
                  <>
                    {" "}
                    &middot; R<sub>w</sub>={network.rw.toFixed(3)} &middot; z<sub>w</sub>=
                    {network.zw > 0 ? "+" : ""}
                    {network.zw.toFixed(2)}
                  </>
                )}
              </span>
            </div>

            {t0Flipped && (
              <span className="rounded border border-[var(--amber)]/40 bg-[var(--amber)]/10 px-2 py-0.5 font-mono text-[10.5px] tabular-nums text-[var(--amber)]">
                T0 reversal: {network.zHom[0] > 0 ? "+" : ""}
                {network.zHom[0].toFixed(2)} &rarr; {network.zHet[0].toFixed(2)}
              </span>
            )}
          </div>

          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            className="w-full"
            role="img"
            aria-label={`Triad z-scores for ${network.name} under ${nullModel === "hom" ? "uniform permutation" : "node-heterogeneous null"}`}
          >
            {/* Gridlines */}
            {[-scaleMax, -scaleMax / 2, 0, scaleMax / 2, scaleMax].map((tick) => {
              const x = round2(zeroX + (tick / scaleMax) * (plotW / 2));
              return (
                <g key={tick}>
                  <line
                    x1={x}
                    y1={18}
                    x2={x}
                    y2={240}
                    stroke={tick === 0 ? "var(--border-strong)" : "var(--border)"}
                    strokeWidth={tick === 0 ? 1.25 : 1}
                    strokeDasharray={tick === 0 ? undefined : "2 3"}
                  />
                  <text
                    x={x}
                    y={256}
                    textAnchor="middle"
                    fill="var(--fg-muted)"
                    className="font-mono text-[10px]"
                  >
                    {tick > 0 ? `+${tick}` : tick}
                  </text>
                </g>
              );
            })}

            {/* Bars */}
            {TRIAD_META.map((t, i) => {
              const val = zScores[i];
              const y = rowY[i];
              const isSelected = activeTriadIdx === i;
              const barW = round2(Math.max(2, (Math.abs(val) / scaleMax) * (plotW / 2)));
              const x = round2(val >= 0 ? zeroX : zeroX - barW);
              const fill =
                val >= 0 ? "var(--positive)" : "var(--negative)";

              return (
                <g
                  key={t.code}
                  onClick={() => selectTriadPreset(t.edges)}
                  className="cursor-pointer"
                >
                  <rect
                    x={0}
                    y={y - 22}
                    width={chartW}
                    height={44}
                    fill={isSelected ? "var(--surface)" : "transparent"}
                    opacity={isSelected ? 0.75 : 0}
                  />
                  <text
                    x={padLeft - 12}
                    y={y - 2}
                    textAnchor="end"
                    fill={isSelected ? "var(--fg)" : "var(--fg-secondary)"}
                    className="font-mono text-[12px] font-medium"
                  >
                    {t.code} {t.pattern}
                  </text>
                  <text
                    x={padLeft - 12}
                    y={y + 12}
                    textAnchor="end"
                    fill="var(--fg-muted)"
                    className="font-mono text-[9.5px]"
                  >
                    n={network.triads[i].toLocaleString("en-US")}
                  </text>

                  <rect
                    x={x}
                    y={y - 10}
                    width={barW}
                    height={20}
                    rx={2}
                    fill={fill}
                    opacity={isSelected ? 0.95 : 0.78}
                    className="transition-all duration-300"
                  />

                  <text
                    x={round2(val >= 0 ? x + barW + 6 : x - 6)}
                    y={y + 4}
                    textAnchor={val >= 0 ? "start" : "end"}
                    fill={isSelected ? "var(--fg)" : "var(--fg-secondary)"}
                    className="font-mono text-[11px] font-medium tabular-nums"
                  >
                    {val > 0 ? "+" : ""}
                    {val.toFixed(2)}
                  </text>
                </g>
              );
            })}
          </svg>

          {network.note && (
            <p className="mt-3 text-xs leading-relaxed text-[var(--fg-muted)]">
              {network.note}
            </p>
          )}
        </div>

        {/* Interactive triad control panel */}
        <div className="flex flex-col justify-between p-5 sm:p-6">
          <div>
            <p className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--fg-muted)]">
              Click edges to inspect T<sub className="normal-case">i</sub>
            </p>
            <svg
              viewBox="0 0 220 172"
              className="mx-auto mt-2 h-40 w-52 select-none"
              role="img"
              aria-label="Interactive signed triangle. Click edges to toggle sign."
            >
              {edgeSpecs.map((edge) => {
                const isPos = edges[edge.index] === 1;
                const stroke = isPos ? "var(--positive)" : "var(--negative)";
                return (
                  <g
                    key={edge.label}
                    onClick={() => toggleEdge(edge.index)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`Toggle edge ${edge.label}`}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        toggleEdge(edge.index);
                      }
                    }}
                  >
                    <line
                      x1={edge.x1}
                      y1={edge.y1}
                      x2={edge.x2}
                      y2={edge.y2}
                      stroke="transparent"
                      strokeWidth={22}
                    />
                    <line
                      x1={edge.x1}
                      y1={edge.y1}
                      x2={edge.x2}
                      y2={edge.y2}
                      stroke={stroke}
                      strokeWidth={2}
                      strokeDasharray={isPos ? undefined : "5 4"}
                    />
                    <circle
                      cx={edge.mx}
                      cy={edge.my}
                      r={10.5}
                      fill="var(--panel)"
                      stroke={stroke}
                      strokeWidth={1.3}
                    />
                    <text
                      x={edge.mx}
                      y={edge.my + 4}
                      textAnchor="middle"
                      fill={stroke}
                      className="font-mono text-[12px] font-semibold"
                    >
                      {isPos ? "+" : "-"}
                    </text>
                  </g>
                );
              })}

              {[
                { x: 110, y: 24, label: "A" },
                { x: 34, y: 136, label: "B" },
                { x: 186, y: 136, label: "C" },
              ].map((node) => (
                <g key={node.label}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={13}
                    fill="var(--panel)"
                    stroke="var(--fg)"
                    strokeWidth={1.4}
                  />
                  <text
                    x={node.x}
                    y={node.y + 4}
                    textAnchor="middle"
                    fill="var(--fg)"
                    className="font-mono text-[11px] font-medium"
                  >
                    {node.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="mt-4 space-y-2 border-t border-[var(--border)] pt-3.5 text-xs">
            <div className="flex items-baseline justify-between">
              <span className="font-mono font-medium text-[var(--fg)]">
                {TRIAD_META[activeTriadIdx].code}{" "}
                {TRIAD_META[activeTriadIdx].pattern}
              </span>
              <span
                className="font-mono text-[11px]"
                style={{
                  color: product > 0 ? "var(--positive)" : "var(--negative)",
                }}
              >
                {product > 0 ? "Balanced (+1)" : "Unbalanced (-1)"}
              </span>
            </div>
            <p className="text-[var(--fg-muted)]">
              {TRIAD_META[activeTriadIdx].label}. Observed:{" "}
              <span className="font-mono tabular-nums text-[var(--fg)]">
                {network.triads[activeTriadIdx].toLocaleString("en-US")}
              </span>{" "}
              triangles.
            </p>
            <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[11px] tabular-nums">
              <div className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5">
                <div className="text-[9.5px] text-[var(--fg-muted)]">
                  z<sub>hom</sub>
                </div>
                <div className="text-[var(--fg)]">
                  {network.zHom[activeTriadIdx] > 0 ? "+" : ""}
                  {network.zHom[activeTriadIdx].toFixed(2)}
                </div>
              </div>
              <div className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5">
                <div className="text-[9.5px] text-[var(--fg-muted)]">
                  z<sub>het</sub>
                </div>
                <div className="text-[var(--fg)]">
                  {network.zHet[activeTriadIdx] > 0 ? "+" : ""}
                  {network.zHet[activeTriadIdx].toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Citation footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--surface)]/30 px-5 py-2.5 font-mono text-[10.5px] text-[var(--fg-muted)] sm:px-7">
        <span>
          Scalabrin &amp; Interian &middot; Structural Balance of Continuously Signed Networks (K=1,000 draws)
        </span>
        <span>Manuscript under journal revision</span>
      </div>
    </div>
  );
}
