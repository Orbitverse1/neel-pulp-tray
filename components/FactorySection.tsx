"use client";

import { Recycle, Droplets, Layers3, Wind, SearchCheck, PackageCheck } from "lucide-react";
import { factoryFacts } from "@/lib/config";
import { Reveal, MaskReveal } from "./Reveal";

const STEPS = [
  { icon: Recycle, title: "Recycled paper collection", text: "Recovered paper and cardboard are gathered and sorted as the raw material for every tray." },
  { icon: Droplets, title: "Pulp preparation", text: "Paper is soaked and beaten with water into a smooth, even pulp." },
  { icon: Layers3, title: "Molding", text: "The pulp is pressed into molds that form the shape of each cell and post." },
  { icon: Wind, title: "Drying", text: "Freshly molded trays are dried until they reach their final strength." },
  { icon: SearchCheck, title: "Quality checking", text: "Trays are inspected for shape, fit and finish before they move on." },
  { icon: PackageCheck, title: "Packaging & dispatch", text: "Checked trays are stacked, packed and prepared for bulk dispatch." },
];

export default function FactorySection() {
  return (
    <section id="factory" className="bg-cream py-24 md:py-32" aria-label="Factory and manufacturing">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal>
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-forest/60">Factory & Manufacturing</p>
          <h2 className="mt-3 max-w-3xl font-heading text-4xl font-bold tracking-tight text-forest md:text-6xl">
            <MaskReveal lines={["Built on a simple,", "honest process."]} />
          </h2>
        </Reveal>

        <ol className="mt-14 grid gap-x-16 md:mt-20 md:grid-cols-2">
          {STEPS.map((step, i) => (
            <li key={step.title} className="border-t border-forest/10">
              <Reveal className="flex gap-5 py-8 md:gap-7 md:py-10">
                <span className="font-heading text-sm font-bold leading-7 tracking-[0.2em] text-forest/35">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="flex items-center gap-3 font-heading text-xl font-bold text-forest md:text-2xl">
                    <step.icon size={22} className="h-[22px] w-[22px] shrink-0 text-leaf" aria-hidden="true" />
                    {step.title}
                  </h3>
                  <p className="mt-2.5 max-w-md leading-relaxed text-charcoal/70">{step.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>

        {/* factory facts */}
        <Reveal className="mt-20">
          <div className="rounded-3xl border border-forest/10 bg-forest p-8 text-cream md:p-12">
            <h3 className="font-heading text-2xl font-bold md:text-3xl">Factory at a glance</h3>
            <dl className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
              {factoryFacts.map((f) => (
                <div key={f.label} className="rounded-2xl bg-cream/10 p-4">
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-cream/60">{f.label}</dt>
                  <dd className="mt-1.5 font-heading text-lg font-semibold text-yolk">{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
