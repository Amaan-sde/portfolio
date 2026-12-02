"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { WebGLCanvasBoundary } from "./WebGLCanvasBoundary";
import { useViewportCapability } from "@/hooks/useViewportCapability";
import { useTheme } from "@/components/providers/ThemeProvider";
import type { HeroRoomInteraction } from "./HeroWorkspaceScene";

const HeroWorkspaceScene = dynamic(
  () => import("./HeroWorkspaceScene").then((m) => m.HeroWorkspaceScene),
  { ssr: false }
);

interface HeroWorkspaceCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  exploreMode: boolean;
  resetSignal: number;
  onObjectInteract: (info: HeroRoomInteraction) => void;
}

export function HeroWorkspaceCanvas({
  scrollProgressRef,
  exploreMode,
  resetSignal,
  onObjectInteract,
}: HeroWorkspaceCanvasProps) {
  const { mounted, isMobile, prefersReducedMotion, dpr } =
    useViewportCapability();
  const { theme } = useTheme();
  const wrapRef = useRef<HTMLDivElement>(null);

  const [inView, setInView] = useState(true);
  const [pageHidden, setPageHidden] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin: "40px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVis = () => setPageHidden(document.hidden);
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const shouldRenderActive = (inView || exploreMode) && !pageHidden && !contextLost;

  return (
    <div
      ref={wrapRef}
      data-cursor-mode={exploreMode ? "room" : undefined}
      style={{ touchAction: exploreMode ? "none" : "pan-y" }}
      className="absolute inset-0 bg-[var(--bg-primary)]"
    >
      {mounted && (
        <WebGLCanvasBoundary>
          <Canvas
            frameloop={shouldRenderActive ? "always" : "demand"}
            shadows={!isMobile}
            dpr={dpr}
            camera={{
              position: [0.55, 0.88, isMobile ? 3.45 : 2.75],
              fov: isMobile ? 54 : 44,
              near: 0.1,
              far: 45,
            }}
            gl={{
              antialias: !isMobile,
              powerPreference: "high-performance",
              alpha: false,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: theme === "dark" ? 1.18 : 1.06,
            }}
            onCreated={({ gl }) => {
              const canvas = gl.domElement;
              const handleLost = (e: Event) => {
                e.preventDefault();
                setContextLost(true);
              };
              const handleRestored = () => {
                setContextLost(false);
              };
              canvas.addEventListener("webglcontextlost", handleLost, false);
              canvas.addEventListener("webglcontextrestored", handleRestored, false);
            }}
          >
            <Suspense fallback={null}>
              <HeroWorkspaceScene
                scrollProgressRef={scrollProgressRef}
                isMobile={isMobile}
                prefersReducedMotion={prefersReducedMotion}
                theme={theme}
                exploreMode={exploreMode}
                resetSignal={resetSignal}
                onObjectInteract={onObjectInteract}
              />
            </Suspense>
          </Canvas>
        </WebGLCanvasBoundary>
      )}
    </div>
  );
}
