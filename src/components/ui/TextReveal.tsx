"use client";

import React, { useEffect, useRef } from "react";
import { gsap, registerGsapPlugins, SplitText } from "@/lib/gsap";

interface TextRevealProps {
  children: string;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
  mode?: "chars" | "words" | "lines";
  className?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  triggerOnScroll?: boolean;
  ready?: boolean;
}

export function TextReveal({
  children,
  as: Tag = "div",
  mode = "words",
  className = "",
  delay = 0,
  stagger = 0.03,
  duration = 0.8,
  triggerOnScroll = true,
  ready = true,
}: TextRevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!ready) return;
    const el = ref.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    registerGsapPlugins();

    let splitInstance: SplitText | null = null;
    const ctx = gsap.context(() => {
      splitInstance = SplitText.create(el, {
        type: mode === "chars" ? "chars,words" : mode === "words" ? "words" : "lines",
        mask: mode === "lines" ? "lines" : undefined,
      });

      const targets =
        mode === "chars"
          ? splitInstance.chars
          : mode === "words"
            ? splitInstance.words
            : splitInstance.lines;

      if (!targets || targets.length === 0) return;

      gsap.fromTo(
        targets,
        {
          yPercent: 95,
          opacity: 0,
          rotateX: -32,
          transformOrigin: "50% 100%",
        },
        {
          yPercent: 0,
          opacity: 1,
          rotateX: 0,
          duration,
          delay,
          stagger,
          ease: "power4.out",
          ...(triggerOnScroll
            ? {
                scrollTrigger: {
                  trigger: el,
                  start: "top 88%",
                  toggleActions: "play none none reverse",
                },
              }
            : {}),
        }
      );
    }, ref);

    return () => {
      splitInstance?.revert();
      ctx.revert();
    };
  }, [children, mode, delay, stagger, duration, triggerOnScroll, ready]);

  return (
    <Tag
      ref={ref as React.RefObject<never>}
      className={`perspective-1200 ${className}`}
    >
      {children}
    </Tag>
  );
}
