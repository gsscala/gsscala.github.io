"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";

interface SimNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  faction: 1 | -1;
  radius: number;
}

interface SimEdge {
  a: number;
  b: number;
  sign: 1 | -1;
  noise: boolean;
}

interface SimTriangle {
  a: number;
  b: number;
  c: number;
  e1: number;
  e2: number;
  e3: number;
}

interface ClickRipple {
  x: number;
  y: number;
  start: number;
  color: string;
}

interface GraphState {
  nodes: SimNode[];
  edges: SimEdge[];
  triangles: SimTriangle[];
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createGraph(width: number, height: number, seed: number): GraphState {
  const rng = mulberry32(seed);
  const isCompact = width < 640;
  const count = isCompact ? 22 : 44;
  const nodes: SimNode[] = [];

  for (let i = 0; i < count; i++) {
    const faction: 1 | -1 = i < count / 2 ? 1 : -1;
    const angle = rng() * Math.PI * 2;
    const spread = 0.14 + rng() * 0.18;
    const cx = isCompact
      ? width * (faction === 1 ? 0.25 : 0.75)
      : faction === 1
        ? width * 0.19
        : width * 0.81;
    const cy = height * (0.28 + rng() * 0.44);
    nodes.push({
      x: Math.max(70, Math.min(width - 70, cx + Math.cos(angle) * width * spread * 0.48)),
      y: Math.max(70, Math.min(height - 90, cy + Math.sin(angle) * height * spread * 0.68)),
      vx: (rng() - 0.5) * 0.22,
      vy: (rng() - 0.5) * 0.22,
      faction,
      radius: isCompact ? 2.1 + rng() * 1.4 : 2.6 + rng() * 2.0,
    });
  }

  const edges: SimEdge[] = [];
  const edgeMap = new Map<string, number>();

  const addEdge = (a: number, b: number) => {
    if (a === b) return;
    const u = Math.min(a, b);
    const v = Math.max(a, b);
    const key = `${u}:${v}`;
    if (edgeMap.has(key)) return;
    const same = nodes[u].faction === nodes[v].faction;
    const noise = rng() < 0.09; // ~9% frustration edges
    const sign: 1 | -1 = noise ? (same ? -1 : 1) : same ? 1 : -1;
    edgeMap.set(key, edges.length);
    edges.push({ a: u, b: v, sign, noise });
  };

  for (let i = 0; i < count; i++) {
    const dists: { idx: number; d: number }[] = [];
    for (let j = 0; j < count; j++) {
      if (i === j) continue;
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      dists.push({ idx: j, d: dx * dx + dy * dy });
    }
    dists.sort((p, q) => p.d - q.d);
    const degree = 3 + (rng() > 0.62 ? 1 : 0);
    for (let k = 0; k < degree; k++) {
      addEdge(i, dists[k].idx);
    }
    // Sparse long-range bridges for cross-faction tension
    if (rng() < 0.25) {
      const target = Math.floor(rng() * count);
      addEdge(i, target);
    }
  }

  const triangles: SimTriangle[] = [];
  for (let i = 0; i < count; i++) {
    for (let j = i + 1; j < count; j++) {
      const e1 = edgeMap.get(`${i}:${j}`);
      if (e1 === undefined) continue;
      for (let k = j + 1; k < count; k++) {
        const e2 = edgeMap.get(`${j}:${k}`);
        const e3 = edgeMap.get(`${i}:${k}`);
        if (e2 !== undefined && e3 !== undefined) {
          triangles.push({ a: i, b: j, c: k, e1, e2, e3 });
        }
      }
    }
  }

  return { nodes, edges, triangles };
}

function flipNodePolarity(g: GraphState, nodeIndex: number): GraphState {
  const nodes = g.nodes.map((n, i) =>
    i === nodeIndex
      ? {
          ...n,
          faction: (n.faction === 1 ? -1 : 1) as 1 | -1,
          vx: n.vx * 0.4,
          vy: n.vy * 0.4 - 0.6,
        }
      : n
  );
  const edges = g.edges.map((edge) => {
    if (edge.a !== nodeIndex && edge.b !== nodeIndex) return edge;
    const same = nodes[edge.a].faction === nodes[edge.b].faction;
    return { ...edge, sign: (edge.noise ? (same ? -1 : 1) : same ? 1 : -1) as 1 | -1 };
  });
  return { nodes, edges, triangles: g.triangles };
}

function findNearestNode(nodes: SimNode[], x: number, y: number, radius: number): number {
  let nearest = -1;
  let bestD2 = radius * radius;
  for (let i = 0; i < nodes.length; i++) {
    const dx = nodes[i].x - x;
    const dy = nodes[i].y - y;
    const d2 = dx * dx + dy * dy;
    if (d2 < bestD2) {
      bestD2 = d2;
      nearest = i;
    }
  }
  return nearest;
}

function computeStats(g: GraphState) {
  let balanced = 0;
  for (const t of g.triangles) {
    const prod = g.edges[t.e1].sign * g.edges[t.e2].sign * g.edges[t.e3].sign;
    if (prod > 0) balanced++;
  }
  const pct = g.triangles.length
    ? Math.round((balanced / g.triangles.length) * 1000) / 10
    : 100;
  return {
    n: g.nodes.length,
    e: g.edges.length,
    t: g.triangles.length,
    balancedPct: pct,
  };
}

export function HeroNetworkCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const graphRef = useRef<GraphState | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const hoveredRef = useRef<number>(-1);
  const ripplesRef = useRef<ClickRipple[]>([]);
  const pausedRef = useRef(false);
  const [paused, setPaused] = useState(false);
  const [stats, setStats] = useState({
    n: 44,
    e: 108,
    t: 38,
    balancedPct: 80.0,
    flips: 0,
  });

  const resetGraph = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const g = createGraph(rect.width || 1200, rect.height || 680, 20261223);
    graphRef.current = g;
    ripplesRef.current = [];
    hoveredRef.current = -1;
    setStats({ ...computeStats(g), flips: 0 });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      pausedRef.current = true;
    }

    let width = 1200;
    let height = 680;
    let rafId = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(320, rect.width);
      height = Math.max(420, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!graphRef.current) {
        const g = createGraph(width, height, 20261223);
        graphRef.current = g;
        if (g.nodes[0]) {
          canvas.dataset.firstNode = `${Math.round(g.nodes[0].x)},${Math.round(g.nodes[0].y)}`;
        }
        setStats({ ...computeStats(g), flips: 0 });
      }
    };

    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      const g = graphRef.current;
      if (g) {
        const isDark = document.documentElement.classList.contains("dark");
        const posColor = isDark ? "52, 211, 153" : "21, 128, 61";
        const negColor = isDark ? "251, 113, 133" : "190, 18, 60";
        const nodePos = isDark ? "rgba(241,240,236,0.72)" : "rgba(18,18,17,0.68)";
        const nodeNeg = isDark ? "rgba(124,178,255,0.82)" : "rgba(29,78,216,0.75)";

        if (!pausedRef.current) {
          const { nodes, edges } = g;
          // Gentle repulsion (prevents clumping without pushing to edges)
          for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
              const dx = nodes[j].x - nodes[i].x;
              const dy = nodes[j].y - nodes[i].y;
              const d2 = dx * dx + dy * dy + 420;
              if (d2 > 34000) continue;
              const f = 58 / d2;
              const fx = dx * f;
              const fy = dy * f;
              nodes[i].vx -= fx;
              nodes[i].vy -= fy;
              nodes[j].vx += fx;
              nodes[j].vy += fy;
            }
          }
          // Edge springs
          for (const e of edges) {
            const u = nodes[e.a];
            const v = nodes[e.b];
            const dx = v.x - u.x;
            const dy = v.y - u.y;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;
            const target = e.sign === 1 ? 92 : 195;
            const k = e.sign === 1 ? 0.0012 : 0.00042;
            const f = (dist - target) * k;
            const fx = (dx / dist) * f;
            const fy = (dy / dist) * f;
            u.vx += fx;
            u.vy += fy;
            v.vx -= fx;
            v.vy -= fy;
          }
          // Soft faction wells + soft wall cushion + damping + pointer influence
          const ptr = pointerRef.current;
          const isCompact = width < 640;
          const margin = isCompact ? 34 : 76;
          for (const n of nodes) {
            const cx = n.faction === 1 ? width * 0.17 : width * 0.83;
            const cy = height * 0.49;
            n.vx += (cx - n.x) * 0.0011;
            n.vy += (cy - n.y) * 0.00085;

            if (n.x < margin) n.vx += (margin - n.x) * 0.004;
            if (n.x > width - margin) n.vx -= (n.x - (width - margin)) * 0.004;
            if (n.y < margin) n.vy += (margin - n.y) * 0.004;
            if (n.y > height - margin - 26) n.vy -= (n.y - (height - margin - 26)) * 0.004;

            if (ptr.active) {
              const pdx = n.x - ptr.x;
              const pdy = n.y - ptr.y;
              const pd2 = pdx * pdx + pdy * pdy;
              if (pd2 < 22500 && pd2 > 1) {
                const pd = Math.sqrt(pd2);
                const push = (1 - pd / 150) * 0.24;
                n.vx += (pdx / pd) * push;
                n.vy += (pdy / pd) * push;
              }
            }

            n.vx *= 0.91;
            n.vy *= 0.91;
            n.x += n.vx;
            n.y += n.vy;
          }
        }

        ctx.clearRect(0, 0, width, height);

        // Subtle balanced/unbalanced triangle wash
        for (const t of g.triangles) {
          const a = g.nodes[t.a];
          const b = g.nodes[t.b];
          const c = g.nodes[t.c];
          const prod = g.edges[t.e1].sign * g.edges[t.e2].sign * g.edges[t.e3].sign;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.lineTo(c.x, c.y);
          ctx.closePath();
          ctx.fillStyle =
            prod > 0
              ? `rgba(${posColor}, ${isDark ? 0.032 : 0.038})`
              : `rgba(${negColor}, ${isDark ? 0.052 : 0.055})`;
          ctx.fill();
        }

        // Edges (brighten incident edges of hovered node)
        const hovered = hoveredRef.current;
        for (const e of g.edges) {
          const a = g.nodes[e.a];
          const b = g.nodes[e.b];
          const isIncident = hovered >= 0 && (e.a === hovered || e.b === hovered);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          if (e.sign === 1) {
            ctx.setLineDash([]);
            ctx.strokeStyle = `rgba(${posColor}, ${isIncident ? 0.85 : isDark ? 0.28 : 0.26})`;
          } else {
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = `rgba(${negColor}, ${isIncident ? 0.85 : isDark ? 0.28 : 0.28})`;
          }
          ctx.lineWidth = isIncident ? 1.8 : 1;
          ctx.stroke();
        }
        ctx.setLineDash([]);

        // Click ripples
        const now = performance.now();
        ripplesRef.current = ripplesRef.current.filter((r) => now - r.start < 600);
        for (const r of ripplesRef.current) {
          const t = (now - r.start) / 600;
          const radius = 6 + t * 44;
          ctx.beginPath();
          ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${r.color}, ${(1 - t) * 0.85})`;
          ctx.lineWidth = 1.6 * (1 - t * 0.5);
          ctx.stroke();
        }

        // Nodes
        for (let i = 0; i < g.nodes.length; i++) {
          const n = g.nodes[i];
          const isHovered = i === hovered;
          if (isHovered) {
            ctx.beginPath();
            ctx.arc(n.x, n.y, n.radius + 7, 0, Math.PI * 2);
            ctx.strokeStyle = isDark
              ? "rgba(241,240,236,0.55)"
              : "rgba(18,18,17,0.45)";
            ctx.lineWidth = 1.25;
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.arc(n.x, n.y, isHovered ? n.radius + 1.5 : n.radius, 0, Math.PI * 2);
          ctx.fillStyle = n.faction === 1 ? nodePos : nodeNeg;
          ctx.fill();
        }

        if (g.nodes[0]) {
          canvas.dataset.firstNode = `${Math.round(g.nodes[0].x)},${Math.round(g.nodes[0].y)}`;
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  function handleCanvasClick(e: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    const g = graphRef.current;
    if (!canvas || !g) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const nearest = findNearestNode(g.nodes, x, y, 44);
    if (nearest >= 0) {
      const next = flipNodePolarity(g, nearest);
      graphRef.current = next;
      const flipped = next.nodes[nearest];
      const isDark = document.documentElement.classList.contains("dark");
      ripplesRef.current.push({
        x: flipped.x,
        y: flipped.y,
        start: performance.now(),
        color:
          flipped.faction === 1
            ? isDark
              ? "52, 211, 153"
              : "21, 128, 61"
            : isDark
              ? "124, 178, 255"
              : "29, 78, 216",
      });
      const updated = computeStats(next);
      setStats((prev) => ({ ...updated, flips: prev.flips + 1 }));
    }
  }

  return (
    <>
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          pointerRef.current = { x, y, active: true };
          const g = graphRef.current;
          const hit = g ? findNearestNode(g.nodes, x, y, 40) : -1;
          hoveredRef.current = hit;
          e.currentTarget.style.cursor = hit >= 0 ? "pointer" : "crosshair";
        }}
        onMouseLeave={(e) => {
          pointerRef.current.active = false;
          hoveredRef.current = -1;
          e.currentTarget.style.cursor = "crosshair";
        }}
        aria-label="Interactive signed network physics canvas. Click near a node to flip its polarity."
        className="absolute inset-0 h-full w-full cursor-crosshair"
      />

      {/* Soft center vignette so editorial typography stays razor-sharp */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 66% at 50% 48%, color-mix(in srgb, var(--bg) 93%, transparent) 0%, color-mix(in srgb, var(--bg) 62%, transparent) 64%, transparent 100%)",
        }}
        aria-hidden="true"
      />

      {/* Bottom HUD telemetry strip */}
      <div className="absolute right-4 bottom-4 left-4 z-10 mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-2 sm:right-8 sm:bottom-5 sm:left-8">
        <div
          data-hud="network"
          data-flips={stats.flips}
          data-balanced={stats.balancedPct.toFixed(1)}
          className="pointer-events-none inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded border border-[var(--border)] bg-[var(--bg)]/80 px-2.5 py-1 font-mono text-[10.5px] tabular-nums text-[var(--fg-muted)] backdrop-blur-sm"
        >
          <span>
            N=<strong className="text-[var(--fg)]">{stats.n}</strong>
          </span>
          <span>
            E=<strong className="text-[var(--fg)]">{stats.e}</strong>
          </span>
          <span>
            BAL=<strong className="text-[var(--positive)]">{stats.balancedPct.toFixed(1)}%</strong>
          </span>
          {stats.flips > 0 && (
            <span>
              FLIPS=<strong className="text-[var(--accent)]">{stats.flips}</strong>
            </span>
          )}
          <span className="hidden sm:inline text-[var(--fg-muted)]">
            click any node to flip polarity
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              pausedRef.current = !pausedRef.current;
              setPaused(pausedRef.current);
            }}
            aria-label={paused ? "Resume simulation" : "Pause simulation"}
            className="inline-flex h-7 items-center gap-1 rounded border border-[var(--border)] bg-[var(--bg)]/80 px-2 font-mono text-[10.5px] text-[var(--fg-muted)] backdrop-blur-sm transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg)] cursor-pointer"
          >
            {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            <span className="hidden sm:inline">{paused ? "Play" : "Pause"}</span>
          </button>
          <button
            type="button"
            onClick={resetGraph}
            aria-label="Reset network simulation"
            className="inline-flex h-7 items-center gap-1 rounded border border-[var(--border)] bg-[var(--bg)]/80 px-2 font-mono text-[10.5px] text-[var(--fg-muted)] backdrop-blur-sm transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg)] cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>
    </>
  );
}
