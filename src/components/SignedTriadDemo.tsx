"use client";

import { useState } from "react";

type Sign = 1 | -1;

const TRIAD_INFO: Record<
  number,
  { code: string; name: string; status: string; balanced: boolean; note: string }
> = {
  3: {
    code: "T3",
    name: "(+ + +)",
    status: "Strongly balanced",
    balanced: true,
    note: "Mutual friends. Consistent with Heider and Cartwright-Harary balance.",
  },
  2: {
    code: "T2",
    name: "(+ + -)",
    status: "Unbalanced",
    balanced: false,
    note: "Two friends who disagree. Creates structural tension in the triad.",
  },
  1: {
    code: "T1",
    name: "(+ - -)",
    status: "Strongly balanced",
    balanced: true,
    note: "Shared antagonism aligns two nodes against a third.",
  },
  0: {
    code: "T0",
    name: "(- - -)",
    status: "Unbalanced (strong)",
    balanced: false,
    note: "Overrepresented under uniform permutation, but flips negative (z = -5.82 to -15.32) under node-heterogeneous null models.",
  },
};

export function SignedTriadDemo() {
  const [edges, setEdges] = useState<[Sign, Sign, Sign]>([1, 1, -1]);

  function toggleEdge(index: 0 | 1 | 2) {
    setEdges((prev) => {
      const next: [Sign, Sign, Sign] = [...prev];
      next[index] = next[index] === 1 ? -1 : 1;
      return next;
    });
  }

  const positiveCount = edges.filter((s) => s === 1).length;
  const product = edges[0] * edges[1] * edges[2];
  const info = TRIAD_INFO[positiveCount];

  const edgeSpecs = [
    {
      index: 0 as const,
      label: "A-B",
      x1: 120,
      y1: 28,
      x2: 40,
      y2: 146,
      mx: 66,
      my: 78,
    },
    {
      index: 1 as const,
      label: "A-C",
      x1: 120,
      y1: 28,
      x2: 200,
      y2: 146,
      mx: 174,
      my: 78,
    },
    {
      index: 2 as const,
      label: "B-C",
      x1: 40,
      y1: 146,
      x2: 200,
      y2: 146,
      mx: 120,
      my: 162,
    },
  ];

  return (
    <div className="border-t border-b border-[var(--border)] bg-[var(--surface)]/55 p-5 sm:p-6">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <div className="shrink-0 self-center sm:self-auto">
          <svg
            viewBox="0 0 240 184"
            className="h-44 w-56 select-none"
            role="img"
            aria-label="Interactive signed triad diagram. Click edges to toggle sign."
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
                  aria-label={`Toggle edge ${edge.label}, currently ${isPos ? "positive" : "negative"}`}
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
                    strokeWidth={24}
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
                    r={11}
                    fill="var(--bg)"
                    stroke={stroke}
                    strokeWidth={1.25}
                  />
                  <text
                    x={edge.mx}
                    y={edge.my + 4.5}
                    textAnchor="middle"
                    fill={stroke}
                    className="font-mono text-[13px] font-semibold"
                  >
                    {isPos ? "+" : "-"}
                  </text>
                </g>
              );
            })}

            {[
              { x: 120, y: 28, label: "A" },
              { x: 40, y: 146, label: "B" },
              { x: 200, y: 146, label: "C" },
            ].map((node) => (
              <g key={node.label}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={14}
                  fill="var(--bg)"
                  stroke="var(--fg)"
                  strokeWidth={1.5}
                />
                <text
                  x={node.x}
                  y={node.y + 4.5}
                  textAnchor="middle"
                  fill="var(--fg)"
                  className="font-mono text-xs font-medium"
                >
                  {node.label}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
              Interactive triad balance
            </span>
            <span className="font-mono text-xs tabular-nums text-[var(--fg-muted)]">
              click any edge to flip sign
            </span>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-mono text-lg font-medium text-[var(--fg)]">
              {info.code} {info.name}
            </span>
            <span
              className="font-mono text-xs font-medium"
              style={{ color: info.balanced ? "var(--positive)" : "var(--negative)" }}
            >
              {info.status}
            </span>
          </div>

          <p className="text-sm leading-relaxed text-[var(--fg-secondary)]">
            {info.note}
          </p>

          <p className="font-mono text-xs tabular-nums text-[var(--fg-muted)]">
            edge product: {product > 0 ? "+1" : "-1"} &middot; positive ties:{" "}
            {positiveCount}/3
          </p>
        </div>
      </div>
    </div>
  );
}
