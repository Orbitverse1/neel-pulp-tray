// Central editable site configuration.
// Values come from the NEXT_PUBLIC_* environment variables documented in
// .env.example. Contact details the factory has not confirmed stay null, and
// the UI leaves that row out instead of showing a stand-in.

const env = (value: string | undefined) => (value && value.trim() ? value.trim() : null);

export const siteConfig = {
  brand: "NEEL PULP TRAY",
  tagline: "Sustainable Packaging. Strong Protection.",

  // Contact details. Null until the real value is configured.
  phone: env(process.env.NEXT_PUBLIC_PHONE),
  whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "919000000000").replace(/\D/g, ""),
  // True once a real WhatsApp number is configured. Until then the WhatsApp
  // calls to action send visitors to the enquiry form instead of opening a
  // number that does not exist.
  whatsappConfigured: Boolean(env(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER)),
  email: env(process.env.NEXT_PUBLIC_EMAIL),
  address: env(process.env.NEXT_PUBLIC_FACTORY_ADDRESS),
  formEndpoint: process.env.NEXT_PUBLIC_FORM_ENDPOINT ?? "",
};

// Factory facts. Each value is one the site already states elsewhere on the page.
export const factoryFacts = [
  { label: "Product", value: "30-cell egg tray" },
  { label: "Material", value: "Molded recycled paper pulp" },
  { label: "Raw material", value: "Recovered paper" },
  { label: "Supply", value: "Bulk & B2B orders" },
  { label: "Dispatch", value: "Bulk dispatch" },
];

export function whatsappEnquiryUrl(message: string) {
  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
