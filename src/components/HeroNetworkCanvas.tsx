"use client";

import { useEffect, useRef } from "react";
import { createGraphRenderer } from "@/lib/signedNetwork/renderer";
import {
  type ClickRipple,
  createGraph,
  findNearestNode,
  flipNodePolarity,
  type GraphState,
  type PointerState,
  stepGraph,
  wrapGraph,
} from "@/lib/signedNetwork/simulation";
import { torusDelta, wrap } from "@/lib/signedNetwork/torus";

const INTERACTIVE_SELECTOR =
  ".card, a, button, input, select, textarea, header, footer";

function isBackgroundTarget(target: EventTarget | null): boolean {
  return !(target instanceof Element) || !target.closest(INTERACTIVE_SELECTOR);
}

export function HeroNetworkCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const renderer = createGraphRenderer();
    const reducedMotion =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const isCoarsePointer =
      window.matchMedia?.("(pointer: coarse)").matches ?? false;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let isDark = document.documentElement.classList.contains("dark");
    let graph: GraphState | null = null;
    let hovered = -1;
    let ripples: ClickRipple[] = [];
    let scrollVel = 0;
    let lastScrollY = window.scrollY;
    let lastFrame = performance.now();
    let hidden = document.hidden;
    let rafId = 0;

    const ptr: PointerState = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      active: false,
      isTouch: false,
    };

    const resize = () => {
      const nextW = Math.max(320, window.innerWidth);
      const nextH = Math.max(420, window.innerHeight);
      if (graph) {
        if (nextW === width && nextH === height) return;
        // On coarse/mobile pointers, ignore small vertical shifts from collapsing toolbars.
        if (
          isCoarsePointer &&
          Math.abs(nextW - width) <= 2 &&
          Math.abs(nextH - height) < 160
        ) {
          return;
        }
      }
      width = nextW;
      height = nextH;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      graph = graph ? wrapGraph(graph, width, height) : createGraph(width, height, 20261223);
    };

    resize();

    const onThemeChange = () => {
      isDark = document.documentElement.classList.contains("dark");
    };

    const onVisibilityChange = () => {
      hidden = document.hidden;
      if (!hidden) lastFrame = performance.now();
    };

    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastScrollY;
      lastScrollY = y;
      scrollVel = Math.max(-18, Math.min(18, scrollVel + dy * 0.18));
    };

    const updatePointerCoords = (
      clientX: number,
      clientY: number,
      isTouch: boolean,
      reset: boolean
    ) => {
      const x = wrap(clientX, width);
      const y = wrap(clientY, height);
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
    };

    const clearPointer = () => {
      ptr.active = false;
      ptr.vx = 0;
      ptr.vy = 0;
      hovered = -1;
    };

    // Mouse/pen only; touch events are handled exclusively by touch* listeners below.
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      updatePointerCoords(e.clientX, e.clientY, false, false);
      hovered =
        graph && isBackgroundTarget(e.target)
          ? findNearestNode(graph.nodes, ptr.x, ptr.y, 80, width, height)
          : -1;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      updatePointerCoords(e.clientX, e.clientY, false, true);
      hovered =
        graph && isBackgroundTarget(e.target)
          ? findNearestNode(graph.nodes, ptr.x, ptr.y, 80, width, height)
          : -1;
    };

    const onPointerCancel = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      clearPointer();
    };

    const onTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      updatePointerCoords(touch.clientX, touch.clientY, true, true);
    };

    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      updatePointerCoords(touch.clientX, touch.clientY, true, false);
    };

    const onTouchEnd = () => {
      ptr.active = false;
      hovered = -1;
    };

    const onClick = (e: MouseEvent) => {
      if (!graph || !isBackgroundTarget(e.target)) return;
      const x = wrap(e.clientX, width);
      const y = wrap(e.clientY, height);
      const nearest = findNearestNode(graph.nodes, x, y, 88, width, height);
      if (nearest < 0) return;
      graph = flipNodePolarity(graph, nearest);
      const flipped = graph.nodes[nearest];
      ripples.push({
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
    };

    const draw = () => {
      if (!hidden && graph) {
        const now = performance.now();
        const dt = Math.min(2, Math.max(0.25, (now - lastFrame) / 16.6667));
        lastFrame = now;

        if (!reducedMotion) {
          scrollVel = stepGraph(graph, width, height, dt, now, ptr, scrollVel);
        }
        if (ripples.length > 0) {
          ripples = ripples.filter((r) => now - r.start < 600);
        }

        renderer.render(ctx, graph, width, height, dpr, isDark, hovered, ptr, ripples, now);
      }
      rafId = requestAnimationFrame(draw);
    };

    window.addEventListener("resize", resize);
    window.addEventListener("themechange", onThemeChange);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointercancel", onPointerCancel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    window.addEventListener("blur", clearPointer);
    document.documentElement.addEventListener("mouseleave", clearPointer);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("click", onClick);

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("themechange", onThemeChange);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointercancel", onPointerCancel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      window.removeEventListener("blur", clearPointer);
      document.documentElement.removeEventListener("mouseleave", clearPointer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
