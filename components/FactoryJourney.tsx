"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Info } from "lucide-react";
import { ScrollTrigger } from "@/lib/gsap";
import { useQuality, useReducedMotion } from "@/lib/hooks";
import { scrollToSection } from "./SmoothScroll";
import CanvasGuard from "./three/CanvasGuard";

const JourneyScene = dynamic(() => import("./three/JourneyScene"), { ssr: false });

const STAGES = [
  { num: "01", title: "Recycled paper", line: "Recovered paper and cardboard are sorted and prepared for a second life." },
  { num: "02", title: "Pulp preparation", line: "Paper is mixed with water and beaten into an even, workable pulp." },
  { num: "03", title: "Molding", line: "Pulp is pressed into molds that shape every cell and divider post." },
  { num: "04", title: "Drying", line: "Fresh trays are dried until the pulp reaches its working strength." },
  { num: "05", title: "Checking & stacking", line: "Trays are inspected, counted and stacked for bulk dispatch." },
  { num: "06", title: "Ready for eggs", line: "The finished tray, ready to protect its first shipment." },
];

// Illustrative, not a recording of this factory - said plainly in the copy.
const NOTE = "Illustrative animation of the molding process, not factory footage.";

export default function FactoryJourney() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const [stage, setStage] = useState(0);
  const reduced = useReducedMotion();
  const quality = useQuality();
  const use3D = quality.allow3D && !reduced;

  useEffect(() => {
    if (!use3D || !wrapRef.current) return;
    const st = ScrollTrigger.create({
      trigger: wrapRef.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        progressRef.current = self.progress;
        const next = Math.min(STAGES.length - 1, Math.floor(self.progress * STAGES.length));
        setStage((current) => (current === next ? current : next));
      },
    });
    triggerRef.current = st;
    return () => {
      st.kill();
      triggerRef.current = null;
    };
  }, [use3D]);

  const jumpTo = useCallback((index: number) => {
    const st = triggerRef.current;
    if (!st) return;
    const span = st.end - st.start;
    const target = st.start + (index / STAGES.length) * span + 4;
    const lenis = (window as unknown as { __lenis?: { scrollTo: (v: number, o?: unknown) => void } }).__lenis;
    if (lenis) lenis.scrollTo(target, { duration: 0.9 });
    else window.scrollTo({ top: target, behavior: "smooth" });
  }, []);

  const timeline = (
    <ol className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
      {STAGES.map((s) => (
        <li key={s.num} className="border-t border-forest/15 pt-4">
          <span className="font-heading text-sm font-bold tracking-widest text-yolk">{s.num}</span>
          <h3 className="mt-1 font-heading text-lg font-semibold text-forest">{s.title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-charcoal/70">{s.line}</p>
        </li>
      ))}
    </ol>
  );

  return (
    <section
      id="process"
      ref={wrapRef}
      className={`relative bg-[#efe9db] ${use3D ? "h-[300vh]" : ""}`}
      aria-label="Manufacturing process: pulp se pack tak"
    >
      <div className={`${use3D ? "sticky top-0 h-svh" : ""} overflow-hidden`}>
        {use3D && (
          <div className="absolute inset-0" aria-hidden="true">
            <CanvasGuard rootMargin="250px 0px" className="h-full" fallback={<div className="h-full w-full bg-[#efe9db]" />}>
              <JourneyScene progressRef={progressRef} reduced={reduced} dpr={quality.dpr} shadows={quality.shadows} />
            </CanvasGuard>
          </div>
        )}

        <div
          className={`relative z-10 mx-auto flex h-full min-h-[70svh] max-w-7xl flex-col justify-between px-5 py-20 md:px-8 ${
            use3D ? "" : "py-24"
          }`}
        >
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-forest/55">The factory journey</p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-forest md:text-5xl">
              Pulp se pack tak.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-charcoal/70">
              Six steps turn recovered paper into a finished egg tray.
            </p>
          </div>

          {use3D ? (
            <>
              <div className="pointer-events-none absolute bottom-24 left-5 max-w-sm md:bottom-28 md:left-8" aria-live="polite">
                <span className="font-heading text-5xl font-bold text-yolk md:text-6xl">{STAGES[stage].num}</span>
                <h3 className="mt-2 font-heading text-2xl font-semibold text-forest md:text-3xl">{STAGES[stage].title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal/70 md:text-base">{STAGES[stage].line}</p>
              </div>

              <div className="mt-auto flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                <div>
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="Jump to a process stage">
                    {STAGES.map((s, i) => (
                      <button
                        key={s.num}
                        onClick={() => jumpTo(i)}
                        aria-pressed={i === stage}
                        className={`h-8 w-8 rounded-full text-[11px] font-bold transition-colors duration-200 ${
                          i === stage ? "bg-forest text-cream" : "bg-forest/10 text-forest hover:bg-forest/20"
                        }`}
                      >
                        {s.num}
                      </button>
                    ))}
                  </div>
                  <p className="mt-3 flex items-center gap-1.5 text-[11px] text-charcoal/55">
                    <Info size={12} aria-hidden="true" /> {NOTE}
                  </p>
                </div>
                <button
                  onClick={() => scrollToSection("#products")}
                  className="inline-flex w-fit items-center gap-2 rounded-full border border-forest/30 px-5 py-3 text-sm font-semibold text-forest transition-colors duration-200 hover:bg-forest hover:text-cream"
                >
                  Skip to the product
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            </>
          ) : (
            <>
              {timeline}
              <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
                <p className="flex items-center gap-1.5 text-[11px] text-charcoal/55">
                  <Info size={12} aria-hidden="true" /> {NOTE}
                </p>
                <button
                  onClick={() => scrollToSection("#products")}
                  className="inline-flex items-center gap-2 rounded-full border border-forest/30 px-5 py-3 text-sm font-semibold text-forest transition-colors duration-200 hover:bg-forest hover:text-cream"
                >
                  Skip to the product
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
