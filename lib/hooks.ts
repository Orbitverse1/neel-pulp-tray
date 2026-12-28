"use client";

import { useEffect, useState } from "react";

// True when the visitor asked for reduced motion. Starts false so the server
// and the first client render agree; effects settle it immediately.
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
  isMobile: boolean;
  /** False on phones, small laptops and anything without a discrete GPU hint. */
  allow3D: boolean;
}

interface NavigatorWithMemory extends Navigator {
  deviceMemory?: number;
}

// Capability-based quality tiers instead of screen width alone.
export function useQuality(): Quality {
  const [quality, setQuality] = useState<Quality>({
    dpr: 1,
    shadows: false,
    isMobile: false,
    allow3D: false,
  });

  useEffect(() => {
    const compute = () => {
      const coarse = window.matchMedia("(pointer: coarse)").matches;
      const narrow = window.innerWidth < 900;
      const isMobile = coarse || narrow;
      const cores = navigator.hardwareConcurrency ?? 4;
      const memory = (navigator as NavigatorWithMemory).deviceMemory ?? 4;
      const lowPower = cores <= 4 || memory <= 4;
      const allow3D = !isMobile && !lowPower;
      const dprCap = allow3D ? 1.5 : 1;
      setQuality({
        dpr: Math.min(window.devicePixelRatio || 1, dprCap),
        shadows: allow3D,
        isMobile,
        allow3D,
      });
    };
    compute();
    let frame = 0;
    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(compute);
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return quality;
}

// Reveal-once-in-view helper for lightweight scroll work without GSAP.
export function useInView<T extends HTMLElement>(options?: IntersectionObserverInit) {
  const [node, setNode] = useState<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!node || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setInView(true);
            obs.disconnect();
          }
        });
      },
      { rootMargin: "0px 0px -10% 0px", ...options }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [node, options]);

  return { ref: setNode, inView };
}
