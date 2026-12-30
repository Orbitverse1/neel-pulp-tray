"use client";

import { useEffect, useState } from "react";

import { MessageCircle } from "lucide-react";

import Logo from "./Logo";
import { siteConfig, whatsappEnquiryUrl } from "@/lib/config";
import { products } from "@/lib/products";
import { scrollToSection } from "./SmoothScroll";

const NAV = [
  { label: "Home", href: "#home" },
  { label: "Products", href: "#products" },
  { label: "Process", href: "#process" },
  { label: "Factory", href: "#factory" },
  { label: "Sustainability", href: "#sustainability" },
  { label: "Contact", href: "#contact" },
];

export default function Footer() {
  // Deterministic across server/client render: 2026 fallback until mounted.
  const [year, setYear] = useState(2026);
  useEffect(() => setYear(new Date().getFullYear()), []);
  return (
    <footer className="border-t border-cream/10 bg-charcoal py-14 text-cream/80" aria-label="Footer">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Logo light />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/60">
              {siteConfig.tagline} Molded paper egg trays made for dependable everyday protection.
            </p>
          </div>

          <nav aria-label="Footer navigation">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-cream">Navigate</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(l.href);
                    }}
                    className="text-cream/60 transition-colors hover:text-yolk"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-cream">Products</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {products.map((p) => (
                <li key={p.id}>
                  <a
                    href="#products"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection("#products");
                    }}
                    className="text-cream/60 transition-colors hover:text-yolk"
                  >
                    {p.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-cream">Contact</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-cream/60">
              {siteConfig.phone && <li>{siteConfig.phone}</li>}
              {siteConfig.email && <li>{siteConfig.email}</li>}
              {siteConfig.address && <li className="leading-relaxed">{siteConfig.address}</li>}
              {!siteConfig.phone && !siteConfig.email && !siteConfig.address && (
                <li className="leading-relaxed">Contact details on request</li>
              )}
            </ul>
            {siteConfig.whatsappConfigured ? (
              <a
                href={whatsappEnquiryUrl("Hello NEEL PULP TRAY, I would like to enquire about bulk egg trays.")}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-full border border-yolk/50 px-4 py-2 text-xs font-semibold text-yolk transition-colors hover:bg-yolk hover:text-charcoal"
              >
                <MessageCircle size={14} className="h-4 w-4 md:h-[14px] md:w-[14px]" aria-hidden="true" />
                WhatsApp us
              </a>
            ) : (
              <button
                type="button"
                onClick={() => scrollToSection("#contact")}
                className="mt-4 inline-flex items-center gap-2 rounded-full border border-yolk/50 px-4 py-2 text-xs font-semibold text-yolk transition-colors hover:bg-yolk hover:text-charcoal"
              >
                <MessageCircle size={14} className="h-4 w-4 md:h-[14px] md:w-[14px]" aria-hidden="true" />
                WhatsApp us
              </button>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-cream/10 pt-6 text-xs text-cream/45 sm:flex-row">
          <p>
            &copy; {year} {siteConfig.brand}. All rights reserved.
          </p>
          <p>Paper egg tray manufacturing - bulk and B2B enquiries.</p>
        </div>
      </div>
    </footer>
  );
}
