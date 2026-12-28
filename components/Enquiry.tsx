"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { siteConfig, whatsappEnquiryUrl } from "@/lib/config";
import { products } from "@/lib/products";
import { onProductRequested } from "@/lib/enquiry";
import { Reveal } from "./Reveal";

interface FormState {
  name: string;
  company: string;
  phone: string;
  email: string;
  product: string;
  quantity: string;
  destination: string;
  message: string;
}

const EMPTY: FormState = {
  name: "",
  company: "",
  phone: "",
  email: "",
  product: "",
  quantity: "",
  destination: "",
  message: "",
};

type Errors = Partial<Record<keyof FormState, string>>;
type Status =
  | { kind: "idle" }
  | { kind: "invalid" }
  | { kind: "blocked"; message: string }
  | { kind: "ready"; message: string }
  | { kind: "backend-failed"; message: string };

export default function Enquiry() {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  // The product feature preselects the tray in this form.
  useEffect(
    () =>
      onProductRequested((name) => {
        setForm((current) => ({ ...current, product: name }));
        setErrors((current) => ({ ...current, product: undefined }));
      }),
    []
  );

  const set =
    (key: keyof FormState) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const { value } = event.target;
      setForm((current) => ({ ...current, [key]: value }));
      setErrors((current) => ({ ...current, [key]: undefined }));
      if (status.kind !== "idle") setStatus({ kind: "idle" });
    };

  const validate = (): Errors => {
    const next: Errors = {};
    if (!form.name.trim()) next.name = "Please enter your name.";

    const digits = form.phone.replace(/\D/g, "");
    if (digits.length < 10) next.phone = "Enter a phone number with at least 10 digits.";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      next.email = "Enter a valid email address, for example name@company.com.";
    }

    if (!form.product) next.product = "Choose the product you need.";

    const quantity = Number(form.quantity);
    if (!form.quantity.trim()) next.quantity = "Enter the quantity you need.";
    else if (!Number.isFinite(quantity) || !Number.isInteger(quantity) || quantity <= 0) {
      next.quantity = "Quantity must be a whole number greater than zero.";
    }

    if (!form.destination.trim()) next.destination = "Enter the delivery city or state.";
    return next;
  };

  const buildMessage = () =>
    [
      `Bulk enquiry - ${siteConfig.brand}`,
      `Name: ${form.name}`,
      form.company.trim() ? `Company: ${form.company}` : "",
      `Phone: ${form.phone}`,
      `Email: ${form.email}`,
      `Product: ${form.product}`,
      `Quantity: ${form.quantity}`,
      `Delivery destination: ${form.destination}`,
      form.message.trim() ? `Message: ${form.message}` : "",
    ]
      .filter(Boolean)
      .join("\n");

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(buildMessage());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      messageRef.current?.select();
    }
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setStatus({ kind: "invalid" });
      return;
    }

    setSubmitting(true);
    const text = buildMessage();

    // Optional backend. Only a response.ok counts as delivered.
    let backendFailed = false;
    if (siteConfig.formEndpoint) {
      try {
        const response = await fetch(siteConfig.formEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...form, brand: siteConfig.brand }),
        });
        backendFailed = !response.ok;
      } catch {
        backendFailed = true;
      }
    }

    const url = whatsappEnquiryUrl(text);
    if (!url) {
      // No WhatsApp number configured yet: hand the visitor the text instead.
      setStatus({
        kind: "blocked",
        message:
          "WhatsApp is not configured yet, so the enquiry could not be opened. Copy the enquiry below and send it to the factory directly.",
      });
      setSubmitting(false);
      return;
    }

    const opened = window.open(url, "_blank", "noopener,noreferrer");
    if (!opened) {
      setStatus({
        kind: "blocked",
        message:
          "Your browser blocked the WhatsApp window. Copy the enquiry below, or use the link to open WhatsApp yourself - nothing has been sent yet.",
      });
    } else if (backendFailed) {
      setStatus({
        kind: "backend-failed",
        message:
          "WhatsApp opened with your enquiry - press send there to deliver it. The backup form service did not confirm receipt, so treat WhatsApp as the delivery.",
      });
    } else {
      setStatus({
        kind: "ready",
        message: "WhatsApp opened in a new tab with your enquiry filled in. Press send there to submit it.",
      });
    }
    setSubmitting(false);
  };

  const field =
    "w-full rounded-xl border bg-cream px-4 py-3 text-sm text-charcoal placeholder:text-charcoal/40 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest";
  const border = (key: keyof FormState) =>
    errors[key] ? "border-[#a03d2a]" : "border-forest/15 focus:border-forest";

  const error = (key: keyof FormState) =>
    errors[key] ? (
      <p id={`${key}-error`} className="mt-1 text-xs font-medium text-[#a03d2a]">
        {errors[key]}
      </p>
    ) : null;

  const describe = (key: keyof FormState) => (errors[key] ? `${key}-error` : undefined);

  return (
    <section id="contact" className="bg-forest py-20 text-cream md:py-28" aria-label="Bulk enquiry and contact">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal>
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-cream/60">Bulk enquiry</p>
          <h2 className="mt-3 max-w-2xl font-heading text-3xl font-bold tracking-tight md:text-5xl">
            Tell us what you need.
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-cream/70">
            Share the quantity and delivery destination and we will come back with availability. The enquiry opens in
            WhatsApp for you to review and send - it is not sent from this page.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          {/* contact details */}
          <Reveal>
            <div className="space-y-6">
              {siteConfig.hasWhatsApp ? (
                <a
                  href={whatsappEnquiryUrl("Hello NEEL PULP TRAY, I would like to enquire about bulk egg trays.") ?? "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 rounded-full bg-yolk px-6 py-3.5 text-sm font-bold text-charcoal transition-colors duration-200 hover:bg-yolk/90"
                >
                  <MessageCircle size={17} aria-hidden="true" />
                  Message on WhatsApp
                </a>
              ) : (
                <p className="inline-flex items-center gap-2 rounded-full border border-cream/20 px-5 py-3 text-xs font-semibold text-cream/70">
                  <MessageCircle size={15} aria-hidden="true" />
                  WhatsApp number awaiting confirmation
                </p>
              )}

              <ul className="space-y-5 text-sm">
                <li className="flex items-start gap-3">
                  <Phone size={16} className="mt-0.5 shrink-0 text-yolk" aria-hidden="true" />
                  <span>
                    <span className="block text-xs uppercase tracking-wider text-cream/45">Phone</span>
                    {siteConfig.hasPhone ? (
                      <a href={`tel:${siteConfig.phone.replace(/\s/g, "")}`} className="font-medium hover:underline">
                        {siteConfig.phone}
                      </a>
                    ) : (
                      <span className="text-cream/60">Awaiting confirmation</span>
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <Mail size={16} className="mt-0.5 shrink-0 text-yolk" aria-hidden="true" />
                  <span>
                    <span className="block text-xs uppercase tracking-wider text-cream/45">Email</span>
                    {siteConfig.hasEmail ? (
                      <a href={`mailto:${siteConfig.email}`} className="font-medium hover:underline">
                        {siteConfig.email}
                      </a>
                    ) : (
                      <span className="text-cream/60">Awaiting confirmation</span>
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin size={16} className="mt-0.5 shrink-0 text-yolk" aria-hidden="true" />
                  <span>
                    <span className="block text-xs uppercase tracking-wider text-cream/45">Factory</span>
                    {siteConfig.hasAddress ? (
                      <span className="font-medium">{siteConfig.address}</span>
                    ) : (
                      <span className="text-cream/60">Address awaiting confirmation</span>
                    )}
                  </span>
                </li>
              </ul>
            </div>
          </Reveal>

          {/* form */}
          <Reveal delay={0.08}>
            <form onSubmit={submit} noValidate className="rounded-3xl bg-cream p-6 text-charcoal shadow-xl md:p-8">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="mb-1.5 block text-xs font-semibold text-charcoal/70">
                    Full name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="name"
                    className={`${field} ${border("name")}`}
                    value={form.name}
                    onChange={set("name")}
                    autoComplete="name"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={describe("name")}
                  />
                  {error("name")}
                </div>

                <div>
                  <label htmlFor="company" className="mb-1.5 block text-xs font-semibold text-charcoal/70">
                    Company
                  </label>
                  <input
                    id="company"
                    className={`${field} ${border("company")}`}
                    value={form.company}
                    onChange={set("company")}
                    autoComplete="organization"
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="mb-1.5 block text-xs font-semibold text-charcoal/70">
                    Phone <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    className={`${field} ${border("phone")}`}
                    value={form.phone}
                    onChange={set("phone")}
                    autoComplete="tel"
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={describe("phone")}
                  />
                  {error("phone")}
                </div>

                <div>
                  <label htmlFor="email" className="mb-1.5 block text-xs font-semibold text-charcoal/70">
                    Email <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    className={`${field} ${border("email")}`}
                    value={form.email}
                    onChange={set("email")}
                    autoComplete="email"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={describe("email")}
                  />
                  {error("email")}
                </div>

                <div>
                  <label htmlFor="product" className="mb-1.5 block text-xs font-semibold text-charcoal/70">
                    Product <span aria-hidden="true">*</span>
                  </label>
                  <select
                    id="product"
                    className={`${field} ${border("product")}`}
                    value={form.product}
                    onChange={set("product")}
                    aria-invalid={Boolean(errors.product)}
                    aria-describedby={describe("product")}
                  >
                    <option value="">Select a product</option>
                    {products.map((product) => (
                      <option key={product.id} value={product.name}>
                        {product.name}
                      </option>
                    ))}
                  </select>
                  {error("product")}
                </div>

                <div>
                  <label htmlFor="quantity" className="mb-1.5 block text-xs font-semibold text-charcoal/70">
                    Quantity <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="quantity"
                    inputMode="numeric"
                    className={`${field} ${border("quantity")}`}
                    value={form.quantity}
                    onChange={set("quantity")}
                    placeholder="e.g. 5000"
                    aria-invalid={Boolean(errors.quantity)}
                    aria-describedby={describe("quantity")}
                  />
                  {error("quantity")}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="destination" className="mb-1.5 block text-xs font-semibold text-charcoal/70">
                    Delivery destination <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="destination"
                    className={`${field} ${border("destination")}`}
                    value={form.destination}
                    onChange={set("destination")}
                    placeholder="City and state"
                    aria-invalid={Boolean(errors.destination)}
                    aria-describedby={describe("destination")}
                  />
                  {error("destination")}
                </div>
              </div>

              <div className="mt-4">
                <label htmlFor="message" className="mb-1.5 block text-xs font-semibold text-charcoal/70">
                  Message
                </label>
                <textarea
                  id="message"
                  rows={3}
                  className={`${field} ${border("message")} resize-none`}
                  value={form.message}
                  onChange={set("message")}
                  placeholder="Timeline, packaging needs, anything else."
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest px-6 py-3.5 text-sm font-semibold text-cream transition-colors duration-200 hover:bg-forest/90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Send size={16} aria-hidden="true" />
                {submitting ? "Opening WhatsApp..." : "Continue in WhatsApp"}
              </button>

              <p className="mt-3 text-center text-[11px] leading-relaxed text-charcoal/55">
                Nothing is stored on this site. Your enquiry opens in WhatsApp for you to review and send.
              </p>

              {status.kind !== "idle" && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`mt-4 rounded-xl p-3 text-xs leading-relaxed ${
                    status.kind === "invalid" || status.kind === "backend-failed"
                      ? "bg-[#a03d2a]/10 text-[#8a3323]"
                      : "bg-forest/5 text-forest"
                  }`}
                >
                  {status.kind === "invalid" ? "Please fix the highlighted fields." : status.message}

                  {(status.kind === "blocked" || status.kind === "backend-failed") && (
                    <div className="mt-3">
                      <textarea
                        ref={messageRef}
                        readOnly
                        rows={5}
                        value={buildMessage()}
                        className="w-full resize-none rounded-lg border border-forest/15 bg-cream px-3 py-2 font-mono text-[11px] text-charcoal"
                        aria-label="Your enquiry text, ready to copy"
                      />
                      <div className="mt-2 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={copyMessage}
                          className="inline-flex items-center gap-1.5 rounded-full bg-forest px-3.5 py-1.5 text-[11px] font-semibold text-cream"
                        >
                          {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                          {copied ? "Copied" : "Copy enquiry"}
                        </button>
                        {whatsappEnquiryUrl(buildMessage()) && (
                          <a
                            href={whatsappEnquiryUrl(buildMessage()) ?? "#"}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full border border-forest/25 px-3.5 py-1.5 text-[11px] font-semibold text-forest"
                          >
                            Open WhatsApp
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
