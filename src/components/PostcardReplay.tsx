"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";

const replayUrl = "/human-input/postcard.mp4";

export function PostcardReplay() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  function play() {
    const video = videoRef.current;
    if (!video) return;
    video.src = replayUrl;
    setStarted(true);
    video.focus();
    void video.play().catch(() => {
      // The native controls can retry if the browser declines playback.
    });
  }

  return (
    <div className="relative mt-3 overflow-hidden rounded border border-[var(--border-strong)] bg-[var(--panel)]">
      <video
        ref={videoRef}
        aria-label="Recorded postcard demo"
        className="block aspect-[76/45] w-full"
        controls={started}
        muted
        playsInline
        preload="none"
        poster="/human-input/postcard.webp"
        tabIndex={started ? 0 : -1}
        width={760}
        height={450}
      >
        <a href={replayUrl}>Download the postcard replay</a>
      </video>
      {!started && (
        <button
          type="button"
          onClick={play}
          className="absolute inset-0 grid cursor-pointer place-items-center focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[var(--accent)]"
        >
          <span className="inline-flex items-center gap-2 rounded border border-[var(--border-strong)] bg-[var(--panel)] px-3 py-2.5 font-mono text-xs font-medium text-[var(--fg)] shadow-lg">
            <Play size={15} aria-hidden="true" className="text-[var(--accent)]" /> Play postcard replay
          </span>
        </button>
      )}
    </div>
  );
}
