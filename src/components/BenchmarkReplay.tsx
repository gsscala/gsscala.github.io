"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { HUMAN_INPUT_BENCHMARK, HUMAN_INPUT_SERIES } from "@/data/humanInput";
import trace from "@/data/benchmarkReplay.json";
import { round2 } from "@/lib/math";

type PointerEvent = [number, "p" | "d", number, number];
type ReplayEvent = PointerEvent | [number, "s", number] | [number, "n", string] | [number, "b" | "f" | "v"];

const events = trace.events as ReplayEvent[];
const end = trace.duration;
const noteText = events.findLast((event) => event[1] === "n")?.[2];
const chapters = [
  { label: "Select benchmark", at: trace.chapters.select, detail: "Scrolling benchmark selected" },
  { label: "Scroll to note", at: trace.chapters.scroll, detail: "Review field in view" },
  { label: "Type finding", at: trace.chapters.type, detail: noteText },
  { label: "Save note", at: trace.chapters.save, detail: "Note saved" },
];

function timeLabel(ms: number) {
  return `${(ms / 1000).toFixed(1)} s`;
}

function readFrame(at: number) {
  let selected = false;
  let scroll = 0;
  let note = "";
  let focused = false;
  let saved = false;
  let pointer: PointerEvent | undefined;
  let click: PointerEvent | undefined;
  const tail: PointerEvent[] = [];

  for (const event of events) {
    if (event[0] > at) break;
    switch (event[1]) {
      case "p":
        pointer = event;
        if (event[0] >= at - 550) tail.push(event);
        break;
      case "d": click = event; break;
      case "b": selected = true; break;
      case "s": scroll = event[2]; break;
      case "f": focused = true; break;
      case "n": note = event[2]; break;
      case "v": saved = true; break;
    }
  }
  return { selected, scroll, note, focused, saved, pointer, click, tail };
}

function ReplayStage({ at }: { at: number }) {
  const { selected, scroll, note, focused, saved, pointer, click, tail } = readFrame(at);
  const benchmark = HUMAN_INPUT_BENCHMARK[selected ? 1 : 0];
  const chartLabels = ["humanpath", HUMAN_INPUT_SERIES[1], "Real person"];
  const colors = ["var(--accent)", "var(--amber)", "var(--fg-muted)"];

  return (
    <svg viewBox="0 0 480 272" className="block h-auto w-full bg-[var(--panel)]" aria-hidden="true">
      <defs>
        <clipPath id="benchmark-replay-viewport"><rect y="88" width="480" height="184" /></clipPath>
      </defs>
      <text x="18" y="31" className="fill-[var(--fg)] font-serif text-[28px]">Input benchmark</text>
      <text x="462" y="29" textAnchor="end" className="fill-[var(--fg-muted)] font-mono text-[11px] max-sm:text-[13px]">Chrome replay</text>
      <path d="M0 48H480 M0 88H480" stroke="var(--border)" />
      {HUMAN_INPUT_BENCHMARK.map(({ label }, i) => {
        const x = 18 + 116 * i;
        const current = i === (selected ? 1 : 0);
        return (
          <g key={label}>
            <rect x={x} y="52" width="108" height="28" rx="2" fill={current ? "var(--surface)" : "none"} stroke={current ? "var(--accent)" : "var(--border)"} />
            <text x={x + 54} y="70" textAnchor="middle" className="fill-[var(--fg)] font-mono text-[11px] max-sm:text-[12px]">{label}</text>
          </g>
        );
      })}

      <g clipPath="url(#benchmark-replay-viewport)">
        <g transform={`translate(0 ${88 - scroll})`}>
          <text x="18" y="28" className="fill-[var(--fg)] font-serif text-[23px]">Classifier score</text>
          <text x="462" y="26" textAnchor="end" className="fill-[var(--fg-muted)] font-mono text-[10px] max-sm:text-[13px]">Lower is better</text>
          {benchmark.scores.map((score, i) => {
            const y = 56 + 30 * i;
            return (
              <g key={chartLabels[i]}>
                <text x="18" y={y + 4} className="fill-[var(--fg-secondary)] font-mono text-[11px] max-sm:text-[14px]">{chartLabels[i]}</text>
                <rect x="154" y={y - 4} width="274" height="7" fill="var(--surface)" />
                <rect x="154" y={y - 4} width={round2(274 * score)} height="7" fill={colors[i]} />
                <text x="462" y={y + 4} textAnchor="end" className="fill-[var(--fg)] font-mono text-[12px] tabular-nums max-sm:text-[15px]">{score.toFixed(2)}</text>
              </g>
            );
          })}
          <path d="M291 44V126" stroke="var(--border-strong)" strokeDasharray="2 3" />
          <text x="291" y="144" textAnchor="middle" className="fill-[var(--fg-muted)] font-mono text-[10px] max-sm:text-[13px]">0.50 · Guessing</text>
          <path d="M18 171.5H462" stroke="var(--border)" />
          <text x="18" y="203" className="fill-[var(--fg)] font-serif text-[23px]">Review note</text>
          <rect x="18" y="214" width="444" height="46" rx="2" fill="var(--bg)" stroke={focused && !saved ? "var(--accent)" : "var(--border-strong)"} />
          <text x="30" y="242" className="fill-[var(--fg)] font-mono text-[14px] max-sm:text-[17px]">{note}</text>
          <rect x="18" y="270" width="106" height="28" rx="2" fill="var(--fg)" />
          <text x="71" y="288" textAnchor="middle" className="fill-[var(--bg)] font-mono text-[12px] max-sm:text-[14px]">Save note</text>
          {saved && <text x="140" y="288" className="fill-[var(--positive)] font-mono text-[12px] max-sm:text-[15px]">✓ Note saved</text>}
        </g>
        <rect x="475" y={round2(92 + (scroll / 172) * 86)} width="2" height="88" rx="1" fill="var(--border-strong)" />
      </g>

      {pointer && (
        <g>
          <polyline
            points={tail.map(([, , x, y]) => `${x},${y}`).join(" ")}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1.5"
            opacity=".7"
          />
          {click && at - click[0] < 320 && (
            <circle cx={click[2]} cy={click[3]} r="9" fill="none" stroke="var(--accent)" strokeWidth="1.5" />
          )}
          <path
            d="M0 0L0 14L4 10L8 16L11 14L7 8H12Z"
            fill="var(--accent)"
            stroke="var(--panel)"
            strokeWidth="1.25"
            transform={`translate(${pointer[2]} ${pointer[3]})`}
          />
        </g>
      )}
    </svg>
  );
}

export function BenchmarkReplay() {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const position = useRef(0);

  function seek(value: number) {
    position.current = value;
    setAt(value);
    setPlaying(false);
  }

  useEffect(() => {
    if (!playing) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const start = performance.now() - position.current;
    let frame = 0;

    function tick(now: number) {
      const next = Math.min(end, now - start);
      position.current = next;
      setAt(next);
      if (next === end || calm.matches) setPlaying(false);
      else frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  function togglePlayback() {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (position.current === end) position.current = 0;
    setPlaying(true);
  }

  const chapter = chapters.findLastIndex((step) => step.at <= at);

  return (
    <div className="mt-3 overflow-hidden rounded-sm border border-[var(--border-strong)] bg-[var(--panel)]">
      <ReplayStage at={at} />
      <div className="flex min-h-12 items-center gap-3 border-t border-[var(--border)] px-3">
        <button
          type="button"
          onClick={togglePlayback}
          aria-label={playing ? "Pause benchmark replay" : "Play benchmark replay"}
          className="grid size-9 shrink-0 cursor-pointer place-items-center rounded text-[var(--accent)] hover:bg-[var(--surface)] motion-reduce:hidden"
        >
          {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
        </button>
        <input
          type="range"
          min={0}
          max={end}
          step={1}
          value={Math.round(at)}
          onChange={(event) => seek(event.currentTarget.valueAsNumber)}
          aria-label="Position in benchmark replay"
          aria-valuetext={`${timeLabel(at)} of ${timeLabel(end)}${chapter < 0 ? "" : `, ${chapters[chapter].label}. ${chapters[chapter].detail}`}`}
          className="h-9 min-w-0 flex-1 cursor-pointer accent-[var(--accent)]"
        />
        <span aria-hidden="true" className="shrink-0 font-mono text-[11px] tabular-nums text-[var(--fg-muted)]">
          {timeLabel(at)} / {timeLabel(end)}
        </span>
      </div>
      <div className="grid grid-cols-2 border-t border-[var(--border)] sm:grid-cols-4" role="group" aria-label="Replay steps">
        {chapters.map(({ at: timestamp, label }, i) => (
          <button
            key={label}
            type="button"
            onClick={() => seek(timestamp)}
            aria-pressed={chapter === i}
            className="min-h-11 cursor-pointer border-[var(--border)] font-mono text-[11px] text-[var(--fg-secondary)] nth-odd:border-r nth-[-n+2]:border-b hover:bg-[var(--surface)] focus-visible:z-10 sm:border-r sm:nth-[-n+2]:border-b-0 sm:last:border-r-0 aria-pressed:bg-[var(--surface)] aria-pressed:text-[var(--accent)]"
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
