"use client";

import { useEffect, useState } from "react";

export interface ViewportCapability {
  mounted: boolean;
  isMobile: boolean;
  isTablet: boolean;
  hasFinePointer: boolean;
  prefersReducedMotion: boolean;
  dpr: [number, number];
}

export function useViewportCapability(): ViewportCapability {
  const [state, setState] = useState<ViewportCapability>({
    mounted: false,
    isMobile: false,
    isTablet: false,
    hasFinePointer: false,
    prefersReducedMotion: false,
    dpr: [1, 1.5],
  });

  useEffect(() => {
    const update = () => {
      const width = window.innerWidth;
      const isMobile = width < 768;
      const isTablet = width >= 768 && width < 1024;
      const hasFinePointer = window.matchMedia(
        "(hover: hover) and (pointer: fine)"
      ).matches;
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      const maxDpr = isMobile ? 1.25 : Math.min(window.devicePixelRatio || 1, 2);
      setState({
        mounted: true,
        isMobile,
        isTablet,
        hasFinePointer,
        prefersReducedMotion,
        dpr: [1, maxDpr],
      });
    };

    update();
    window.addEventListener("resize", update, { passive: true });
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    motionQuery.addEventListener("change", update);

    return () => {
      window.removeEventListener("resize", update);
      motionQuery.removeEventListener("change", update);
    };
  }, []);

  return state;
}
