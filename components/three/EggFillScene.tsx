"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import StageLights from "./StageLights";
import EggTrayMesh from "./EggTrayMesh";
import { createEggMaterial } from "./materials";
import { getEggGeometry } from "./egg";
import { cellCenters, EGG_SEAT_Y, trayDimensions } from "./tray";

const ROWS = 5;
const COLS = 6;
const COUNT = ROWS * COLS;
// Eggs enter at this height (base y) and fall smoothly into their cups.
// Capped so the visible drop path always stays inside the scene area,
// below the fixed site navbar.
const APPEAR_Y = 1.15;

const FOV = 33;
const TRAY_W = trayDimensions(ROWS, COLS).width;
// Portrait cameras hold this distance so the tray width is framed, not the
// tiny object-in-a-big-empty-box the old aspect correction produced.
const PORTRAIT_DIST = 12.6;

// Smooth downward fall: accelerates like a real drop, then one soft settle
// bounce on landing. Returns fraction of the drop completed (can dip below 1
// during the settle so the egg rebounds slightly above its seat).
function dropEase(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  if (t < 0.78) {
    const u = t / 0.78;
    return u * u;
  }
  const v = (t - 0.78) / 0.22;
  return 1 - Math.sin(v * Math.PI) * 0.05 * (1 - v);
}

// Deterministic organic fill order.
function fillOrder(n: number): number[] {
  const order = [...Array(n).keys()];
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

// Shared framing maths for the camera and the tray group.
function useFraming() {
  const size = useThree((s) => s.size);
  const aspect = size.width / Math.max(1, size.height);
  const portrait = aspect < 1;
  const visibleW = 2 * PORTRAIT_DIST * Math.tan((FOV / 2) * (Math.PI / 180)) * aspect;
  const scale = portrait
    ? THREE.MathUtils.clamp((visibleW * 0.9) / TRAY_W, 0.3, 1)
    : THREE.MathUtils.clamp(aspect / 1.15, 0.5, 1);
  return { aspect, portrait, scale };
}

// Eases the rendered progress toward the scroll position instead of snapping
// to it. Scroll arrives in bursts (and coarsely on touch), so the raw value
// makes the tray step; a short damp gives the motion momentum and an ease-out,
// and it keeps requesting frames until it settles, which is what reads as
// "smooth" in reference sites of this kind.
function DampProgress({
  target,
  value,
  damp = 0.15,
}: {
  target: React.MutableRefObject<number>;
  value: React.MutableRefObject<number>;
  damp?: number;
}) {
  const invalidate = useThree((s) => s.invalidate);
  useFrame(() => {
    const t = target.current;
    const v = value.current + (t - value.current) * damp;
    if (Math.abs(t - v) < 0.0003) {
      if (value.current !== t) {
        value.current = t;
        invalidate();
      }
      return;
    }
    value.current = v;
    invalidate();
  });
  return null;
}

function Eggs({ progressRef, reduced }: { progressRef: React.MutableRefObject<number>; reduced: boolean }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const centers = useMemo(() => cellCenters(ROWS, COLS), []);
  const order = useMemo(() => fillOrder(COUNT), []);
  const jitter = useMemo(() => [...Array(COUNT)].map((_, i) => (((i * 37) % 11) - 5) * 0.09), []);
  const eggGeo = getEggGeometry();
  const eggMat = useMemo(() => createEggMaterial(), []);

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const p = reduced ? 1 : THREE.MathUtils.clamp(progressRef.current, 0, 1);
    for (let k = 0; k < COUNT; k++) {
      const idx = order[k];
      const [x, z] = centers[idx];
      // one-by-one staggered windows: fills during 0..0.96 of progress
      const start = (k / COUNT) * 0.72;
      const dur = 0.24;
      const t = THREE.MathUtils.clamp((p - start) / dur, 0, 1);
      const seatY = EGG_SEAT_Y;
      const y = seatY + (1 - dropEase(t)) * (APPEAR_Y - seatY);
      const scale = t <= 0 ? 0.0001 : Math.min(1, t * 8);
      dummy.position.set(x, y, z);
      dummy.rotation.set((1 - t) * jitter[idx], (1 - t) * jitter[idx] * 1.6, (1 - t) * jitter[idx] * 0.7);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={meshRef} args={[eggGeo, eggMat, COUNT]} castShadow frustumCulled={false} />;
}

function CameraMove({ progressRef, reduced }: { progressRef: React.MutableRefObject<number>; reduced: boolean }) {
  const { portrait } = useFraming();
  const pos = useRef(new THREE.Vector3());
  const sm = (t: number) => t * t * (3 - 2 * t);

  useFrame(({ camera }) => {
    const p = reduced ? 1 : THREE.MathUtils.clamp(progressRef.current, 0, 1);
    const inT = sm(THREE.MathUtils.clamp(p / 0.8, 0, 1));
    const outT = sm(THREE.MathUtils.clamp((p - 0.8) / 0.2, 0, 1));

    if (portrait) {
      // Fixed distance, so the tray keeps filling the phone width the whole
      // way through the fill and can never clip at the sides. The camera just
      // rises and drifts sideways for a little parallax.
      const elev = THREE.MathUtils.lerp(0.88, 1.02, inT) - 0.06 * outT;
      const z = PORTRAIT_DIST / Math.sqrt(1 + elev * elev);
      const x = THREE.MathUtils.lerp(1.5, 0.45, inT);
      pos.current.set(x, elev * z, z);
      camera.position.copy(pos.current);
      camera.lookAt(0, 0.55, 0);
      return;
    }

    // dolly in during the fill, then pull back once the tray is full
    const aspectFix = THREE.MathUtils.clamp(1.25 / (camera as THREE.PerspectiveCamera).aspect, 1, 2.1);
    const z = THREE.MathUtils.lerp(THREE.MathUtils.lerp(11.2, 7.4, inT), 12.4, outT);
    const y = THREE.MathUtils.lerp(THREE.MathUtils.lerp(6.6, 4.6, inT), 7.2, outT);
    const x = THREE.MathUtils.lerp(2.2, 0.4, inT);
    pos.current.set(x * aspectFix, y * aspectFix, z * aspectFix);
    camera.position.copy(pos.current);
    camera.lookAt(0, -0.35, 0);
  });
  return null;
}

// Fills the screen width on portrait phones; unchanged on desktop.
function ResponsiveGroup({ children }: { children: React.ReactNode }) {
  const { scale } = useFraming();
  return <group scale={scale}>{children}</group>;
}

// The whole section is driven by scroll progress, so it renders exactly one
// frame per scroll tick instead of running a 60fps loop in the background.
function ScrollInvalidate() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const onScroll = () => invalidate();
    window.addEventListener("scroll", onScroll, { passive: true });
    invalidate();
    return () => window.removeEventListener("scroll", onScroll);
  }, [invalidate]);
  return null;
}

export default function EggFillScene({
  progressRef,
  reduced,
  dpr,
  shadows,
  antialias,
  frameloop,
}: {
  progressRef: React.MutableRefObject<number>;
  reduced: boolean;
  dpr: number;
  shadows: boolean;
  antialias: boolean;
  frameloop: "always" | "demand" | "never";
}) {
  const damped = useRef(reduced ? 1 : 0);
  return (
    <Canvas
      dpr={dpr}
      shadows={shadows}
      frameloop={frameloop}
      camera={{ position: [2.2, 6.6, 11.2], fov: FOV }}
      gl={{ antialias, powerPreference: "high-performance" }}
    >
      <DampProgress target={progressRef} value={damped} />
      <color attach="background" args={["#f3eee1"]} />
      <fog attach="fog" args={["#f3eee1", 16, 34]} />
      <StageLights />
      <ResponsiveGroup>
        <EggTrayMesh rows={ROWS} cols={COLS} />
        <Eggs progressRef={damped} reduced={reduced} />
      </ResponsiveGroup>
      <ContactShadows position={[0, -0.42, 0]} opacity={0.4} scale={18} blur={2.4} far={4} color="#3a3125" resolution={256} />
      <CameraMove progressRef={damped} reduced={reduced} />
      <ScrollInvalidate />
    </Canvas>
  );
}
