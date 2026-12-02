"use client";

import React, { useEffect, useRef } from "react";
import { PORTFOLIO_CONFIG } from "@/data/portfolio";
import { gsap, registerGsapPlugins } from "@/lib/gsap";
import { CodeTextReveal } from "@/components/ui/CodeTextReveal";
import { StorybookSpread } from "@/components/ui/StorybookSpread";

const CODE_SNIPPET = [
  "const engineer = compileIdentity({",
  "  name: 'AMAAN KHAN',",
  "  domains: ['Full-Stack', 'AI Systems', 'WebGL'],",
  "  craft: 'Spatial Depth & Precision',",
  "});",
];

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const codeBlockRef = useRef<HTMLDivElement>(null);
  const cursorLineRef = useRef<HTMLDivElement>(null);
  const spineRef = useRef<HTMLDivElement>(null);
  const astPathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    registerGsapPlugins();
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (spineRef.current) {
        gsap.fromTo(
          spineRef.current,
          { scaleY: 0.1, opacity: 0.2 },
          {
            scaleY: 1,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 82%",
              end: "top 30%",
              scrub: 0.6,
            },
          }
        );
      }

      if (codeBlockRef.current) {
        gsap.fromTo(
          codeBlockRef.current.children,
          { opacity: 0.14, x: -16 },
          {
            opacity: 1,
            x: 0,
            stagger: 0.14,
            ease: "power2.out",
            scrollTrigger: {
              trigger: codeBlockRef.current,
              start: "top 88%",
              end: "top 44%",
              scrub: 0.65,
            },
          }
        );
      }

      if (cursorLineRef.current) {
        gsap.fromTo(
          cursorLineRef.current,
          { y: 0 },
          {
            y: 108,
            ease: "none",
            scrollTrigger: {
              trigger: codeBlockRef.current,
              start: "top 85%",
              end: "top 44%",
              scrub: 0.6,
            },
          }
        );
      }

      if (astPathRef.current) {
        const len = astPathRef.current.getTotalLength();
        gsap.set(astPathRef.current, {
          strokeDasharray: len,
          strokeDashoffset: len,
        });
        gsap.to(astPathRef.current, {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: {
            trigger: codeBlockRef.current,
            start: "top 80%",
            end: "top 34%",
            scrub: 0.7,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative overflow-hidden bg-[var(--bg-primary)] py-28 sm:py-36 storybook-folio-page"
    >
      {/* Illuminated Top Folio Edge */}
      <div className="codex-hinge-edge absolute inset-x-0 top-0 h-px opacity-80" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        {/* Book Chapter Header Folio */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-3 font-code text-xs tracking-[0.28em] text-[var(--accent-primary)]">
            <span className="h-px w-8 bg-[var(--accent-primary)]" />
            <span>CHAPTER 01 {"//"} THE IDENTITY</span>
          </div>
          <span className="font-code text-[10px] tracking-[0.24em] text-[var(--text-muted)]">
            FOLIO 01 — 02
          </span>
        </div>

        <CodeTextReveal
          as="h2"
          scrub
          className="max-w-5xl font-monument text-4xl font-bold uppercase leading-[0.92] tracking-[0.02em] text-[var(--text-primary)] sm:text-6xl lg:text-7xl"
        >
          {PORTFOLIO_CONFIG.about.headline}
        </CodeTextReveal>

        {/* Two-Page Digital Journal Spread with Central Illuminated Book Spine */}
        <div className="relative mt-16 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-0">
          {/* Central Illuminated Book Spine Seam */}
          <div
            ref={spineRef}
            aria-hidden="true"
            className="storybook-spine-seam pointer-events-none absolute bottom-0 left-[41.666%] top-0 hidden w-px origin-top lg:block"
          />

          {/* LEFT PAGE: Code Specification + Clean Inline AST Diagram */}
          <StorybookSpread
            mode="spine-left"
            className="flex flex-col justify-between gap-10 lg:col-span-5 lg:pr-12"
          >
            <div>
              <div className="mb-3 font-code text-[10px] tracking-[0.24em] text-[var(--accent-secondary)]">
                PAGE 01A // IDENTITY_DEFINITION.TS
              </div>
              <div className="relative border-l-2 border-[var(--accent-primary)] pl-5 py-2">
                <div
                  ref={cursorLineRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-[5px] top-3 h-5 w-2 bg-[var(--accent-primary)] shadow-[0_0_10px_var(--accent-primary)]"
                />
                <div
                  ref={codeBlockRef}
                  className="flex flex-col gap-2 font-code text-xs leading-relaxed sm:text-sm"
                >
                  {CODE_SNIPPET.map((line, i) => (
                    <div key={i} className="flex gap-4">
                      <span className="select-none text-[var(--text-muted)]">
                        0{i + 1}
                      </span>
                      <span
                        className={
                          i === 1
                            ? "text-[var(--accent-primary)]"
                            : i === 2
                              ? "text-[var(--accent-secondary)]"
                              : "text-[var(--text-primary)]"
                        }
                      >
                        {line}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Clean Dedicated AST Diagram (Never Behind Paragraphs) */}
            <div className="border-t border-[var(--border-subtle)] pt-6">
              <div className="mb-4 flex items-center justify-between font-code text-[10px] tracking-[0.22em] text-[var(--text-muted)]">
                <span>AST // SYNTAX PARSE TREE</span>
                <span className="text-[var(--accent-primary)]">VALIDATED</span>
              </div>
              <svg
                viewBox="0 0 360 118"
                className="w-full max-w-sm"
                fill="none"
              >
                <path
                  ref={astPathRef}
                  d="M180 18 L92 58 M180 18 L268 58 M92 58 L46 98 M92 58 L138 98 M268 58 L222 98 M268 58 L314 98"
                  stroke="var(--accent-primary)"
                  strokeWidth="1.4"
                />
                {[
                  { x: 180, y: 18, label: "compileIdentity()" },
                  { x: 92, y: 58, label: "domains[]" },
                  { x: 268, y: 58, label: "architecture" },
                  { x: 46, y: 98, label: "FullStack" },
                  { x: 138, y: 98, label: "AI_Sys" },
                  { x: 222, y: 98, label: "WebGL" },
                  { x: 314, y: 98, label: "Motion" },
                ].map((n, i) => (
                  <g key={i}>
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r="5"
                      fill="var(--bg-primary)"
                      stroke="var(--accent-primary)"
                      strokeWidth="1.5"
                    />
                    <text
                      x={n.x}
                      y={n.y + (i === 0 ? -10 : 16)}
                      textAnchor="middle"
                      fill="var(--text-secondary)"
                      fontSize="9"
                      fontFamily="monospace"
                    >
                      {n.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </StorybookSpread>

          {/* RIGHT PAGE: Unobstructed Editorial Identity & Specs */}
          <StorybookSpread
            mode="spine-right"
            className="flex flex-col gap-8 lg:col-span-7 lg:pl-12"
          >
            <div className="font-code text-[10px] tracking-[0.24em] text-[var(--accent-secondary)]">
              PAGE 01B // ARCHITECTURAL MANIFESTO
            </div>

            <p className="font-tech text-2xl font-medium leading-snug text-[var(--text-primary)] sm:text-3xl">
              {PORTFOLIO_CONFIG.about.lead}
            </p>

            <div className="flex flex-col gap-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              {PORTFOLIO_CONFIG.about.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-6 border-y border-[var(--border-subtle)] py-6 sm:grid-cols-3">
              {PORTFOLIO_CONFIG.about.principles.map((item) => (
                <div key={item.title} className="flex flex-col gap-2">
                  <span className="font-code text-[10px] tracking-[0.22em] text-[var(--accent-primary)]">
                    {item.index}
                  </span>
                  <h3 className="font-tech text-sm font-semibold text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {PORTFOLIO_CONFIG.about.specifications.map((spec) => (
                <div
                  key={spec.code}
                  className="flex items-baseline justify-between border-b border-[var(--border-subtle)] py-2.5"
                >
                  <span className="font-code text-[10px] tracking-[0.2em] text-[var(--accent-primary)]">
                    {spec.code}
                  </span>
                  <span className="font-tech text-sm font-medium text-[var(--text-primary)]">
                    {spec.value}
                  </span>
                </div>
              ))}
            </div>
          </StorybookSpread>
        </div>
      </div>
    </section>
  );
}
