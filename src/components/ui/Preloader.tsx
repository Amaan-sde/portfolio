"use client";

import React, { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { PORTFOLIO_CONFIG } from "@/data/portfolio";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

export function Preloader() {
  const { setIntroComplete } = useSmoothScroll();
  const [hidden, setHidden] = useState(false);
  const [progress, setProgress] = useState(0);

  const topCurtainRef = useRef<HTMLDivElement>(null);
  const bottomCurtainRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      const id = requestAnimationFrame(() => {
        setProgress(100);
        setIntroComplete(true);
        setHidden(true);
      });
      return () => cancelAnimationFrame(id);
    }

    const counter = { value: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        setIntroComplete(true);
        setHidden(true);
      },
    });

    tl.to(counter, {
      value: 100,
      duration: 1.25,
      ease: "power2.inOut",
      onUpdate: () => {
        setProgress(Math.round(counter.value));
      },
    })
      .to(
        centerRef.current,
        {
          y: -12,
          opacity: 0,
          duration: 0.28,
          ease: "power2.in",
        },
        "+=0.06"
      )
      .to(
        topCurtainRef.current,
        {
          yPercent: -100,
          duration: 0.68,
          ease: "expo.inOut",
        },
        "-=0.04"
      )
      .to(
        bottomCurtainRef.current,
        {
          yPercent: 100,
          duration: 0.68,
          ease: "expo.inOut",
        },
        "<"
      );

    return () => {
      tl.kill();
    };
  }, [setIntroComplete]);

  if (hidden) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[9995] flex items-center justify-center overflow-hidden"
    >
      <div
        ref={topCurtainRef}
        className="absolute inset-x-0 top-0 h-1/2 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]"
      />
      <div
        ref={bottomCurtainRef}
        className="absolute inset-x-0 bottom-0 h-1/2 border-t border-[var(--border-subtle)] bg-[var(--bg-primary)]"
      />

      <div
        ref={centerRef}
        className="relative z-10 flex w-full max-w-sm flex-col items-center px-8 text-center"
      >
        <div className="font-code text-[10px] tracking-[0.34em] text-[var(--text-muted)]">
          {PORTFOLIO_CONFIG.identity.studioTitle}
        </div>

        <div className="mt-3 font-monument text-4xl font-bold tracking-[0.14em] text-[var(--text-primary)]">
          {PORTFOLIO_CONFIG.identity.name}
        </div>

        <div className="mt-6 h-px w-full overflow-hidden bg-[var(--border-subtle)]">
          <div
            className="h-full bg-[var(--accent-primary)] transition-all duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-3 flex w-full items-center justify-between font-code text-[10px] tracking-[0.22em] text-[var(--text-secondary)]">
          <span>INITIALIZING STUDIO</span>
          <span>{String(progress).padStart(2, "0")}%</span>
        </div>
      </div>
    </div>
  );
}
