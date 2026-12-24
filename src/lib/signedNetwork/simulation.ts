export interface SimNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  faction: 1 | -1;
  radius: number;
}

export interface SimEdge {
  a: number;
  b: number;
  sign: 1 | -1;
  noise: boolean;
}

export interface SimTriangle {
  a: number;
  b: number;
  c: number;
  e1: number;
  e2: number;
  e3: number;
}

export interface ClickRipple {
  x: number;
  y: number;
  start: number;
  color: string;
}

export interface PointerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  active: boolean;
  isTouch: boolean;
}

export interface GraphState {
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

export function wrap(v: number, size: number): number {
  return ((v % size) + size) % size;
}

export function torusDelta(from: number, to: number, size: number): number {
  let d = (to - from) % size;
  if (d > size / 2) d -= size;
  else if (d < -size / 2) d += size;
  return d;
}

export function torusWindow(
  dx: number,
  dy: number,
  width: number,
  height: number
): number {
  const cx = Math.cos((Math.PI * dx) / width);
  const cy = Math.cos((Math.PI * dy) / height);
  return cx * cx * cy * cy;
}

export function forEachWrapOffset(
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

export function createGraph(
  width: number,
  height: number,
  seed: number
): GraphState {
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
    if (rng() < 0.25) {
      addEdge(i, Math.floor(rng() * count));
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

export function wrapGraph(
  g: GraphState,
  width: number,
  height: number
): GraphState {
  return {
    ...g,
    nodes: g.nodes.map((n) => ({
      ...n,
      x: wrap(n.x, width),
      y: wrap(n.y, height),
    })),
  };
}

export function flipNodePolarity(g: GraphState, nodeIndex: number): GraphState {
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
    return {
      ...edge,
      sign: (edge.noise ? (same ? -1 : 1) : same ? 1 : -1) as 1 | -1,
    };
  });
  return { nodes, edges, triangles: g.triangles };
}

export function findNearestNode(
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

export function stepGraph(
  g: GraphState,
  width: number,
  height: number,
  dt: number,
  now: number,
  ptr: PointerState,
  scrollVel: number
): number {
  const { nodes, edges } = g;
  const isCompact = width < 640;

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
  const posTarget = isCompact ? 68 : 95;
  const negTarget = isCompact ? 120 : 175;
  for (let ei = 0; ei < edges.length; ei++) {
    const e = edges[ei];
    const u = nodes[e.a];
    const v = nodes[e.b];
    const dx = torusDelta(u.x, v.x, width);
    const dy = torusDelta(u.y, v.y, height);
    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
    const target = e.sign === 1 ? posTarget : negTarget;
    const k = e.sign === 1 ? 0.0012 : 0.00042;
    const f = (dist - target) * k * torusWindow(dx, dy, width, height) * dt;
    const fx = (dx / dist) * f;
    const fy = (dy / dist) * f;
    u.vx += fx;
    u.vy += fy;
    v.vx -= fx;
    v.vy -= fy;
  }

  const fieldR = isCompact ? 330 : 440;
  const fieldR2 = fieldR * fieldR;
  const hasScrollImpulse = Math.abs(scrollVel) > 0.05;
  const ptrDamp = Math.pow(0.82, dt);
  ptr.vx *= ptrDamp;
  ptr.vy *= ptrDamp;
  const damp = Math.pow(0.88, dt);
  const maxSpeed = 2.4;

  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];

    // Slight continuous drift, wrapping through the portal edges.
    n.vx += (0.027 + Math.sin(now * 0.00028 + i * 0.73) * 0.0147) * dt;
    n.vy += (0.0123 + Math.cos(now * 0.00023 + i * 0.91) * 0.0147) * dt;

    let extVx = 0;
    let extVy = 0;

    if (hasScrollImpulse) {
      extVy -= scrollVel * (0.045 + n.radius * 0.012);
      extVx += Math.sin(n.y * 0.018 + i) * scrollVel * 0.014;
    }

    if (ptr.active) {
      const pdx = torusDelta(ptr.x, n.x, width);
      const pdy = torusDelta(ptr.y, n.y, height);
      const pd2 = pdx * pdx + pdy * pdy;
      if (pd2 < fieldR2 && pd2 > 1) {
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

  return hasScrollImpulse ? scrollVel * Math.pow(0.8, dt) : 0;
}
