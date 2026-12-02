"use client";

import React, { Suspense } from "react";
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

  if (!mounted) {
    return (
      <div className="absolute inset-0 bg-[var(--bg-primary)]" />
    );
  }

  return (
    <WebGLCanvasBoundary>
      <div
        data-cursor-mode={exploreMode ? "room" : undefined}
        className="absolute inset-0"
      >
        <Canvas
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
      </div>
    </WebGLCanvasBoundary>
  );
}
