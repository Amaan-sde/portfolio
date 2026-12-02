"use client";

import React, { useEffect, useRef } from "react";
import { gsap, registerGsapPlugins } from "@/lib/gsap";

export type FolioMotionMode =
  | "page-lift"
  | "spine-left"
  | "spine-right"
  | "folio-expand"
  | "page-converge-left"
  | "page-converge-right";

interface StorybookSpreadProps {
  children: React.ReactNode;
  mode?: FolioMotionMode;
  className?: string;
  start?: string;
  end?: string;
}

export function StorybookSpread({
  children,
  mode = "page-lift",
  className = "",
  start = "top 92%",
  end = "top 50%",
}: StorybookSpreadProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    registerGsapPlugins();
    const el = ref.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const fromVars: gsap.TweenVars =
      mode === "spine-left"
        ? {
            x: 34,
            opacity: 0.12,
            clipPath: "inset(0 0 0 22%)",
          }
        : mode === "spine-right"
          ? {
              x: -34,
              opacity: 0.12,
              clipPath: "inset(0 22% 0 0)",
            }
          : mode === "folio-expand"
            ? {
                scale: 0.96,
                opacity: 0.15,
                clipPath: "inset(8% 4% 8% 4%)",
              }
            : mode === "page-converge-left"
              ? {
                  x: -44,
                  opacity: 0.15,
                }
              : mode === "page-converge-right"
                ? {
                    x: 44,
                    opacity: 0.15,
                  }
                : {
                    y: 42,
                    scale: 0.98,
                    opacity: 0.15,
                    clipPath: "inset(0 0 14% 0)",
                  };

    const ctx = gsap.context(() => {
      gsap.fromTo(el, fromVars, {
        x: 0,
        y: 0,
        scale: 1,
        opacity: 1,
        clipPath: "inset(0% 0% 0% 0%)",
        ease: "power2.out",
        scrollTrigger: {
          trigger: el,
          start,
          end,
          scrub: 0.65,
        },
      });
    }, ref);

    return () => ctx.revert();
  }, [mode, start, end]);

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}
