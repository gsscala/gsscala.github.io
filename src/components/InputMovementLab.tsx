"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import samples from "@/data/humanInputMovement.json";
import { round2 } from "@/lib/math";

const [firstTime, firstX, firstY] = samples[0];
const [endTime, endX, endY] = samples[samples.length - 1];
const duration = endTime - firstTime;
const speed = samples.slice(1).map(([t, x, y], i) => {
  const [before, fromX, fromY] = samples[i];
  return (1000 * Math.hypot(x - fromX, y - fromY)) / (t - before);
});
const pace = (1000 * Math.hypot(endX - firstX, endY - firstY)) / duration;
const speedCeiling = Math.ceil(Math.max(pace, ...speed) / 1000) * 1000;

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

const fullPath = samples.map(([, x, y]) => `${xPosition(x)},${yPosition(y)}`).join(" ");
const speedPath = speed.map((value, i) => `${timeX(samples[i + 1][0])} ${speedY(value)}`).join(" L");

export function InputMovementLab() {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const clock = useRef(0);

  useEffect(() => {
    if (!playing) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const start = performance.now() - clock.current * 3;
    let frame: number;

    function tick(now: number) {
      const next = Math.min(duration, (now - start) / 3);
      clock.current = next;
      setAt(next);
      if (next >= duration || reduced.matches) setPlaying(false);
      else frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const index = samples.findLastIndex(([time]) => time <= at);
  const [, x, y] = samples[index];
  const reference = at / duration;
  const currentSpeed = Math.round(speed[index - 1] ?? 0);
  const recordedPath = samples.slice(0, index + 1).map(([, px, py]) => `${xPosition(px)},${yPosition(py)}`).join(" ");

  function seek(value: number) {
    clock.current = value;
    setAt(value);
    setPlaying(false);
  }

  function toggle() {
    if (playing) {
      setPlaying(false);
    } else {
      if (clock.current >= duration) clock.current = 0;
      setPlaying(true);
    }
  }

  return (
    <div className="grid min-w-0 border border-[var(--border-strong)] bg-[var(--panel)] md:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
      <div className="min-w-0 overflow-hidden border-b border-[var(--border)] md:border-r md:border-b-0">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-4 pt-4 font-mono text-[11px] text-[var(--fg-secondary)] sm:px-5">
          <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="w-5 border-t-2 border-[var(--accent)]" /> humanhands</span>
          <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="w-5 border-t border-dashed border-[var(--fg-muted)]" /> Constant speed</span>
        </div>
        <svg viewBox="0 0 540 276" className="block w-full" role="img" aria-label="Recorded pointer path bending away from the straight constant-speed reference. The recorded dots cluster near the destination as the pointer slows.">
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
          <polyline points={fullPath} fill="none" stroke="var(--accent)" strokeWidth="2" opacity=".45" />
          <polyline points={recordedPath} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" />
          {samples.map(([t, px, py]) => (
            <circle key={t} cx={xPosition(px)} cy={yPosition(py)} r="1.7" fill="var(--accent)" opacity=".63" />
          ))}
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
          This Chrome recording shows the pointer accelerate, curve toward the target, and slow as it arrives. The dashed line is a reference at constant speed.
        </p>
        <svg viewBox="0 0 316 123" className="mt-3 block w-full" role="img" aria-label="Pointer speed over time. It rises sharply after the start and settles near the target.">
          <path d="M12 20H304 M12 61H304 M12 102H304" stroke="var(--border)" fill="none" />
          <path d={`M12 102 L${speedPath} L304 102 Z`} fill="var(--accent)" opacity=".09" />
          <path d={`M12 ${speedY(pace)}H304`} stroke="var(--fg-muted)" strokeDasharray="4 5" fill="none" />
          <path d={`M12 102 L${speedPath}`} stroke="var(--accent)" strokeWidth="1.7" strokeLinejoin="round" fill="none" />
          <path d={`M${timeX(at)} 17V102`} stroke="var(--accent)" opacity=".6" />
          <circle cx={timeX(at)} cy={speedY(currentSpeed)} r="3.7" fill="var(--accent)" />
          <text x="12" y="12" className="fill-[var(--fg-muted)] font-mono text-[10px]">{speedCeiling.toLocaleString("en-US")} px/s</text>
          <text x="12" y="118" className="fill-[var(--fg-muted)] font-mono text-[10px]">0 ms</text>
          <text x="304" y="118" textAnchor="end" className="fill-[var(--fg-muted)] font-mono text-[10px]">{duration} ms</text>
        </svg>
        <div className="mt-2 flex min-w-0 items-center gap-3 border-t border-[var(--border)] pt-2">
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Pause pointer trace" : "Play pointer trace in slow motion"}
            className="grid size-10 shrink-0 cursor-pointer place-items-center rounded border border-[var(--border-strong)] text-[var(--accent)] hover:bg-[var(--surface)] motion-reduce:hidden"
          >
            {playing ? <Pause aria-hidden="true" size={16} /> : <Play aria-hidden="true" size={16} />}
          </button>
          <input
            type="range"
            min={0}
            max={duration}
            value={Math.round(at)}
            onChange={(event) => seek(event.currentTarget.valueAsNumber)}
            aria-label="Position in pointer trace"
            aria-valuetext={`${Math.round(at)} milliseconds, ${currentSpeed} pixels per second`}
            className="h-10 min-w-0 flex-1 cursor-pointer accent-[var(--accent)]"
          />
          <span aria-hidden="true" className="min-w-[6ch] text-right font-mono text-xs tabular-nums text-[var(--fg-secondary)]">{Math.round(at)} ms</span>
        </div>
      </div>
    </div>
  );
}
