"use client";

import { useEffect, useRef, useState } from "react";

// Null during SSR / first render so scenes can pick a safe default.
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

export interface Quality {
  dpr: number;
  shadows: boolean;
  antialias: boolean;
  isMobile: boolean;
}

const DEFAULT_QUALITY: Quality = { dpr: 1.5, shadows: true, antialias: true, isMobile: false };

export function useQuality(): Quality {
  const [quality, setQuality] = useState<Quality>(DEFAULT_QUALITY);

  useEffect(() => {
    let queued = 0;

    const compute = () => {
      const coarse = window.matchMedia("(pointer: coarse)").matches;
      const isMobile = coarse || window.innerWidth < 768;
      const next: Quality = {
        dpr: Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5),
        shadows: !isMobile,
        antialias: !isMobile,
        isMobile,
      };
      // Keep the previous object when nothing changed. Mobile browsers fire
      // `resize` every time the address bar shows or hides, and a fresh object
      // identity would hand every Canvas a new dpr mid-scroll, which resizes
      // all four WebGL drawing buffers on the main thread.
      setQuality((prev) =>
        prev.dpr === next.dpr &&
        prev.shadows === next.shadows &&
        prev.antialias === next.antialias &&
        prev.isMobile === next.isMobile
          ? prev
          : next
      );
    };

    const onResize = () => {
      if (queued) return;
      queued = requestAnimationFrame(() => {
        queued = 0;
        compute();
      });
    };

    compute();
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    return () => {
      if (queued) cancelAnimationFrame(queued);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
    };
  }, []);

  return quality;
}

// True only while the element is near the viewport. Used to stop off-screen
// WebGL canvases from rendering frames the visitor can never see.
export function useInView<T extends HTMLElement>(
  ref: React.RefObject<T | null>,
  rootMargin = "250px"
): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? false),
      { rootMargin, threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);

  return inView;
}
