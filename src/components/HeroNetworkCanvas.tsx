"use client";

import { useEffect, useRef } from "react";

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

function wrap(v: number, size: number): number {
  return ((v % size) + size) % size;
}

function torusDelta(from: number, to: number, size: number): number {
  let d = (to - from) % size;
  if (d > size / 2) d -= size;
  else if (d < -size / 2) d += size;
  return d;
}

function forEachWrapOffset(
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  width: number,
  height: number,
  fn: (ox: number, oy: number) => void
) {
  const xNeg = maxX > width;
  const xPos = minX < 0;
  const yNeg = maxY > height;
  const yPos = minY < 0;
  fn(0, 0);
  if (yPos) fn(0, height);
  if (yNeg) fn(0, -height);
  if (xPos) {
    fn(width, 0);
    if (yPos) fn(width, height);
    if (yNeg) fn(width, -height);
  }
  if (xNeg) {
    fn(-width, 0);
    if (yPos) fn(-width, height);
    if (yNeg) fn(-width, -height);
  }
}

function torusWindow(dx: number, dy: number, width: number, height: number): number {
  const cx = Math.cos((Math.PI * dx) / width);
  const cy = Math.cos((Math.PI * dy) / height);
  return cx * cx * cy * cy;
}

function createGraph(width: number, height: number, seed: number): GraphState {
  const rng = mulberry32(seed);
  const isCompact = width < 640;
  const rawCount = Math.round((width * height) / 18500);
  const count = Math.max(22, Math.min(72, rawCount - (rawCount % 2)));
  const nodes: SimNode[] = [];

  for (let i = 0; i < count; i++) {
    const faction: 1 | -1 = i < count / 2 ? 1 : -1;
    const half = width / 2;
    nodes.push({
      x: (faction === 1 ? 0 : half) + rng() * half,
      y: rng() * height,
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
      const dx = torusDelta(nodes[i].x, nodes[j].x, width);
      const dy = torusDelta(nodes[i].y, nodes[j].y, height);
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
          vy: n.vy * 0.4 - 0.22,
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

function findNearestNode(
  nodes: SimNode[],
  x: number,
  y: number,
  radius: number,
  width: number,
  height: number
): number {
  let nearest = -1;
  let bestD2 = radius * radius;
  for (let i = 0; i < nodes.length; i++) {
    const dx = torusDelta(x, nodes[i].x, width);
    const dy = torusDelta(y, nodes[i].y, height);
    const d2 = dx * dx + dy * dy;
    if (d2 < bestD2) {
      bestD2 = d2;
      nearest = i;
    }
  }
  return nearest;
}

export function HeroNetworkCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const graphRef = useRef<GraphState | null>(null);
  const pointerRef = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    active: false,
    isTouch: false,
  });
  const hoveredRef = useRef<number>(-1);
  const ripplesRef = useRef<ClickRipple[]>([]);
  const reducedMotionRef = useRef(false);
  const flipsRef = useRef(0);
  const scrollVelRef = useRef(0);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    reducedMotionRef.current = !!prefersReduced;

    let width = 0;
    let height = 0;
    let docH = 420;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let tileH = Math.max(520, Math.min(840, Math.round(window.innerHeight)));
    let rafId = 0;
    let lastFrame = performance.now();
    let hidden = document.hidden;

    const createSlot = () => {
      const el = document.createElement("canvas");
      el.style.position = "absolute";
      el.style.left = "0";
      el.style.top = "0";
      el.style.width = "100%";
      el.style.display = "block";
      const tCtx = el.getContext("2d");
      if (!tCtx) return null;
      container.appendChild(el);
      return { el, ctx: tCtx, index: -1 };
    };

    const slot0 = createSlot();
    const slot1 = createSlot();
    if (!slot0 || !slot1) {
      container.replaceChildren();
      return;
    }
    const slots = [slot0, slot1];

    const syncLayout = () => {
      const nextW = Math.max(320, container.clientWidth);
      docH = Math.max(420, container.clientHeight);
      const widthChanged = Math.abs(nextW - width) > 2;

      if (!graphRef.current || widthChanged) {
        if (widthChanged && width > 0) {
          tileH = Math.max(520, Math.min(840, Math.round(window.innerHeight)));
        }
        width = nextW;
        height = tileH;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        const bw = Math.round(width * dpr);
        const bh = Math.round(height * dpr);

        for (const s of slots) {
          s.el.width = bw;
          s.el.height = bh;
          s.el.style.height = `${height}px`;
          s.index = -1;
        }

        if (graphRef.current) {
          graphRef.current = {
            ...graphRef.current,
            nodes: graphRef.current.nodes.map((n) => ({
              ...n,
              x: wrap(n.x, width),
              y: wrap(n.y, height),
            })),
          };
        } else {
          const g = createGraph(width, height, 20261223);
          graphRef.current = g;
          if (g.nodes[0]) {
            container.dataset.firstNode = `${Math.round(g.nodes[0].x)},${Math.round(g.nodes[0].y)}`;
          }
          container.dataset.flips = "0";
        }
      }
    };

    syncLayout();
    window.addEventListener("resize", syncLayout);
    const ro = new ResizeObserver(syncLayout);
    ro.observe(container);

    const onVisibilityChange = () => {
      hidden = document.hidden;
      if (!hidden) lastFrame = performance.now();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    lastScrollYRef.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastScrollYRef.current;
      lastScrollYRef.current = y;
      scrollVelRef.current = Math.max(-18, Math.min(18, scrollVelRef.current + dy * 0.18));
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const draw = () => {
      if (hidden) {
        rafId = requestAnimationFrame(draw);
        return;
      }
      const now = performance.now();
      const dt = Math.min(2, Math.max(0.25, (now - lastFrame) / 16.6667));
      lastFrame = now;
      const g = graphRef.current;
      if (g) {
        const firstTile = Math.max(0, Math.floor(window.scrollY / height));
        const secondTile = firstTile + 1;
        const primary = slots[firstTile & 1];
        const secondary = slots[secondTile & 1];
        if (primary.index !== firstTile) {
          primary.index = firstTile;
          primary.el.style.top = `${firstTile * height}px`;
          primary.el.style.display = "block";
        }
        const showSecondary = secondTile * height < docH;
        if (showSecondary) {
          if (secondary.index !== secondTile) {
            secondary.index = secondTile;
            secondary.el.style.top = `${secondTile * height}px`;
          }
          secondary.el.style.display = "block";
        } else {
          secondary.el.style.display = "none";
        }
        const ctx = primary.ctx;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalCompositeOperation = "source-over";

        const isDark = document.documentElement.classList.contains("dark");
        const posColor = isDark ? "52, 211, 153" : "21, 128, 61";
        const negColor = isDark ? "251, 113, 133" : "190, 18, 60";
        const nodePos = isDark ? "rgba(241,240,236,0.72)" : "rgba(18,18,17,0.68)";
        const nodeNeg = isDark ? "rgba(124,178,255,0.82)" : "rgba(29,78,216,0.75)";

        if (!reducedMotionRef.current) {
          const { nodes, edges } = g;
          // Gentle repulsion (smooth periodic torus distances)
          for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
              const dx = torusDelta(nodes[i].x, nodes[j].x, width);
              const dy = torusDelta(nodes[i].y, nodes[j].y, height);
              const d2 = dx * dx + dy * dy + 420;
              const f = (58 / d2) * torusWindow(dx, dy, width, height) * dt;
              const fx = dx * f;
              const fy = dy * f;
              nodes[i].vx -= fx;
              nodes[i].vy -= fy;
              nodes[j].vx += fx;
              nodes[j].vy += fy;
            }
          }
          // Edge springs (windowed so force vanishes smoothly at the torus antipodes)
          const isCompact = width < 640;
          for (const e of edges) {
            const u = nodes[e.a];
            const v = nodes[e.b];
            const dx = torusDelta(u.x, v.x, width);
            const dy = torusDelta(u.y, v.y, height);
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;
            const target = e.sign === 1 ? (isCompact ? 68 : 95) : (isCompact ? 120 : 175);
            const k = e.sign === 1 ? 0.0012 : 0.00042;
            const f = (dist - target) * k * torusWindow(dx, dy, width, height) * dt;
            const fx = (dx / dist) * f;
            const fy = (dy / dist) * f;
            u.vx += fx;
            u.vy += fy;
            v.vx -= fx;
            v.vy -= fy;
          }
          const ptr = pointerRef.current;
          const fieldR = isCompact ? 330 : 440;
          const sv = scrollVelRef.current;
          const hasScrollImpulse = Math.abs(sv) > 0.05;
          const ptrDamp = Math.pow(0.82, dt);
          ptr.vx *= ptrDamp;
          ptr.vy *= ptrDamp;
          const damp = Math.pow(0.88, dt);
          const scrollDamp = Math.pow(0.8, dt);
          const maxSpeed = 2.4;
          for (let i = 0; i < nodes.length; i++) {
            const n = nodes[i];

            // Slight continuous drift, wrapping through the portal edges.
            n.vx += (0.027 + Math.sin(now * 0.00028 + i * 0.73) * 0.0147) * dt;
            n.vy += (0.0123 + Math.cos(now * 0.00023 + i * 0.91) * 0.0147) * dt;

            let extVx = 0;
            let extVy = 0;

            if (hasScrollImpulse) {
              extVy -= sv * (0.045 + n.radius * 0.012);
              extVx += Math.sin(n.y * 0.018 + i) * sv * 0.014;
            }

            if (ptr.active) {
              const pdx = torusDelta(ptr.x, n.x, width);
              const pdy = torusDelta(ptr.y, n.y, height);
              const pd2 = pdx * pdx + pdy * pdy;
              if (pd2 < fieldR * fieldR && pd2 > 1) {
                const pd = Math.sqrt(pd2);
                const falloff = (1 - pd / fieldR) ** 2;
                extVx += (pdx / pd) * falloff * 0.5;
                extVy += (pdy / pd) * falloff * 0.5;
                extVx += ptr.vx * falloff * 0.14;
                extVy += ptr.vy * falloff * 0.14;
              }
            }

            const extMag = Math.hypot(extVx, extVy);
            if (extMag > 0) {
              const scaled = Math.log1p(extMag * 0.7) * 0.28 * dt;
              n.vx += (extVx / extMag) * scaled;
              n.vy += (extVy / extMag) * scaled;
            }

            n.vx *= damp;
            n.vy *= damp;
            const speed = Math.hypot(n.vx, n.vy);
            if (speed > maxSpeed) {
              n.vx = (n.vx / speed) * maxSpeed;
              n.vy = (n.vy / speed) * maxSpeed;
            }
            n.x = wrap(n.x + n.vx * dt, width);
            n.y = wrap(n.y + n.vy * dt, height);
          }
          if (hasScrollImpulse) {
            scrollVelRef.current *= scrollDamp;
          } else {
            scrollVelRef.current = 0;
          }
        }

        ctx.clearRect(0, 0, width, height);

        // Subtle balanced/unbalanced triangle wash
        for (const t of g.triangles) {
          const a = g.nodes[t.a];
          const b = g.nodes[t.b];
          const c = g.nodes[t.c];
          const abx = torusDelta(a.x, b.x, width);
          const aby = torusDelta(a.y, b.y, height);
          const acx = torusDelta(a.x, c.x, width);
          const acy = torusDelta(a.y, c.y, height);
          const bx = a.x + abx;
          const by = a.y + aby;
          const cx = a.x + acx;
          const cy = a.y + acy;
          const fade = Math.min(
            torusWindow(abx, aby, width, height),
            torusWindow(acx, acy, width, height),
            torusWindow(cx - bx, cy - by, width, height)
          );
          if (fade < 0.004) continue;
          const prod = g.edges[t.e1].sign * g.edges[t.e2].sign * g.edges[t.e3].sign;
          ctx.fillStyle =
            prod > 0
              ? `rgba(${posColor}, ${(isDark ? 0.032 : 0.038) * fade})`
              : `rgba(${negColor}, ${(isDark ? 0.052 : 0.055) * fade})`;
          forEachWrapOffset(
            Math.min(a.x, bx, cx),
            Math.max(a.x, bx, cx),
            Math.min(a.y, by, cy),
            Math.max(a.y, by, cy),
            width,
            height,
            (ox, oy) => {
              ctx.beginPath();
              ctx.moveTo(a.x + ox, a.y + oy);
              ctx.lineTo(bx + ox, by + oy);
              ctx.lineTo(cx + ox, cy + oy);
              ctx.closePath();
              ctx.fill();
            }
          );
        }

        // Edges (brighten incident edges of hovered node), drawn across portal seams
        const hovered = hoveredRef.current;
        for (const e of g.edges) {
          const a = g.nodes[e.a];
          const b = g.nodes[e.b];
          const dx = torusDelta(a.x, b.x, width);
          const dy = torusDelta(a.y, b.y, height);
          const fade = torusWindow(dx, dy, width, height);
          if (fade < 0.004) continue;
          const bx = a.x + dx;
          const by = a.y + dy;
          const isIncident = hovered >= 0 && (e.a === hovered || e.b === hovered);
          if (e.sign === 1) {
            ctx.setLineDash([]);
            ctx.strokeStyle = `rgba(${posColor}, ${(isIncident ? 0.85 : isDark ? 0.28 : 0.26) * fade})`;
          } else {
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = `rgba(${negColor}, ${(isIncident ? 0.85 : isDark ? 0.28 : 0.28) * fade})`;
          }
          ctx.lineWidth = isIncident ? 1.8 : 1;
          forEachWrapOffset(
            Math.min(a.x, bx),
            Math.max(a.x, bx),
            Math.min(a.y, by),
            Math.max(a.y, by),
            width,
            height,
            (ox, oy) => {
              ctx.beginPath();
              ctx.moveTo(a.x + ox, a.y + oy);
              ctx.lineTo(bx + ox, by + oy);
              ctx.stroke();
            }
          );
        }
        ctx.setLineDash([]);

        // Pointer tethers to nearby nodes
        const ptr = pointerRef.current;
        if (ptr.active) {
          const accent = isDark ? "124, 178, 255" : "29, 78, 216";
          for (const n of g.nodes) {
            const dx = torusDelta(ptr.x, n.x, width);
            const dy = torusDelta(ptr.y, n.y, height);
            const d = Math.hypot(dx, dy);
            if (d < 290) {
              ctx.beginPath();
              ctx.moveTo(ptr.x, ptr.y);
              ctx.lineTo(ptr.x + dx, ptr.y + dy);
              ctx.strokeStyle = `rgba(${accent}, ${(1 - d / 290) * 0.32})`;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }
        }

        // Click ripples
        if (ripplesRef.current.length > 0) {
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
        }

        // Nodes (split across portal seams)
        for (let i = 0; i < g.nodes.length; i++) {
          const n = g.nodes[i];
          const isHovered = i === hovered;
          const reach = n.radius + 10;
          forEachWrapOffset(
            n.x - reach,
            n.x + reach,
            n.y - reach,
            n.y + reach,
            width,
            height,
            (ox, oy) => {
              const nx = n.x + ox;
              const ny = n.y + oy;
              if (isHovered) {
                ctx.beginPath();
                ctx.arc(nx, ny, n.radius + 7, 0, Math.PI * 2);
                ctx.strokeStyle = isDark
                  ? "rgba(241,240,236,0.55)"
                  : "rgba(18,18,17,0.45)";
                ctx.lineWidth = 1.25;
                ctx.stroke();
              }
              ctx.beginPath();
              ctx.arc(nx, ny, isHovered ? n.radius + 1.5 : n.radius, 0, Math.PI * 2);
              ctx.fillStyle = n.faction === 1 ? nodePos : nodeNeg;
              ctx.fill();
            }
          );
        }

        if (showSecondary) {
          secondary.ctx.setTransform(1, 0, 0, 1, 0, 0);
          secondary.ctx.globalCompositeOperation = "copy";
          secondary.ctx.drawImage(primary.el, 0, 0);
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    const isBackgroundTarget = (target: EventTarget | null) =>
      !(target instanceof Element) ||
      !target.closest(".card, a, button, input, select, textarea, header, footer");

    const updatePointer = (e: PointerEvent, reset: boolean) => {
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = wrap(e.clientY - rect.top, height);
      const ptr = pointerRef.current;
      const isTouch = e.pointerType !== "mouse";
      if (reset || !ptr.active) {
        ptr.vx = 0;
        ptr.vy = 0;
      } else {
        ptr.vx = ptr.vx * 0.5 + torusDelta(ptr.x, x, width) * 0.5;
        ptr.vy = ptr.vy * 0.5 + torusDelta(ptr.y, y, height) * 0.5;
      }
      ptr.x = x;
      ptr.y = y;
      ptr.active = true;
      ptr.isTouch = isTouch;
      const g = graphRef.current;
      hoveredRef.current =
        !isTouch && g && isBackgroundTarget(e.target)
          ? findNearestNode(g.nodes, x, y, 80, width, height)
          : -1;
    };

    const endPointer = (e: PointerEvent | null, force: boolean) => {
      const ptr = pointerRef.current;
      if (force || (e && e.pointerType !== "mouse")) {
        ptr.active = false;
        ptr.vx = 0;
        ptr.vy = 0;
        hoveredRef.current = -1;
      }
    };

    const onPointerMove = (e: PointerEvent) => updatePointer(e, false);
    const onPointerDown = (e: PointerEvent) => updatePointer(e, true);
    const onPointerUp = (e: PointerEvent) => endPointer(e, false);
    const onPointerCancel = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      endPointer(e, true);
    };
    const onLeave = () => endPointer(null, true);

    const updateTouch = (e: TouchEvent, reset: boolean) => {
      const touch = e.touches[0];
      if (!touch) return;
      const rect = container.getBoundingClientRect();
      const x = touch.clientX - rect.left;
      const y = wrap(touch.clientY - rect.top, height);
      const ptr = pointerRef.current;
      if (reset || !ptr.active) {
        ptr.vx = 0;
        ptr.vy = 0;
      } else {
        ptr.vx = ptr.vx * 0.5 + torusDelta(ptr.x, x, width) * 0.5;
        ptr.vy = ptr.vy * 0.5 + torusDelta(ptr.y, y, height) * 0.5;
      }
      ptr.x = x;
      ptr.y = y;
      ptr.active = true;
      ptr.isTouch = true;
    };

    const onTouchStart = (e: TouchEvent) => updateTouch(e, true);
    const onTouchMove = (e: TouchEvent) => updateTouch(e, false);
    const onTouchEnd = () => {
      const ptr = pointerRef.current;
      ptr.active = false;
      hoveredRef.current = -1;
    };

    const onClick = (e: MouseEvent) => {
      const g = graphRef.current;
      if (!g || !isBackgroundTarget(e.target)) return;
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = wrap(e.clientY - rect.top, height);
      const nearest = findNearestNode(g.nodes, x, y, 88, width, height);
      if (nearest < 0) return;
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
      flipsRef.current += 1;
      container.dataset.flips = String(flipsRef.current);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerCancel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    window.addEventListener("blur", onLeave);
    document.documentElement.addEventListener("mouseleave", onLeave);
    window.addEventListener("click", onClick);

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", syncLayout);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerCancel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      window.removeEventListener("blur", onLeave);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("click", onClick);
      container.replaceChildren();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    />
  );
}
