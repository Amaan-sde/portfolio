"use client";

import React, { useEffect, useRef } from "react";
import { gsap, registerGsapPlugins } from "@/lib/gsap";

interface DataStreamBridgeProps {
  fromLabel: string;
  operation: string;
  toLabel: string;
}

export function DataStreamBridge({
  fromLabel,
  operation,
  toLabel,
}: DataStreamBridgeProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackARef = useRef<SVGPathElement>(null);
  const trackBRef = useRef<SVGPathElement>(null);
  const packetARef = useRef<SVGCircleElement>(null);
  const packetBRef = useRef<SVGCircleElement>(null);
  const tokenRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    registerGsapPlugins();
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      [trackARef.current, trackBRef.current].forEach((path, idx) => {
        if (!path) return;
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(path, {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: {
            trigger: wrapRef.current,
            start: "top 92%",
            end: "bottom 35%",
            scrub: 0.55 + idx * 0.15,
          },
        });
      });

      if (packetARef.current) {
        gsap.fromTo(
          packetARef.current,
          { attr: { cy: 0 } },
          {
            attr: { cy: 132 },
            ease: "none",
            scrollTrigger: {
              trigger: wrapRef.current,
              start: "top 92%",
              end: "bottom 35%",
              scrub: 0.55,
            },
          }
        );
      }

      if (packetBRef.current) {
        gsap.fromTo(
          packetBRef.current,
          { attr: { cy: 0 } },
          {
            attr: { cy: 132 },
            ease: "none",
            scrollTrigger: {
              trigger: wrapRef.current,
              start: "top 88%",
              end: "bottom 30%",
              scrub: 0.7,
            },
          }
        );
      }

      if (tokenRef.current) {
        gsap.fromTo(
          tokenRef.current,
          { opacity: 0.2, x: -16 },
          {
            opacity: 1,
            x: 0,
            ease: "none",
            scrollTrigger: {
              trigger: wrapRef.current,
              start: "top 88%",
              end: "bottom 42%",
              scrub: 0.6,
            },
          }
        );
      }
    }, wrapRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="relative flex items-center justify-center border-y border-[var(--border-subtle)] bg-[var(--bg-secondary)] py-3"
    >
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <span className="font-code text-[10px] tracking-[0.22em] text-[var(--text-muted)]">
          {fromLabel}
        </span>

        <div className="flex items-center gap-4">
          <svg width="64" height="132" viewBox="0 0 64 132" fill="none">
            <path
              d="M20 0 C 20 44, 12 88, 20 132"
              stroke="var(--border-subtle)"
              strokeWidth="1"
            />
            <path
              d="M44 0 C 44 44, 52 88, 44 132"
              stroke="var(--border-subtle)"
              strokeWidth="1"
            />
            <path
              ref={trackARef}
              d="M20 0 C 20 44, 12 88, 20 132"
              stroke="var(--accent-primary)"
              strokeWidth="1.8"
            />
            <path
              ref={trackBRef}
              d="M44 0 C 44 44, 52 88, 44 132"
              stroke="var(--accent-secondary)"
              strokeWidth="1.4"
            />
            <circle
              ref={packetARef}
              cx="20"
              cy="0"
              r="3"
              fill="var(--accent-primary)"
            />
            <circle
              ref={packetBRef}
              cx="44"
              cy="0"
              r="2.5"
              fill="var(--accent-secondary)"
            />
          </svg>

          <div
            ref={tokenRef}
            className="hidden sm:flex items-center gap-2 font-code text-[10px] tracking-[0.2em] text-[var(--accent-primary)]"
          >
            <span>{"=>"}</span>
            <span>{operation}</span>
          </div>
        </div>

        <span className="font-code text-[10px] tracking-[0.22em] text-[var(--accent-secondary)]">
          {toLabel}
        </span>
      </div>
    </div>
  );
}
