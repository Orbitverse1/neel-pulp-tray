"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { createTrayGeometry } from "./tray";
import { createKraftMaterial } from "./materials";

export default function EggTrayMesh({
  rows,
  cols,
  material,
  detail = 1,
  ...props
}: {
  rows: number;
  cols: number;
  material?: THREE.Material;
  // Geometry resolution multiplier. Distant background trays can drop to
  // ~0.45; the close-up scenes keep 1.
  detail?: number;
} & Omit<React.ComponentProps<"mesh">, "children">) {
  const geometry = useMemo(() => createTrayGeometry(rows, cols, 1, detail), [rows, cols, detail]);
  const fallback = useMemo(() => (material ? null : createKraftMaterial()), [material]);
  return <mesh geometry={geometry} material={material ?? fallback!} castShadow receiveShadow {...props} />;
}
