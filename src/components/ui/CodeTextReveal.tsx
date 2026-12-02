"use client";

import React, { useEffect, useRef } from "react";
import { gsap, registerGsapPlugins, ScrollTrigger } from "@/lib/gsap";

interface CodeTextRevealProps {
  children: string;
  as?: "h1" | "h2" | "h3" | "p" | "div" | "span";
  className?: string;
  triggerOnScroll?: boolean;
  scrub?: boolean;
}

const CODE_GLYPHS = "{}<>/[];:=01*#";

export function CodeTextReveal({
  children,
  as: Tag = "h2",
  className = "",
  triggerOnScroll = true,
  scrub = false,
}: CodeTextRevealProps) {
  const elRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) {
      el.textContent = children;
      return;
    }

    registerGsapPlugins();

    const targetText = children;
    const len = targetText.length;

    const applyProgress = (rawP: number) => {
      const p = rawP >= 0.96 ? 1 : rawP <= 0.01 ? 0 : rawP;
      if (p === 1) {
        el.textContent = targetText;
        return;
      }
      const resolvedCount = Math.floor(p * len);
      let out = "";
      for (let i = 0; i < len; i++) {
        const ch = targetText[i];
        if (ch === " " || ch === "\n") {
          out += ch;
        } else if (i < resolvedCount) {
          out += ch;
        } else if (i < resolvedCount + 4) {
          const glyphIdx = (i * 7 + Math.floor(p * 37)) % CODE_GLYPHS.length;
          out += CODE_GLYPHS[glyphIdx];
        } else {
          out += "·";
        }
      }
      el.textContent = out;
    };

    const state = { progress: 0 };

    const ctx = gsap.context(() => {
      if (scrub) {
        gsap.fromTo(
          state,
          { progress: 0 },
          {
            progress: 1,
            ease: "none",
            onUpdate: () => applyProgress(state.progress),
            scrollTrigger: {
              trigger: el,
              start: "top 92%",
              end: "top 64%",
              scrub: 0.45,
              onLeave: () => applyProgress(1),
              onLeaveBack: () => applyProgress(0),
            },
          }
        );
      } else if (triggerOnScroll) {
        const tween = gsap.fromTo(
          state,
          { progress: 0 },
          {
            progress: 1,
            duration: 0.85,
            ease: "power2.out",
            onUpdate: () => applyProgress(state.progress),
            paused: true,
          }
        );

        ScrollTrigger.create({
          trigger: el,
          start: "top 90%",
          onEnter: () => tween.play(),
          onLeaveBack: () => tween.reverse(),
        });
      } else {
        gsap.fromTo(
          state,
          { progress: 0 },
          {
            progress: 1,
            duration: 0.95,
            ease: "power2.out",
            onUpdate: () => applyProgress(state.progress),
          }
        );
      }
    }, elRef);

    return () => {
      el.textContent = targetText;
      ctx.revert();
    };
  }, [children, triggerOnScroll, scrub]);

  return (
    <Tag ref={elRef as React.RefObject<never>} className={className}>
      {children}
    </Tag>
  );
}
