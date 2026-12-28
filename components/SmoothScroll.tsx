"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/hooks";

const LenisContext = createContext<Lenis | null>(null);
export const useLenis = () => useContext(LenisContext);

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    if (reduced) return;

    // On phones the address bar collapsing fires a resize on every scroll.
    // Without this, ScrollTrigger re-measures the whole 1100vh of pinned
    // sections each time, which reads as the page freezing mid-scroll.
    ScrollTrigger.config({ ignoreMobileResize: true });

    const instance = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      // Touch scrolling stays native: Lenis driving touch on top of the
      // compositor is the classic source of sticky, lagging scroll on phones.
      syncTouch: false,
      autoRaf: false,
    });
    instance.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    setLenis(instance);
    (window as unknown as { __lenis?: Lenis }).__lenis = instance;

    // Let ScrollTrigger measure with the settled layout, then again once the
    // web fonts are in (they change the height of every heading).
    ScrollTrigger.refresh();
    const refresh = () => ScrollTrigger.refresh();
    const timer = window.setTimeout(refresh, 700);
    if (typeof document !== "undefined" && document.fonts) {
      document.fonts.ready.then(refresh).catch(() => {});
    }
    window.addEventListener("load", refresh, { once: true });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", refresh);
      gsap.ticker.remove(raf);
      instance.destroy();
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
      setLenis(null);
    };
  }, [reduced]);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}

export function scrollToSection(selector: string) {
  const el = document.querySelector(selector);
  if (!el) return;
  const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
  if (lenis) {
    lenis.scrollTo(el as HTMLElement, { offset: -72, duration: 1.4 });
  } else {
    (el as HTMLElement).scrollIntoView({ behavior: "smooth" });
  }
}
