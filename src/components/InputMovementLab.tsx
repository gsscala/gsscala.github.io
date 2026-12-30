"use client";

import { useEffect, useRef, useState } from "react";
import outbound from "@/data/humanInputMovement.json";
import inbound from "@/data/humanInputReturn.json";
import { round2 } from "@/lib/math";

const [, firstX, firstY] = outbound[0];
const [outboundEnd, endX, endY] = outbound[outbound.length - 1];
const returnStart = outboundEnd + 200;
const returnEnd = returnStart + inbound[inbound.length - 1][0];
const duration = returnEnd + 200;
const samples = [
  ...outbound,
  ...inbound.map(([time, x, y]) => [time + returnStart, x, y]),
  [duration, firstX, firstY],
];
const speed = samples.map(([t, x, y], i) => {
  const [before, fromX, fromY] = samples[i - 1] ?? [t - 1, x, y];
  return 1000 * Math.hypot(x - fromX, y - fromY) / (t - before);
});
const distance = Math.hypot(endX - firstX, endY - firstY);
const outboundPace = 1000 * distance / outboundEnd;
const inboundPace = 1000 * distance / (returnEnd - returnStart);
const speedCeiling = Math.ceil(Math.max(outboundPace, inboundPace, ...speed) / 1000) * 1000;

function xPosition(x: number) {
  return round2(63 + 1.68 * (x - firstX));
}

function yPosition(y: number) {
  return round2(51 + 1.68 * (y - firstY));
}

function speedY(value: number) {
  return round2(102 - 82 * value / speedCeiling);
}

function timeX(ms: number) {
  return round2(12 + 292 * ms / duration);
}

const outboundPoints = outbound.map(([, x, y]) => `${xPosition(x)},${yPosition(y)}`);
const inboundPoints = inbound.map(([, x, y]) => `${xPosition(x)},${yPosition(y)}`);
const speedPath = speed.map((value, i) => `${timeX(samples[i][0])} ${speedY(value)}`).join(" L");
const referenceSpeedPath = [
  `M12 ${speedY(outboundPace)} H${timeX(outboundEnd)} V102`,
  `H${timeX(returnStart)} V${speedY(inboundPace)} H${timeX(returnEnd)} V102 H304`,
].join(" ");

export function InputMovementLab() {
  const panel = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(duration);

  useEffect(() => {
    const element = panel.current;
    if (!element) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const slowdown = 2;
    const cycle = duration * slowdown;
    let inView = false;
    let frame: number | null = null;
    let start: number | null = null;

    function tick(now: number) {
      start ??= now;
      setAt(((now - start) % cycle) / slowdown);
      frame = requestAnimationFrame(tick);
    }

    function stop() {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      start = null;
    }

    function sync() {
      if (reduced.matches || document.hidden || !inView) {
        stop();
        if (reduced.matches) setAt(duration);
      } else if (frame === null) {
        frame = requestAnimationFrame(tick);
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);

    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
    };
  }, []);

  const index = samples.findLastIndex(([time]) => time <= at);
  const [time, fromX, fromY] = samples[index];
  const [nextTime, toX, toY] = samples[index + 1] ?? samples[index];
  const progress = nextTime === time ? 0 : (at - time) / (nextTime - time);
  const x = fromX + progress * (toX - fromX);
  const y = fromY + progress * (toY - fromY);
  const reference = at < returnStart
    ? Math.min(1, at / outboundEnd)
    : Math.max(0, (returnEnd - at) / (returnEnd - returnStart));
  const returning = at >= returnStart;
  const currentSpeed = speed[index] + progress * ((speed[index + 1] ?? speed[index]) - speed[index]);
  const outboundTrace = returning ? outboundPoints : outboundPoints.slice(0, index + 1);
  const activeTrace = returning ? inboundPoints.slice(0, index - outbound.length + 1) : outboundTrace;
  const activePath = [...activeTrace, `${xPosition(x)},${yPosition(y)}`].join(" ");

  return (
    <div ref={panel} className="grid min-w-0 border border-[var(--border-strong)] bg-[var(--panel)] md:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
      <div className="min-w-0 overflow-hidden border-b border-[var(--border)] md:border-r md:border-b-0">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-4 pt-4 font-mono text-[11px] text-[var(--fg-secondary)] sm:px-5">
          <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="w-5 border-t-2 border-[var(--accent)]" /> humanhands</span>
          <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="w-5 border-t border-dashed border-[var(--fg-muted)]" /> Constant speed</span>
        </div>
        <svg viewBox="0 0 540 276" className="block w-full" role="img" aria-label="Two recorded pointer paths connect start and target. The return follows a different curve, while the dashed reference travels straight both ways.">
          <defs>
            <pattern id="input-motion-grid" width="18" height="18" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="1" fill="var(--border-strong)" />
            </pattern>
          </defs>
          <rect x="16" y="15" width="508" height="245" fill="url(#input-motion-grid)" opacity=".68" />
          <line x1={xPosition(firstX)} y1={yPosition(firstY)} x2={xPosition(endX)} y2={yPosition(endY)} stroke="var(--fg-muted)" strokeDasharray="4 6" opacity=".7" />
          <circle cx={xPosition(firstX)} cy={yPosition(firstY)} r="11" fill="var(--panel)" stroke="var(--border-strong)" />
          <circle cx={xPosition(endX)} cy={yPosition(endY)} r="17" fill="var(--panel)" stroke="var(--border-strong)" />
          <circle cx={xPosition(endX)} cy={yPosition(endY)} r="9" fill="none" stroke="var(--border-strong)" />
          <polyline points={outboundPoints.join(" ")} fill="none" stroke="var(--accent)" strokeWidth="2" opacity=".45" />
          <polyline points={inboundPoints.join(" ")} fill="none" stroke="var(--accent)" strokeWidth="2" opacity=".45" />
          {returning && (
            <polyline points={outboundTrace.join(" ")} fill="none" stroke="var(--accent)" strokeWidth="2" opacity=".7" />
          )}
          <polyline points={activePath} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" />
          <circle
            cx={xPosition(firstX + reference * (endX - firstX))}
            cy={yPosition(firstY + reference * (endY - firstY))}
            r="5"
            fill="var(--panel)"
            stroke="var(--fg-muted)"
            strokeWidth="1.5"
          />
          <circle cx={xPosition(x)} cy={yPosition(y)} r="13" fill="var(--accent)" opacity=".16" />
          <circle cx={xPosition(x)} cy={yPosition(y)} r="4.5" fill="var(--accent)" stroke="var(--panel)" strokeWidth="1.25" />
          <text x={xPosition(firstX)} y={yPosition(firstY) - 21} textAnchor="middle" className="fill-[var(--fg-secondary)] font-mono text-[15px]">Start</text>
          <text x={xPosition(endX)} y={yPosition(endY) + 31} textAnchor="middle" className="fill-[var(--fg-secondary)] font-mono text-[15px]">Target</text>
        </svg>
      </div>
      <div className="flex min-w-0 flex-col justify-center px-4 py-4 sm:px-5">
        <h5 className="font-serif text-2xl text-[var(--fg)]">Speed through the move</h5>
        <p className="mt-1 max-w-[44ch] text-xs leading-relaxed text-[var(--fg-muted)]">
          The pointer follows two different curves on its way out and back. The dashed line shows a straight move at constant speed.
        </p>
        <svg viewBox="0 0 316 123" className="mt-3 block w-full" role="img" aria-label="Pointer speed rises and falls on the outward and return moves, with a brief stop at each end.">
          <path d="M12 20H304 M12 61H304 M12 102H304" stroke="var(--border)" fill="none" />
          <path d={`M12 102 L${speedPath} L304 102 Z`} fill="var(--accent)" opacity=".09" />
          <path d={referenceSpeedPath} stroke="var(--fg-muted)" strokeDasharray="4 5" fill="none" />
          <path d={`M12 102 L${speedPath}`} stroke="var(--accent)" strokeWidth="1.7" strokeLinejoin="round" fill="none" />
          <path d={`M${timeX(at)} 17V102`} stroke="var(--accent)" opacity=".6" />
          <circle cx={timeX(at)} cy={speedY(currentSpeed)} r="3.7" fill="var(--accent)" />
          <text x="12" y="12" className="fill-[var(--fg-muted)] font-mono text-[10px]">{speedCeiling.toLocaleString("en-US")} px/s</text>
          <text x="12" y="118" className="fill-[var(--fg-muted)] font-mono text-[10px]">0 ms</text>
          <text x={timeX(returnStart)} y="118" textAnchor="middle" className="fill-[var(--fg-muted)] font-mono text-[10px]">Return</text>
          <text x="304" y="118" textAnchor="end" className="fill-[var(--fg-muted)] font-mono text-[10px]">{duration} ms</text>
        </svg>
      </div>
    </div>
  );
}
