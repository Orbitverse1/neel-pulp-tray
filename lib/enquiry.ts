"use client";

// Tiny event bridge so the product feature can preselect the product in the
// enquiry form without lifting the whole page into a client-side store.
export const PRODUCT_EVENT = "neel:select-product";

export function requestProduct(name: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<string>(PRODUCT_EVENT, { detail: name }));
}

export function onProductRequested(handler: (name: string) => void) {
  if (typeof window === "undefined") return () => {};
  const listener = (event: Event) => {
    const detail = (event as CustomEvent<string>).detail;
    if (detail) handler(detail);
  };
  window.addEventListener(PRODUCT_EVENT, listener);
  return () => window.removeEventListener(PRODUCT_EVENT, listener);
}
