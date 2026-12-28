"use client";

import {
  Component,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

/* ------------------------------------------------------------------ *
 * WebGL capability probe
 *
 * Done once, before any <Canvas> mounts. A WebGL context creation failure
 * inside React Three Fiber throws during render and takes the whole page
 * down with it, so the capability has to be known up front.
 * ------------------------------------------------------------------ */
let webglCache: boolean | null = null;

export function hasWebGL(): boolean {
  if (webglCache !== null) return webglCache;
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ??
      canvas.getContext("webgl") ??
      canvas.getContext("experimental-webgl");
    if (!gl) {
      webglCache = false;
      return false;
    }
    // Release the probe context immediately - browsers cap live contexts.
    const lose = (gl as WebGLRenderingContext).getExtension("WEBGL_lose_context");
    lose?.loseContext();
    webglCache = true;
    return true;
  } catch {
    webglCache = false;
    return false;
  }
}

/* ------------------------------------------------------------------ *
 * Error boundary
 * ------------------------------------------------------------------ */
interface BoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
  onError?: () => void;
}

export class SceneErrorBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    // Keep the rest of the page alive; the poster underneath takes over.
    console.warn("[scene] disabled after an error", error);
    this.props.onError?.();
  }

  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

/* ------------------------------------------------------------------ *
 * Guard: WebGL check + lazy mount + offscreen unmount + tab-hidden pause
 * ------------------------------------------------------------------ */
interface CanvasGuardProps {
  /** Rendered when 3D cannot or should not run (poster, static art). */
  fallback: ReactNode;
  /** The 3D scene. Mounted only while it is needed. */
  children: ReactNode;
  /** Disable 3D entirely (reduced motion, low-power devices). */
  disabled?: boolean;
  /** Start this far outside the viewport, in px. */
  rootMargin?: string;
  className?: string;
}

export default function CanvasGuard({
  fallback,
  children,
  disabled = false,
  rootMargin = "300px 0px",
  className = "",
}: CanvasGuardProps) {
  const holder = useRef<HTMLDivElement>(null);
  const [supported, setSupported] = useState(false);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(true);
  const [crashed, setCrashed] = useState(false);

  useEffect(() => {
    setSupported(hasWebGL());
  }, []);

  // Mount slightly before the section scrolls in, unmount once it is well
  // past, so at most one or two scenes hold a WebGL context at a time.
  useEffect(() => {
    const el = holder.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setNear(true);
      return;
    }
    const nearObs = new IntersectionObserver(
      (entries) => entries.forEach((e) => setNear(e.isIntersecting)),
      { rootMargin }
    );
    const farObs = new IntersectionObserver(
      (entries) => entries.forEach((e) => setNear(e.isIntersecting)),
      { rootMargin: "150% 0px 150% 0px" }
    );
    nearObs.observe(el);
    farObs.observe(el);
    return () => {
      nearObs.disconnect();
      farObs.disconnect();
    };
  }, [rootMargin]);

  // Free the GPU while the tab is in the background.
  useEffect(() => {
    const onVisibility = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const live = supported && !disabled && !crashed && near && visible;

  return (
    <div ref={holder} className={className}>
      <SceneErrorBoundary fallback={fallback} onError={() => setCrashed(true)}>
        {live ? children : fallback}
      </SceneErrorBoundary>
    </div>
  );
}
