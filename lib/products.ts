// Editable product catalogue.
// IMPORTANT: the factory currently makes only the 30-cell egg tray
// (confirmed by the owner). Anything the owner has not confirmed is listed
// as awaiting confirmation instead of being filled in with a guess.

export interface Spec {
  label: string;
  value: string;
  /** True while the value still needs the factory owner to confirm it. */
  pending?: boolean;
}

export interface Product {
  id: string;
  name: string;
  cells: number;
  rows: number;
  cols: number;
  material: string;
  summary: string;
  specs: Spec[];
}

export const products: Product[] = [
  {
    id: "tray-30",
    name: "30-Cell Egg Tray",
    cells: 30,
    rows: 5,
    cols: 6,
    material: "Molded recycled paper pulp",
    summary:
      "A single-piece molded pulp tray with 30 egg cells and raised divider posts, made for stacking and everyday handling.",
    specs: [
      { label: "Cells", value: "30 (5 × 6)" },
      { label: "Material", value: "Molded recycled paper pulp" },
      { label: "Colour", value: "Natural kraft" },
      { label: "Dimensions", value: "Awaiting confirmation from the factory", pending: true },
      { label: "Tray weight", value: "Awaiting confirmation from the factory", pending: true },
      { label: "Minimum order quantity", value: "Awaiting confirmation from the factory", pending: true },
      { label: "Packaging", value: "Awaiting confirmation from the factory", pending: true },
    ],
  },
];

export const primaryProduct = products[0];
