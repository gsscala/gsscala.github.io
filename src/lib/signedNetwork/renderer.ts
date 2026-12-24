import type { ClickRipple, GraphState, PointerState } from "./simulation";
import { forEachWrapOffset, torusDelta, torusWindow } from "./torus";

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
const TETHER_RADIUS = 290;
const TETHER_RADIUS_SQ = TETHER_RADIUS * TETHER_RADIUS;

export function createGraphRenderer() {
  // Pre-allocated bucket arrays cleared each frame (zero per-frame heap churn)
  const triBuckets: number[][] = [[], [], [], []];
  const edgeBuckets: number[][] = [[], [], [], [], [], [], [], []];
  const hotPosEdges: number[] = [];
  const hotNegEdges: number[] = [];
  const tetherBuckets: number[][] = [[], [], [], []];

  return {
    render(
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
      const invW = Math.PI / width;
      const invH = Math.PI / height;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, width, height);

      // Single pass: classify triangles into 4 buckets (pos 0-1, neg 2-3)
      for (let i = 0; i < 4; i++) triBuckets[i].length = 0;
      for (let ti = 0; ti < g.triangles.length; ti++) {
        const t = g.triangles[ti];
        const na = g.nodes[t.a];
        const nb = g.nodes[t.b];
        const nc = g.nodes[t.c];
        const abx = torusDelta(na.x, nb.x, width);
        const aby = torusDelta(na.y, nb.y, height);
        const acx = torusDelta(na.x, nc.x, width);
        const acy = torusDelta(na.y, nc.y, height);
        const fade = Math.min(
          torusWindow(abx, aby, invW, invH),
          torusWindow(acx, acy, invW, invH),
          torusWindow(acx - abx, acy - aby, invW, invH)
        );
        if (fade < 0.05) continue;
        const b = (t.balanced ? 0 : 2) + (fade < 0.55 ? 0 : 1);
        triBuckets[b].push(na.x, na.y, na.x + abx, na.y + aby, na.x + acx, na.y + acy);
      }

      for (let b = 0; b < 4; b++) {
        const coords = triBuckets[b];
        if (coords.length === 0) continue;
        ctx.beginPath();
        for (let i = 0; i < coords.length; i += 6) {
          const ax = coords[i];
          const ay = coords[i + 1];
          const bx = coords[i + 2];
          const by = coords[i + 3];
          const cx = coords[i + 4];
          const cy = coords[i + 5];
          forEachWrapOffset(
            Math.min(ax, bx, cx),
            Math.max(ax, bx, cx),
            Math.min(ay, by, cy),
            Math.max(ay, by, cy),
            width,
            height,
            (ox, oy) => {
              ctx.moveTo(ax + ox, ay + oy);
              ctx.lineTo(bx + ox, by + oy);
              ctx.lineTo(cx + ox, cy + oy);
              ctx.closePath();
            }
          );
        }
        ctx.fillStyle = b < 2 ? pal.triPos[b] : pal.triNeg[b - 2];
        ctx.fill();
      }

      // Single pass: classify edges into 8 buckets (pos 0-3, neg 4-7) + hovered lists
      for (let i = 0; i < 8; i++) edgeBuckets[i].length = 0;
      hotPosEdges.length = 0;
      hotNegEdges.length = 0;
      for (let ei = 0; ei < g.edges.length; ei++) {
        const e = g.edges[ei];
        const na = g.nodes[e.a];
        const nb = g.nodes[e.b];
        const dx = torusDelta(na.x, nb.x, width);
        const dy = torusDelta(na.y, nb.y, height);
        const fade = torusWindow(dx, dy, invW, invH);
        if (fade < 0.04) continue;
        const bx = na.x + dx;
        const by = na.y + dy;
        if (hovered >= 0 && (e.a === hovered || e.b === hovered)) {
          (e.sign === 1 ? hotPosEdges : hotNegEdges).push(na.x, na.y, bx, by);
        } else {
          const b = (e.sign === 1 ? 0 : 4) + Math.min(3, (fade * 4) | 0);
          edgeBuckets[b].push(na.x, na.y, bx, by);
        }
      }

      const strokeSegments = (coords: number[], color: string) => {
        if (coords.length === 0) return;
        ctx.beginPath();
        for (let i = 0; i < coords.length; i += 4) {
          const ax = coords[i];
          const ay = coords[i + 1];
          const bx = coords[i + 2];
          const by = coords[i + 3];
          forEachWrapOffset(
            Math.min(ax, bx),
            Math.max(ax, bx),
            Math.min(ay, by),
            Math.max(ay, by),
            width,
            height,
            (ox, oy) => {
              ctx.moveTo(ax + ox, ay + oy);
              ctx.lineTo(bx + ox, by + oy);
            }
          );
        }
        ctx.strokeStyle = color;
        ctx.stroke();
      };

      ctx.lineWidth = 1;
      ctx.setLineDash(NO_DASH);
      for (let b = 0; b < 4; b++) strokeSegments(edgeBuckets[b], pal.edgePos[b]);
      ctx.setLineDash(DASH_PATTERN);
      for (let b = 0; b < 4; b++) strokeSegments(edgeBuckets[b + 4], pal.edgeNeg[b]);

      if (hovered >= 0) {
        ctx.lineWidth = 1.8;
        ctx.setLineDash(NO_DASH);
        strokeSegments(hotPosEdges, pal.edgePosHot);
        ctx.setLineDash(DASH_PATTERN);
        strokeSegments(hotNegEdges, pal.edgeNegHot);
      }
      ctx.setLineDash(NO_DASH);

      // Single pass: pointer tethers into 4 buckets
      if (ptr.active) {
        for (let i = 0; i < 4; i++) tetherBuckets[i].length = 0;
        for (let ni = 0; ni < g.nodes.length; ni++) {
          const n = g.nodes[ni];
          const dx = torusDelta(ptr.x, n.x, width);
          const dy = torusDelta(ptr.y, n.y, height);
          const d2 = dx * dx + dy * dy;
          if (d2 >= TETHER_RADIUS_SQ) continue;
          const d = Math.sqrt(d2);
          const b = Math.min(3, ((1 - d / TETHER_RADIUS) * 4) | 0);
          tetherBuckets[b].push(ptr.x, ptr.y, ptr.x + dx, ptr.y + dy);
        }
        ctx.lineWidth = 1;
        for (let b = 0; b < 4; b++) strokeSegments(tetherBuckets[b], pal.tether[b]);
      }

      // Click ripples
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
    },
  };
}
