import {
  type ClickRipple,
  forEachWrapOffset,
  type GraphState,
  type PointerState,
  torusDelta,
  torusWindow,
} from "./simulation";

const DARK_PALETTE = {
  triPos: ["rgba(52, 211, 153, 0.015)", "rgba(52, 211, 153, 0.032)"],
  triNeg: ["rgba(251, 113, 133, 0.024)", "rgba(251, 113, 133, 0.052)"],
  edgePos: [
    "rgba(52, 211, 153, 0.07)",
    "rgba(52, 211, 153, 0.14)",
    "rgba(52, 211, 153, 0.21)",
    "rgba(52, 211, 153, 0.28)",
  ],
  edgeNeg: [
    "rgba(251, 113, 133, 0.07)",
    "rgba(251, 113, 133, 0.14)",
    "rgba(251, 113, 133, 0.21)",
    "rgba(251, 113, 133, 0.28)",
  ],
  edgePosHot: "rgba(52, 211, 153, 0.85)",
  edgeNegHot: "rgba(251, 113, 133, 0.85)",
  tether: [
    "rgba(124, 178, 255, 0.08)",
    "rgba(124, 178, 255, 0.16)",
    "rgba(124, 178, 255, 0.24)",
    "rgba(124, 178, 255, 0.32)",
  ],
  nodePos: "rgba(241, 240, 236, 0.72)",
  nodeNeg: "rgba(124, 178, 255, 0.82)",
  hoverRing: "rgba(241, 240, 236, 0.55)",
};

const LIGHT_PALETTE = {
  triPos: ["rgba(21, 128, 61, 0.017)", "rgba(21, 128, 61, 0.038)"],
  triNeg: ["rgba(190, 18, 60, 0.025)", "rgba(190, 18, 60, 0.055)"],
  edgePos: [
    "rgba(21, 128, 61, 0.065)",
    "rgba(21, 128, 61, 0.13)",
    "rgba(21, 128, 61, 0.195)",
    "rgba(21, 128, 61, 0.26)",
  ],
  edgeNeg: [
    "rgba(190, 18, 60, 0.07)",
    "rgba(190, 18, 60, 0.14)",
    "rgba(190, 18, 60, 0.21)",
    "rgba(190, 18, 60, 0.28)",
  ],
  edgePosHot: "rgba(21, 128, 61, 0.85)",
  edgeNegHot: "rgba(190, 18, 60, 0.85)",
  tether: [
    "rgba(29, 78, 216, 0.08)",
    "rgba(29, 78, 216, 0.16)",
    "rgba(29, 78, 216, 0.24)",
    "rgba(29, 78, 216, 0.32)",
  ],
  nodePos: "rgba(18, 18, 17, 0.68)",
  nodeNeg: "rgba(29, 78, 216, 0.75)",
  hoverRing: "rgba(18, 18, 17, 0.45)",
};

const DASH_PATTERN = [4, 4];
const NO_DASH: number[] = [];

export function renderGraph(
  ctx: CanvasRenderingContext2D,
  g: GraphState,
  width: number,
  height: number,
  dpr: number,
  isDark: boolean,
  hovered: number,
  ptr: PointerState,
  ripples: ClickRipple[],
  now: number
) {
  const pal = isDark ? DARK_PALETTE : LIGHT_PALETTE;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(0, 0, width, height);

  // Triangles: 4 batched fill calls (2 signs x 2 opacity buckets)
  for (let signIdx = 0; signIdx < 2; signIdx++) {
    const wantPos = signIdx === 0;
    const colors = wantPos ? pal.triPos : pal.triNeg;
    for (let b = 0; b < 2; b++) {
      ctx.beginPath();
      let any = false;
      for (let ti = 0; ti < g.triangles.length; ti++) {
        const t = g.triangles[ti];
        const prod = g.edges[t.e1].sign * g.edges[t.e2].sign * g.edges[t.e3].sign;
        if ((prod > 0) !== wantPos) continue;
        const na = g.nodes[t.a];
        const nb = g.nodes[t.b];
        const nc = g.nodes[t.c];
        const abx = torusDelta(na.x, nb.x, width);
        const aby = torusDelta(na.y, nb.y, height);
        const acx = torusDelta(na.x, nc.x, width);
        const acy = torusDelta(na.y, nc.y, height);
        const bx = na.x + abx;
        const by = na.y + aby;
        const cx = na.x + acx;
        const cy = na.y + acy;
        const fade = Math.min(
          torusWindow(abx, aby, width, height),
          torusWindow(acx, acy, width, height),
          torusWindow(cx - bx, cy - by, width, height)
        );
        if (fade < 0.05) continue;
        const bucket = fade < 0.55 ? 0 : 1;
        if (bucket !== b) continue;
        any = true;
        forEachWrapOffset(
          Math.min(na.x, bx, cx),
          Math.max(na.x, bx, cx),
          Math.min(na.y, by, cy),
          Math.max(na.y, by, cy),
          width,
          height,
          (ox, oy) => {
            ctx.moveTo(na.x + ox, na.y + oy);
            ctx.lineTo(bx + ox, by + oy);
            ctx.lineTo(cx + ox, cy + oy);
            ctx.closePath();
          }
        );
      }
      if (any) {
        ctx.fillStyle = colors[b];
        ctx.fill();
      }
    }
  }

  // Edges: 4 opacity buckets per sign, setLineDash called only twice
  ctx.lineWidth = 1;
  for (let signIdx = 0; signIdx < 2; signIdx++) {
    const wantPos = signIdx === 0;
    const colors = wantPos ? pal.edgePos : pal.edgeNeg;
    ctx.setLineDash(wantPos ? NO_DASH : DASH_PATTERN);
    for (let b = 0; b < 4; b++) {
      ctx.beginPath();
      let any = false;
      for (let ei = 0; ei < g.edges.length; ei++) {
        const e = g.edges[ei];
        if ((e.sign === 1) !== wantPos) continue;
        if (hovered >= 0 && (e.a === hovered || e.b === hovered)) continue;
        const na = g.nodes[e.a];
        const nb = g.nodes[e.b];
        const dx = torusDelta(na.x, nb.x, width);
        const dy = torusDelta(na.y, nb.y, height);
        const fade = torusWindow(dx, dy, width, height);
        if (fade < 0.04) continue;
        const bucket = Math.min(3, (fade * 4) | 0);
        if (bucket !== b) continue;
        const bx = na.x + dx;
        const by = na.y + dy;
        any = true;
        forEachWrapOffset(
          Math.min(na.x, bx),
          Math.max(na.x, bx),
          Math.min(na.y, by),
          Math.max(na.y, by),
          width,
          height,
          (ox, oy) => {
            ctx.moveTo(na.x + ox, na.y + oy);
            ctx.lineTo(bx + ox, by + oy);
          }
        );
      }
      if (any) {
        ctx.strokeStyle = colors[b];
        ctx.stroke();
      }
    }
  }

  // Hovered node incident edges (up to 2 batched calls)
  if (hovered >= 0) {
    ctx.lineWidth = 1.8;
    for (let signIdx = 0; signIdx < 2; signIdx++) {
      const wantPos = signIdx === 0;
      ctx.setLineDash(wantPos ? NO_DASH : DASH_PATTERN);
      ctx.beginPath();
      let any = false;
      for (let ei = 0; ei < g.edges.length; ei++) {
        const e = g.edges[ei];
        if ((e.sign === 1) !== wantPos) continue;
        if (e.a !== hovered && e.b !== hovered) continue;
        const na = g.nodes[e.a];
        const nb = g.nodes[e.b];
        const dx = torusDelta(na.x, nb.x, width);
        const dy = torusDelta(na.y, nb.y, height);
        if (torusWindow(dx, dy, width, height) < 0.04) continue;
        const bx = na.x + dx;
        const by = na.y + dy;
        any = true;
        forEachWrapOffset(
          Math.min(na.x, bx),
          Math.max(na.x, bx),
          Math.min(na.y, by),
          Math.max(na.y, by),
          width,
          height,
          (ox, oy) => {
            ctx.moveTo(na.x + ox, na.y + oy);
            ctx.lineTo(bx + ox, by + oy);
          }
        );
      }
      if (any) {
        ctx.strokeStyle = wantPos ? pal.edgePosHot : pal.edgeNegHot;
        ctx.stroke();
      }
    }
  }
  ctx.setLineDash(NO_DASH);

  // Pointer tethers (4 batched calls, wrapped across portal seams)
  if (ptr.active) {
    ctx.lineWidth = 1;
    for (let b = 0; b < 4; b++) {
      ctx.beginPath();
      let any = false;
      for (let ni = 0; ni < g.nodes.length; ni++) {
        const n = g.nodes[ni];
        const dx = torusDelta(ptr.x, n.x, width);
        const dy = torusDelta(ptr.y, n.y, height);
        const d = Math.hypot(dx, dy);
        if (d >= 290) continue;
        const bucket = Math.min(3, ((1 - d / 290) * 4) | 0);
        if (bucket !== b) continue;
        const nx = ptr.x + dx;
        const ny = ptr.y + dy;
        any = true;
        forEachWrapOffset(
          Math.min(ptr.x, nx),
          Math.max(ptr.x, nx),
          Math.min(ptr.y, ny),
          Math.max(ptr.y, ny),
          width,
          height,
          (ox, oy) => {
            ctx.moveTo(ptr.x + ox, ptr.y + oy);
            ctx.lineTo(nx + ox, ny + oy);
          }
        );
      }
      if (any) {
        ctx.strokeStyle = pal.tether[b];
        ctx.stroke();
      }
    }
  }

  // Click ripples (wrapped across portal seams)
  if (ripples.length > 0) {
    for (let ri = 0; ri < ripples.length; ri++) {
      const r = ripples[ri];
      const rt = (now - r.start) / 600;
      const radius = 6 + rt * 44;
      ctx.beginPath();
      forEachWrapOffset(
        r.x - radius - 2,
        r.x + radius + 2,
        r.y - radius - 2,
        r.y + radius + 2,
        width,
        height,
        (ox, oy) => {
          const rx = r.x + ox;
          const ry = r.y + oy;
          ctx.moveTo(rx + radius, ry);
          ctx.arc(rx, ry, radius, 0, Math.PI * 2);
        }
      );
      ctx.strokeStyle = `rgba(${r.color}, ${(1 - rt) * 0.85})`;
      ctx.lineWidth = 1.6 * (1 - rt * 0.5);
      ctx.stroke();
    }
  }

  // Nodes: 2 batched fill calls (faction +1 and -1)
  for (let fIdx = 0; fIdx < 2; fIdx++) {
    const wantFaction: 1 | -1 = fIdx === 0 ? 1 : -1;
    ctx.beginPath();
    for (let i = 0; i < g.nodes.length; i++) {
      const n = g.nodes[i];
      if (n.faction !== wantFaction) continue;
      const r = i === hovered ? n.radius + 1.5 : n.radius;
      const reach = r + 2;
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
          ctx.moveTo(nx + r, ny);
          ctx.arc(nx, ny, r, 0, Math.PI * 2);
        }
      );
    }
    ctx.fillStyle = wantFaction === 1 ? pal.nodePos : pal.nodeNeg;
    ctx.fill();
  }

  // Hover ring (1 call if hovered)
  if (hovered >= 0) {
    const n = g.nodes[hovered];
    const r = n.radius + 7;
    ctx.beginPath();
    forEachWrapOffset(
      n.x - r - 2,
      n.x + r + 2,
      n.y - r - 2,
      n.y + r + 2,
      width,
      height,
      (ox, oy) => {
        const nx = n.x + ox;
        const ny = n.y + oy;
        ctx.moveTo(nx + r, ny);
        ctx.arc(nx, ny, r, 0, Math.PI * 2);
      }
    );
    ctx.strokeStyle = pal.hoverRing;
    ctx.lineWidth = 1.25;
    ctx.stroke();
  }
}
