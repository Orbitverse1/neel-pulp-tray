"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { AlertCircle, ArrowRight, Box, Boxes, Recycle, RotateCcw } from "lucide-react";
import { primaryProduct } from "@/lib/products";
import { requestProduct } from "@/lib/enquiry";
import { useQuality, useReducedMotion } from "@/lib/hooks";
import { scrollToSection } from "./SmoothScroll";
import { Reveal } from "./Reveal";
import CanvasGuard from "./three/CanvasGuard";
import TrayArt from "./TrayArt";

const ProductsScene = dynamic(() => import("./three/ProductsScene"), { ssr: false });

export default function Products() {
  const [show3D, setShow3D] = useState(false);
  const reduced = useReducedMotion();
  const quality = useQuality();
  const product = primaryProduct;
  const canUse3D = quality.allow3D && !reduced;

  const enquire = () => {
    requestProduct(product.name);
    scrollToSection("#contact");
  };

  return (
    <section id="products" className="relative bg-[#ece5d3] py-20 md:py-28" aria-label="Product">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-forest/60">The product</p>
              <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-forest md:text-5xl">
                {product.name}
              </h2>
            </div>
            <span className="rounded-full border border-forest/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-forest/70">
              One verified product
            </span>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          {/* gallery */}
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl border border-forest/10 bg-gradient-to-b from-[#f7f2e6] to-[#e3d6bd] p-6">
              <div className="flex min-h-[320px] items-center justify-center">
                {show3D && canUse3D ? (
                  <div className="h-[340px] w-full">
                    <CanvasGuard
                      rootMargin="100px 0px"
                      className="h-full"
                      fallback={<TrayArt className="mx-auto w-[min(80vw,420px)]" />}
                    >
                      <ProductsScene
                        selectedId={product.id}
                        onSelect={() => {}}
                        reduced={reduced}
                        dpr={quality.dpr}
                        shadows={quality.shadows}
                      />
                    </CanvasGuard>
                  </div>
                ) : (
                  <TrayArt
                    className="w-[min(82vw,440px)] drop-shadow-[0_22px_45px_rgba(58,49,37,0.16)]"
                    label="Illustration of the 30-cell molded pulp egg tray"
                  />
                )}
              </div>

              {canUse3D && (
                <button
                  onClick={() => setShow3D((v) => !v)}
                  className="mt-4 inline-flex items-center gap-2 rounded-full border border-forest/25 bg-cream/80 px-4 py-2 text-xs font-semibold text-forest transition-colors duration-200 hover:bg-cream"
                >
                  {show3D ? <RotateCcw size={13} aria-hidden="true" /> : <Box size={13} aria-hidden="true" />}
                  {show3D ? "Back to illustration" : "View in 3D"}
                </button>
              )}
              <p className="mt-3 text-[11px] leading-relaxed text-charcoal/55">
                Illustration of the tray shape, not a product photograph. Real product photos are added once the
                factory supplies them.
              </p>
            </div>
          </Reveal>

          {/* details */}
          <Reveal delay={0.08}>
            <div>
              <p className="text-sm leading-relaxed text-charcoal/75">{product.summary}</p>

              <div className="mt-6 flex flex-wrap gap-2 text-[11px] font-semibold text-forest">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-forest/10 px-3 py-1.5">
                  <Boxes size={13} aria-hidden="true" /> {product.cells} cells
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-forest/10 px-3 py-1.5">
                  <Recycle size={13} aria-hidden="true" /> {product.material}
                </span>
              </div>

              <dl className="mt-7 divide-y divide-forest/10 border-y border-forest/10">
                {product.specs.map((spec) => (
                  <div key={spec.label} className="flex items-start justify-between gap-6 py-3">
                    <dt className="text-sm text-charcoal/60">{spec.label}</dt>
                    <dd
                      className={`text-right text-sm font-medium ${
                        spec.pending ? "flex items-center gap-1.5 text-[#8a6b1d]" : "text-forest"
                      }`}
                    >
                      {spec.pending && <AlertCircle size={13} aria-hidden="true" />}
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  onClick={enquire}
                  className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3.5 text-sm font-semibold text-cream transition-colors duration-200 hover:bg-forest/90"
                >
                  Request a bulk quote
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
                <span className="text-xs text-charcoal/55">Bulk and B2B supply only.</span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
