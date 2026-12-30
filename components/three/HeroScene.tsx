"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import StageLights from "./StageLights";
import EggTrayMesh from "./EggTrayMesh";
import { getEggGeometry } from "./egg";
import { createEggMaterial } from "./materials";
import { cellCenters, EGG_SEAT_Y } from "./tray";

const FOV = 32;
const CAM_Y = 3.4;
const CAM_Z = 12.6;
// Bounding width of the hero composition (stack + foreground tray) and the
// x its centre sits at, in the same local units.
const CONTENT_W = 8.4;
const CONTENT_CENTER_X = 1.8;
// Where the camera aims on desktop; the portrait fit re-centres on this.
const LOOK_X = 1.4;

function HeroProduct() {
  const eggGeo = getEggGeometry();
  const eggMat = useMemo(() => createEggMaterial(), []);
  const eggs: [number, number][] = useMemo(() => {
    const all = cellCenters(3, 4);
    return [all[1], all[5], all[9]];
  }, []);
  return (
    <group>
      {/* Main stack of trays */}
      <group position={[3.1, 0, -1.2]} rotation-y={0.35}>
        {[0, 1, 2, 3].map((i) => (
          <EggTrayMesh key={i} rows={3} cols={4} position={[0, i * 0.44, 0]} />
        ))}
      </group>
      {/* Foreground tray with a few eggs */}
      <group position={[0.4, 0, 2.0]} rotation-y={-0.5}>
        <EggTrayMesh rows={3} cols={4} />
        {eggs.map(([x, z], i) => (
          <mesh key={i} geometry={eggGeo} material={eggMat} position={[x, EGG_SEAT_Y, z]} castShadow />
        ))}
      </group>
    </group>
  );
}

function CameraDrift({ reduced }: { reduced: boolean }) {
  // Accumulate time from frame deltas instead of the wall clock: the canvas
  // stops rendering while it is off screen, and clock time would make the
  // camera jump to a new position when the visitor scrolls back up.
  const t = useRef(0);
  useFrame(({ camera }, delta) => {
    if (reduced) return;
    t.current += Math.min(delta, 0.05);
    const time = t.current;
    camera.position.x = Math.sin(time * 0.18) * 0.55;
    camera.position.y = CAM_Y + Math.sin(time * 0.12) * 0.22;
    camera.position.z = CAM_Z + Math.cos(time * 0.15) * 0.35;
    camera.lookAt(1.4, 0.7, 0);
  });
  return null;
}

// Portrait screens get a much narrower view of the same composition, which
// used to crop the stack down to one corner. Scale the whole group so its
// full width fits, then drop it into the space under the text block.
function HeroFit({ children }: { children: React.ReactNode }) {
  const size = useThree((s) => s.size);
  const aspect = size.width / Math.max(1, size.height);
  const visibleW = 2 * CAM_Z * Math.tan((FOV / 2) * (Math.PI / 180)) * aspect;
  const portrait = aspect < 1;
  // 0.8 leaves room for the foreground tray, which sits nearer the camera
  // than the flat 12.6 estimate and therefore projects larger.
  const scale = portrait ? THREE.MathUtils.clamp((visibleW * 0.8) / CONTENT_W, 0.26, 1) : 1;
  // Keep the composition centred on the camera's aim point, and drop it into
  // the band under the headline and buttons.
  const x = portrait ? LOOK_X - CONTENT_CENTER_X * scale : 0;
  const y = aspect < 0.85 ? -2.3 : 0;
  return (
    <group position={[x, y, 0]} scale={scale}>
      {children}
    </group>
  );
}

export default function HeroScene({
  reduced,
  dpr,
  shadows,
  antialias,
  frameloop,
  onCreated,
}: {
  reduced: boolean;
  dpr: number;
  shadows: boolean;
  antialias: boolean;
  frameloop: "always" | "demand" | "never";
  onCreated?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} className="absolute inset-0" aria-hidden="true">
      <Canvas
        dpr={dpr}
        shadows={shadows}
        frameloop={frameloop}
        camera={{ position: [0, CAM_Y, CAM_Z], fov: FOV }}
        gl={{ antialias, alpha: true, powerPreference: "high-performance" }}
        onCreated={onCreated}
      >
        <StageLights />
        <HeroFit>
          <HeroProduct />
          {/* Baked once: the trays never move, only the camera does. */}
          <ContactShadows position={[0, -0.36, 0]} opacity={0.42} scale={16} blur={2.6} far={4} color="#3a3125" frames={1} resolution={256} />
        </HeroFit>
        <fog attach="fog" args={["#f7f6f2", 16, 34]} />
        <CameraDrift reduced={reduced} />
      </Canvas>
    </div>
  );
}
