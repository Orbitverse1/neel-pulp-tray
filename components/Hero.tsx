"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { ArrowDown, MessageSquareQuote, PackageCheck } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { useQuality, useReducedMotion } from "@/lib/hooks";
import { scrollToSection } from "./SmoothScroll";
import CanvasGuard from "./three/CanvasGuard";
import TrayArt from "./TrayArt";

const HeroScene = dynamic(() => import("./three/HeroScene"), { ssr: false });

export default function Hero() {
  const reduced = useReducedMotion();
  const quality = useQuality();
  const introRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduced || !introRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        introRef.current!.querySelectorAll("[data-intro]"),
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, stagger: 0.07, ease: "power2.out" }
      );
    });
    return () => ctx.revert();
  }, [reduced]);

  const poster = (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_35%,rgba(216,197,165,0.45),transparent_62%)]" />
      <TrayArt
        className="relative w-[min(78vw,560px)] translate-y-[6%] drop-shadow-[0_30px_60px_rgba(58,49,37,0.18)] md:w-[min(46vw,600px)] md:translate-x-[26%] md:translate-y-0"
        label="Illustration of the 30-cell molded pulp egg tray"
      />
    </div>
  );

  return (
    <section id="home" className="relative flex min-h-svh items-center overflow-hidden bg-cream" aria-label="Intro">
      {/* 3D only on capable desktops; the drawn tray holds the layout for
          everyone else and stays visible if WebGL is missing or crashes. */}
      <div className="absolute inset-0" aria-hidden="true">
        <CanvasGuard fallback={poster} disabled={!quality.allow3D || reduced} rootMargin="200px 0px">
          <HeroScene reduced={reduced} dpr={quality.dpr} shadows={quality.shadows} />
        </CanvasGuard>
      </div>
      <div
        className="absolute inset-0 bg-gradient-to-r from-cream via-cream/85 to-cream/10 md:via-cream/70"
        aria-hidden="true"
      />

      <div ref={introRef} className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-24 pt-32 md:px-8">
        <p
          data-intro
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-forest/20 bg-cream/80 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-forest"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-yolk" aria-hidden="true" />
          Sustainable Packaging. Strong Protection.
        </p>

        <h1 className="max-w-2xl font-heading text-[clamp(2.4rem,7.4vw,4.6rem)] font-bold leading-[1.04] tracking-tight text-forest">
          From recycled paper
          <br />
          to reliable protection.
        </h1>

        <p data-intro className="mt-6 max-w-md text-base leading-relaxed text-charcoal/75 md:text-lg">
          Molded pulp egg trays for farms, hatcheries and distributors. One verified product, made to protect eggs in
          handling and transport.
        </p>

        <div data-intro className="mt-9 flex flex-wrap items-center gap-3">
          <button
            onClick={() => scrollToSection("#products")}
            className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3.5 text-sm font-semibold text-cream transition-colors duration-200 hover:bg-forest/90"
          >
            <PackageCheck size={17} aria-hidden="true" />
            Explore the tray
          </button>
          <button
            onClick={() => scrollToSection("#contact")}
            className="inline-flex items-center gap-2 rounded-full border border-forest/40 px-6 py-3.5 text-sm font-semibold text-forest transition-colors duration-200 hover:border-forest hover:bg-forest hover:text-cream"
          >
            <MessageSquareQuote size={17} aria-hidden="true" />
            Get bulk quote
          </button>
        </div>

        <dl data-intro className="mt-12 flex flex-wrap gap-x-10 gap-y-4 border-t border-forest/10 pt-6 text-sm">
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-[0.18em] text-forest/50">Product</dt>
            <dd className="mt-1 font-heading font-semibold text-forest">30-cell egg tray</dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-[0.18em] text-forest/50">Material</dt>
            <dd className="mt-1 font-heading font-semibold text-forest">Molded recycled paper pulp</dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-[0.18em] text-forest/50">Supply</dt>
            <dd className="mt-1 font-heading font-semibold text-forest">Bulk &amp; B2B</dd>
          </div>
        </dl>
      </div>

      <button
        onClick={() => scrollToSection("#process")}
        className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 rounded-full p-2 text-forest/55 transition-colors hover:text-forest"
        aria-label="Scroll to the manufacturing process"
      >
        <ArrowDown size={20} aria-hidden="true" />
      </button>
    </section>
  );
}
