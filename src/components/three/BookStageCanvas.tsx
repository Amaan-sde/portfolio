"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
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
  isOccluded?: boolean;
  onAction: (action: BookInteractAction) => void;
  onHoverRegionChange: (label: string | null) => void;
}

export function BookStageCanvas({
  scrollProgressRef,
  selectedSkillId,
  activeExpIndex,
  isOccluded = false,
  onAction,
  onHoverRegionChange,
}: BookStageCanvasProps) {
  const { mounted, isMobile, prefersReducedMotion, dpr } =
    useViewportCapability();
  const { theme } = useTheme();
  const wrapRef = useRef<HTMLDivElement>(null);

  const [readyToMount, setReadyToMount] = useState(false);
  const [inView, setInView] = useState(false);
  const [pageHidden, setPageHidden] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  // Pre-fetch Book3DScene chunk once main Hero is interactive, but defer WebGL <Canvas>
  // mount until the user scrolls or approaches #codex-book so Hero 360° rotation never hits shader-compile stalls
  useEffect(() => {
    if (!mounted) return;
    let cancelled = false;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    const startPrefetch = () => {
      if (!cancelled) void import("./Book3DScene");
    };

    let idleId: number | undefined;
    const preFetchTimer = window.setTimeout(
      () => {
        if (typeof win.requestIdleCallback === "function") {
          idleId = win.requestIdleCallback(startPrefetch, { timeout: 2000 });
        } else {
          startPrefetch();
        }
      },
      prefersReducedMotion ? 50 : 1200
    );

    if (window.scrollY > 20 || inView) {
      const id = requestAnimationFrame(() => setReadyToMount(true));
      return () => {
        cancelled = true;
        window.clearTimeout(preFetchTimer);
        if (idleId !== undefined && typeof win.cancelIdleCallback === "function") {
          win.cancelIdleCallback(idleId);
        }
        cancelAnimationFrame(id);
      };
    }

    let done = false;
    const triggerReady = () => {
      if (done || cancelled) return;
      done = true;
      setReadyToMount(true);
    };

    const onScrollEarly = () => {
      if (window.scrollY > 20) triggerReady();
    };
    window.addEventListener("scroll", onScrollEarly, { passive: true });

    return () => {
      cancelled = true;
      window.clearTimeout(preFetchTimer);
      if (idleId !== undefined && typeof win.cancelIdleCallback === "function") {
        win.cancelIdleCallback(idleId);
      }
      window.removeEventListener("scroll", onScrollEarly);
    };
  }, [mounted, prefersReducedMotion, inView]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      const id = requestAnimationFrame(() => setInView(true));
      return () => cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin: "1100px 0px" }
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

  const shouldRenderActive = readyToMount && inView && !isOccluded && !pageHidden && !contextLost;

  return (
    <div ref={wrapRef} className="relative h-full w-full bg-[var(--bg-primary)]">
      {mounted && readyToMount && (
        <WebGLCanvasBoundary>
          <Canvas
            frameloop={shouldRenderActive ? "always" : "demand"}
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
        </WebGLCanvasBoundary>
      )}
    </div>
  );
}
