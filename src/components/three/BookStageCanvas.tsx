"use client";

import React, { Suspense } from "react";
import dynamic from "next/dynamic";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { WebGLCanvasBoundary } from "./WebGLCanvasBoundary";
import { useViewportCapability } from "@/hooks/useViewportCapability";
import { useTheme } from "@/components/providers/ThemeProvider";
import type { BookInteractAction } from "./Book3DScene";

const Book3DScene = dynamic(
  () => import("./Book3DScene").then((m) => m.Book3DScene),
  { ssr: false }
);

interface BookStageCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  selectedSkillId: string;
  activeExpIndex: number;
  onAction: (action: BookInteractAction) => void;
  onHoverRegionChange: (label: string | null) => void;
}

export function BookStageCanvas({
  scrollProgressRef,
  selectedSkillId,
  activeExpIndex,
  onAction,
  onHoverRegionChange,
}: BookStageCanvasProps) {
  const { mounted, isMobile, prefersReducedMotion, dpr } =
    useViewportCapability();
  const { theme } = useTheme();

  if (!mounted) {
    return <div className="h-full w-full bg-[var(--bg-primary)]" />;
  }

  return (
    <WebGLCanvasBoundary>
      <div className="h-full w-full">
        <Canvas
          shadows={!isMobile}
          dpr={dpr}
          camera={{
            position: [0, 0.52, isMobile ? 9.8 : 6.45],
            fov: isMobile ? 46 : 42,
            near: 0.1,
            far: 45,
          }}
          gl={{
            antialias: !isMobile,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: theme === "dark" ? 1.18 : 1.04,
          }}
        >
          <Suspense fallback={null}>
            <Book3DScene
              scrollProgressRef={scrollProgressRef}
              theme={theme}
              isMobile={isMobile}
              prefersReducedMotion={prefersReducedMotion}
              selectedSkillId={selectedSkillId}
              activeExpIndex={activeExpIndex}
              onAction={onAction}
              onHoverRegionChange={onHoverRegionChange}
            />
          </Suspense>
        </Canvas>
      </div>
    </WebGLCanvasBoundary>
  );
}
