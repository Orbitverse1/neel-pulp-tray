// Editable product catalogue.
// The factory currently makes only the 30-cell egg tray (confirmed by the owner).
// Dimensions stay null until the factory confirms them, so the UI leaves that
// row out instead of showing a stand-in.

export interface Product {
  id: string;
  name: string;
  cells: number;
  rows: number;
  cols: number;
  dimensions: string | null;
  material: string;
}

export const products: Product[] = [
  {
    id: "tray-30",
    name: "30-Cell Egg Tray",
    cells: 30,
    rows: 5,
    cols: 6,
    dimensions: null,
    material: "Molded recycled paper pulp",
  },
];
