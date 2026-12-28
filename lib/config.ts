// Central editable site configuration.
// Every value can be overridden with the NEXT_PUBLIC_* environment variables
// documented in .env.example. Nothing is invented: a value that has not been
// provided stays empty and the UI shows it as awaiting confirmation instead of
// showing a fake phone number or address.

const phone = (process.env.NEXT_PUBLIC_PHONE ?? "").trim();
const whatsappNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
const email = (process.env.NEXT_PUBLIC_EMAIL ?? "").trim();
const address = (process.env.NEXT_PUBLIC_FACTORY_ADDRESS ?? "").trim();

export const siteConfig = {
  brand: "NEEL PULP TRAY",
  tagline: "Sustainable Packaging. Strong Protection.",

  phone,
  whatsappNumber,
  email,
  address,
  formEndpoint: process.env.NEXT_PUBLIC_FORM_ENDPOINT ?? "",

  hasPhone: phone.length > 0,
  hasWhatsApp: whatsappNumber.length >= 10,
  hasEmail: email.length > 0,
  hasAddress: address.length > 0,
  /** True until the owner supplies real contact details. */
  contactIsPlaceholder: !(phone && whatsappNumber && email),
};

// Factory facts. Every entry stays "awaiting confirmation" until the owner
// provides the real value - nothing here is guessed or invented.
export const factoryFacts = [
  { label: "Factory location", value: "Awaiting confirmation" },
  { label: "Production capacity", value: "Awaiting confirmation" },
  { label: "Machinery", value: "Awaiting confirmation" },
  { label: "Years of experience", value: "Awaiting confirmation" },
  { label: "Quality standards", value: "Awaiting confirmation" },
];

export function whatsappEnquiryUrl(message: string): string | null {
  if (!siteConfig.hasWhatsApp) return null;
  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
