"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { useInView, useQuality, useReducedMotion } from "@/lib/hooks";

const EggFillScene = dynamic(() => import("./three/EggFillScene"), { ssr: false });

export default function EggFill() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const [phase, setPhase] = useState<"intro" | "filling" | "done">("intro");
  const phaseRef = useRef<"intro" | "filling" | "done">("intro");
  const hintShownRef = useRef(true);
  const reduced = useReducedMotion();
  const quality = useQuality();
  const inView = useInView(wrapRef, "400px");

  useEffect(() => {
    if (reduced || !wrapRef.current) return;
    const st = ScrollTrigger.create({
      trigger: wrapRef.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        progressRef.current = self.progress;
        // Hide the intro hint directly as well: the moment the fill starts the
        // drop path must be clear of text, independent of React render timing.
        const hintShown = self.progress <= 0.004;
        if (hintRef.current && hintShown !== hintShownRef.current) {
          hintShownRef.current = hintShown;
          hintRef.current.style.opacity = hintShown ? "1" : "0";
        }
        // Only re-render when the phase actually changes: onUpdate fires on
        // every scroll tick, and state churn there is pure jank.
        const next = self.progress > 0.93 ? "done" : self.progress > 0.02 ? "filling" : "intro";
        if (next !== phaseRef.current) {
          phaseRef.current = next;
          setPhase(next);
        }
      },
    });
    return () => st.kill();
  }, [reduced]);

  return (
    <section
      ref={wrapRef}
      className={reduced ? "relative" : "relative h-[520vh]"}
      aria-label="Signature egg filling animation"
    >
      <div className={`${reduced ? "" : "sticky top-0"} h-svh overflow-hidden`}>
        <EggFillScene
          progressRef={progressRef}
          reduced={reduced}
          dpr={quality.dpr}
          shadows={quality.shadows}
          antialias={quality.antialias}
          frameloop={inView ? "demand" : "never"}
        />

        {/* intro hint */}
        <div
          ref={hintRef}
          className={`pointer-events-none absolute inset-x-0 top-24 z-10 text-center transition-all duration-500 ${
            phase === "intro" && !reduced ? "opacity-100" : "-translate-y-4 opacity-0"
          }`}
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-forest/55">The Signature Moment</p>
          <p className="mt-2 font-heading text-xl font-semibold text-forest/85">Keep scrolling - the tray fills itself.</p>
        </div>

        {/* final headline */}
        <div
          className={`pointer-events-none absolute inset-x-0 top-24 z-10 px-6 text-center transition-all duration-700 ${
            phase === "done" || reduced
              ? "translate-y-0 opacity-100"
              : "translate-y-4 opacity-0"
          }`}
        >
          <h2 className="mx-auto max-w-3xl font-heading text-4xl font-bold leading-tight tracking-tight text-forest drop-shadow-[0_2px_18px_rgba(245,241,232,0.9)] md:text-6xl">
            Designed to Protect Every Egg.
          </h2>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-charcoal/75 md:text-base">
            Reliable molded pulp packaging for everyday handling and transport.
          </p>
        </div>
      </div>
    </section>
  );
}
