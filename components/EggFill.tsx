"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { ScrollTrigger } from "@/lib/gsap";
import { useQuality, useReducedMotion } from "@/lib/hooks";
import { scrollToSection } from "./SmoothScroll";
import CanvasGuard from "./three/CanvasGuard";
import TrayArt from "./TrayArt";

const EggFillScene = dynamic(() => import("./three/EggFillScene"), { ssr: false });

const CAPTIONS = [
  "The empty tray comes down first.",
  "Eggs settle into each cell, one by one.",
  "Thirty eggs. One molded pulp tray.",
];

export default function EggFill() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const [step, setStep] = useState(0);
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
        const next = self.progress > 0.86 ? 2 : self.progress > 0.06 ? 1 : 0;
        setStep((current) => (current === next ? current : next));
      },
    });
    return () => st.kill();
  }, [use3D]);

  const staticPoster = (
    <div className="flex h-full w-full items-center justify-center px-5">
      <TrayArt
        filled
        className="w-[min(88vw,520px)] drop-shadow-[0_24px_50px_rgba(58,49,37,0.16)]"
        label="Illustration of a 30-cell egg tray filled with thirty eggs"
      />
    </div>
  );

  return (
    <section
      id="fill"
      ref={wrapRef}
      className={`relative bg-[#f3eee1] ${use3D ? "h-[220vh]" : ""}`}
      aria-label="How the tray fills with eggs"
    >
      <div className={`${use3D ? "sticky top-0 h-svh" : ""} overflow-hidden`}>
        <div className="absolute inset-0" aria-hidden="true">
          {use3D ? (
            <CanvasGuard fallback={staticPoster} rootMargin="250px 0px" className="h-full">
              <EggFillScene progressRef={progressRef} reduced={reduced} dpr={quality.dpr} shadows={quality.shadows} />
            </CanvasGuard>
          ) : (
            staticPoster
          )}
        </div>

        <div className="relative z-10 mx-auto flex h-full min-h-[70svh] max-w-7xl flex-col justify-between px-5 py-16 md:px-8">
          <div className="max-w-sm">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-forest/55">The signature moment</p>
            <h2 className="mt-3 font-heading text-3xl font-bold leading-tight tracking-tight text-forest md:text-4xl">
              Thirty cells. Thirty eggs.
            </h2>
          </div>

          <div className="mt-auto flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div
              className="max-w-sm rounded-2xl border border-forest/10 bg-cream/85 p-4 shadow-sm backdrop-blur-sm"
              aria-live="polite"
            >
              <p className="text-sm leading-relaxed text-charcoal/80">{CAPTIONS[step]}</p>
              {use3D && (
                <div className="mt-3 flex gap-1.5" aria-hidden="true">
                  {CAPTIONS.map((_, i) => (
                    <span
                      key={i}
                      className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                        i <= step ? "bg-forest" : "bg-forest/15"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={() => scrollToSection("#products")}
              className="inline-flex w-fit items-center gap-2 rounded-full border border-forest/30 px-5 py-3 text-sm font-semibold text-forest transition-colors duration-200 hover:bg-forest hover:text-cream"
            >
              See the product
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
