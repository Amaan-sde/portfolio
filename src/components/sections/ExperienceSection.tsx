"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { PORTFOLIO_CONFIG } from "@/data/portfolio";
import { gsap, registerGsapPlugins, ScrollTrigger } from "@/lib/gsap";
import { CodeTextReveal } from "@/components/ui/CodeTextReveal";

function BlueprintSchematic({ stepIndex }: { stepIndex: number }) {
  // 0 = Foundations (2021), 1 = Frontend & Mobile (2022), 2 = Full-Stack Cloud (2023), 3 = Creative 3D Lead (2025+)
  return (
    <div className="flex flex-col justify-between h-full">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3 font-code text-[10px] tracking-[0.22em] text-[var(--text-muted)]">
        <span>PAGE 03B // ARCHITECTURAL BLUEPRINT</span>
        <span className="text-[var(--accent-primary)]">
          STAGE 0{stepIndex + 1} / 04
        </span>
      </div>

      <div className="relative my-6 flex flex-1 items-center justify-center border border-[var(--border-subtle)] bg-[var(--bg-primary)]/55 p-6">
        <svg viewBox="0 0 380 280" className="w-full max-w-[360px]" fill="none">
          {/* Subtle Blueprint Grid */}
          <line x1="0" y1="140" x2="380" y2="140" stroke="var(--border-subtle)" strokeDasharray="3 4" />
          <line x1="190" y1="0" x2="190" y2="280" stroke="var(--border-subtle)" strokeDasharray="3 4" />

          {stepIndex === 0 && (
            <g>
              {/* Stage 01: Algorithmic Binary Tree & Traversal */}
              <path
                d="M190 48 L112 128 M190 48 L268 128 M112 128 L66 212 M112 128 L158 212 M268 128 L222 212 M268 128 L314 212"
                stroke="var(--accent-primary)"
                strokeWidth="1.6"
              />
              {[
                { x: 190, y: 48, t: "ROOT()" },
                { x: 112, y: 128, t: "C++ STL" },
                { x: 268, y: 128, t: "JAVA / PY" },
                { x: 66, y: 212, t: "GRAPH" },
                { x: 158, y: 212, t: "DP" },
                { x: 222, y: 212, t: "CLI" },
                { x: 314, y: 212, t: "SHADERS" },
              ].map((n, i) => (
                <g key={i}>
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r="16"
                    fill="var(--bg-surface)"
                    stroke="var(--accent-primary)"
                    strokeWidth="1.5"
                  />
                  <text
                    x={n.x}
                    y={n.y + 30}
                    textAnchor="middle"
                    fill="var(--text-secondary)"
                    fontSize="9"
                    fontFamily="monospace"
                  >
                    {n.t}
                  </text>
                </g>
              ))}
              <circle r="3.5" fill="var(--accent-primary)">
                <animateMotion dur="2.2s" repeatCount="indefinite" path="M190 48 L112 128 L66 212" />
              </circle>
            </g>
          )}

          {stepIndex === 1 && (
            <g>
              {/* Stage 02: Component Surfaces -> REST Gateway */}
              <path d="M90 88 L190 140 M90 192 L190 140 M190 140 L296 140" stroke="var(--accent-primary)" strokeWidth="1.6" />
              {[
                { x: 90, y: 88, label: "REACT WEB" },
                { x: 90, y: 192, label: "FLUTTER" },
                { x: 190, y: 140, label: "EXPRESS API" },
                { x: 296, y: 140, label: "MYSQL" },
              ].map((n, i) => (
                <g key={i}>
                  <rect
                    x={n.x - 42}
                    y={n.y - 18}
                    width="84"
                    height="36"
                    rx="3"
                    fill="var(--bg-surface)"
                    stroke="var(--accent-primary)"
                    strokeWidth="1.4"
                  />
                  <text
                    x={n.x}
                    y={n.y + 4}
                    textAnchor="middle"
                    fill="var(--text-primary)"
                    fontSize="9.5"
                    fontFamily="monospace"
                  >
                    {n.label}
                  </text>
                </g>
              ))}
              <circle r="3.5" fill="var(--accent-primary)">
                <animateMotion dur="2s" repeatCount="indefinite" path="M90 88 L190 140 L296 140" />
              </circle>
            </g>
          )}

          {stepIndex === 2 && (
            <g>
              {/* Stage 03: Nginx -> Node/Nest Services -> Redis + Mongo */}
              <path
                d="M72 140 L162 84 M72 140 L162 196 M162 84 L292 84 M162 196 L292 196 M162 84 L162 196"
                stroke="var(--accent-primary)"
                strokeWidth="1.6"
              />
              {[
                { x: 72, y: 140, label: "NGINX" },
                { x: 162, y: 84, label: "NODE SVC" },
                { x: 162, y: 196, label: "DOCKER" },
                { x: 292, y: 84, label: "REDIS" },
                { x: 292, y: 196, label: "MONGODB" },
              ].map((n, i) => (
                <g key={i}>
                  <rect
                    x={n.x - 38}
                    y={n.y - 17}
                    width="76"
                    height="34"
                    rx="3"
                    fill="var(--bg-surface)"
                    stroke={i === 0 ? "var(--accent-primary)" : "var(--accent-secondary)"}
                    strokeWidth="1.4"
                  />
                  <text
                    x={n.x}
                    y={n.y + 4}
                    textAnchor="middle"
                    fill="var(--text-primary)"
                    fontSize="9"
                    fontFamily="monospace"
                  >
                    {n.label}
                  </text>
                </g>
              ))}
              <circle r="3.5" fill="var(--accent-primary)">
                <animateMotion dur="1.8s" repeatCount="indefinite" path="M72 140 L162 84 L292 84" />
              </circle>
            </g>
          )}

          {stepIndex === 3 && (
            <g>
              {/* Stage 04: Next.js + Three.js WebGL + NestJS + Postgres + AWS */}
              <path
                d="M84 76 L190 140 M84 204 L190 140 M190 140 L300 76 M190 140 L300 204"
                stroke="var(--accent-primary)"
                strokeWidth="1.8"
              />
              {[
                { x: 84, y: 76, label: "NEXT.JS" },
                { x: 84, y: 204, label: "THREE.JS" },
                { x: 190, y: 140, label: "NESTJS CORE" },
                { x: 300, y: 76, label: "POSTGRES" },
                { x: 300, y: 204, label: "AWS CLOUD" },
              ].map((n, i) => (
                <g key={i}>
                  <rect
                    x={n.x - 42}
                    y={n.y - 18}
                    width="84"
                    height="36"
                    rx="3"
                    fill={i === 2 ? "var(--accent-primary)" : "var(--bg-surface)"}
                    stroke="var(--accent-primary)"
                    strokeWidth="1.5"
                  />
                  <text
                    x={n.x}
                    y={n.y + 4}
                    textAnchor="middle"
                    fill={i === 2 ? "var(--bg-primary)" : "var(--text-primary)"}
                    fontSize="9.5"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {n.label}
                  </text>
                </g>
              ))}
              <circle r="3.5" fill="var(--accent-primary)">
                <animateMotion dur="1.8s" repeatCount="indefinite" path="M84 76 L190 140 L300 76" />
              </circle>
              <circle r="3.5" fill="var(--accent-secondary)">
                <animateMotion dur="2.1s" repeatCount="indefinite" path="M84 204 L190 140 L300 204" />
              </circle>
            </g>
          )}
        </svg>
      </div>

      <div className="border-t border-[var(--border-subtle)] pt-3 font-code text-[11px] tracking-[0.16em] text-[var(--accent-secondary)]">
        {stepIndex === 0 && "01 // ALGORITHMIC & GRAPH FOUNDATIONS"}
        {stepIndex === 1 && "02 // MULTI-SURFACE CLIENT ARCHITECTURE"}
        {stepIndex === 2 && "03 // CONTAINERIZED SERVICES & CACHING"}
        {stepIndex === 3 && "04 // SPATIAL WEBGL & DISTRIBUTED SYSTEMS"}
      </div>
    </div>
  );
}

export function ExperienceSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pathLineRef = useRef<SVGLineElement>(null);
  const milestonesRef = useRef<Array<HTMLDivElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  // Chronological order: 2021 Foundations -> 2022 Frontend/Mobile -> 2023 Full-Stack -> 2025+ Creative Lead
  const chronologicalExperience = useMemo(
    () => [...PORTFOLIO_CONFIG.experience].reverse(),
    []
  );

  useEffect(() => {
    registerGsapPlugins();

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (pathLineRef.current) {
        gsap.fromTo(
          pathLineRef.current,
          { strokeDashoffset: 1000 },
          {
            strokeDashoffset: 0,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 68%",
              end: "bottom 75%",
              scrub: 0.7,
            },
          }
        );
      }

      milestonesRef.current.forEach((el, idx) => {
        if (!el) return;

        // Clean folio clip-path reveal (zero rotating rectangular cards!)
        gsap.fromTo(
          el,
          {
            clipPath: "inset(0 0 28% 0)",
            y: 28,
            opacity: 0.18,
          },
          {
            clipPath: "inset(0 0 0% 0)",
            y: 0,
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: el,
              start: "top 92%",
              end: "top 54%",
              scrub: 0.65,
            },
          }
        );

        ScrollTrigger.create({
          trigger: el,
          start: "top 52%",
          end: "bottom 48%",
          onEnter: () => setActiveIndex(idx),
          onEnterBack: () => setActiveIndex(idx),
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative overflow-x-clip bg-[var(--bg-primary)] py-28 sm:py-36 storybook-folio-page"
    >
      <div className="codex-hinge-edge absolute inset-x-0 top-0 h-px opacity-80" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-3 font-code text-xs tracking-[0.28em] text-[var(--accent-primary)]">
            <span className="h-px w-8 bg-[var(--accent-primary)]" />
            <span>CHAPTER 03 {"//"} EXPERIENCE & EVOLUTION</span>
          </div>
          <span className="font-code text-[10px] tracking-[0.24em] text-[var(--text-muted)]">
            FOLIO 05 — 06
          </span>
        </div>

        <div className="mb-16 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <CodeTextReveal
            as="h2"
            scrub
            className="font-monument text-4xl font-bold uppercase leading-[0.92] tracking-[0.02em] text-[var(--text-primary)] sm:text-6xl"
          >
            CHRONOLOGICAL EVOLUTION.
          </CodeTextReveal>
          <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
            Unfolding chronologically from early algorithmic foundations to
            distributed systems and spatial 3D engineering.
          </p>
        </div>

        <div className="relative grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-0">
          {/* Central Book Spine Seam */}
          <div
            aria-hidden="true"
            className="storybook-spine-seam pointer-events-none absolute bottom-0 left-[58.333%] top-0 hidden w-px lg:block"
          />

          {/* LEFT PAGE: Chronological Journal Conduit */}
          <div className="relative pl-9 sm:pl-12 lg:col-span-7 lg:pr-12">
            <div className="mb-8 font-code text-[10px] tracking-[0.22em] text-[var(--accent-secondary)]">
              PAGE 03A // CHRONOLOGICAL RECORD
            </div>

            <svg
              aria-hidden="true"
              className="pointer-events-none absolute bottom-4 left-2.5 top-12 w-4"
              viewBox="0 0 16 1000"
              preserveAspectRatio="none"
            >
              <line
                x1="8"
                y1="0"
                x2="8"
                y2="1000"
                stroke="var(--border-subtle)"
                strokeWidth="1.5"
              />
              <line
                ref={pathLineRef}
                x1="8"
                y1="0"
                x2="8"
                y2="1000"
                stroke="var(--accent-primary)"
                strokeWidth="2.5"
                strokeDasharray="1000"
                strokeDashoffset="1000"
              />
            </svg>

            <div className="flex flex-col gap-20">
              {chronologicalExperience.map((exp, idx) => {
                const isActive = activeIndex === idx;

                return (
                  <div
                    key={exp.id}
                    ref={(el) => {
                      milestonesRef.current[idx] = el;
                    }}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className="group relative will-change-transform"
                  >
                    <button
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Focus ${exp.role}`}
                      className={`absolute -left-[34px] top-1.5 flex h-5 w-5 items-center justify-center rounded-full border transition-all duration-300 sm:-left-[46px] ${
                        isActive
                          ? "scale-125 border-[var(--accent-primary)] bg-[var(--accent-primary)] shadow-[0_0_18px_var(--accent-primary)]"
                          : "border-[var(--border-subtle)] bg-[var(--bg-primary)]"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isActive
                            ? "bg-[var(--bg-primary)]"
                            : "bg-[var(--text-muted)]"
                        }`}
                      />
                    </button>

                    <div className="flex flex-wrap items-baseline gap-4 font-code text-xs tracking-[0.22em]">
                      <span className="text-[var(--accent-primary)]">
                        STEP 0{idx + 1}
                      </span>
                      <span className="text-[var(--text-muted)]">
                        {exp.period}
                      </span>
                    </div>

                    <h3
                      className={`mt-3 font-monument text-3xl font-bold uppercase tracking-wide transition-colors duration-300 sm:text-5xl ${
                        isActive
                          ? "text-[var(--text-primary)]"
                          : "text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {exp.role}
                    </h3>

                    <div className="mt-2 flex flex-wrap items-center gap-3 font-code text-xs text-[var(--accent-secondary)]">
                      <span>{exp.company}</span>
                      <span className="text-[var(--text-muted)]">{"//"}</span>
                      <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                        <MapPin className="h-3 w-3" />
                        {exp.location}
                      </span>
                    </div>

                    <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                      {exp.summary}
                    </p>

                    <ul className="mt-4 flex flex-col gap-2 border-l border-[var(--accent-primary)]/40 pl-4">
                      {exp.highlights.map((hl) => (
                        <li
                          key={hl}
                          className="text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm"
                        >
                          {hl}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 font-code text-[11px] text-[var(--text-primary)]">
                      {exp.stack.map((tech, tIdx) => (
                        <React.Fragment key={tech}>
                          <span>{tech}</span>
                          {tIdx < exp.stack.length - 1 && (
                            <span className="text-[var(--accent-primary)]">/</span>
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT PAGE: Sticky Architectural Blueprint Diagram (Zero Text Overlap) */}
          <div className="hidden lg:block lg:col-span-5 lg:pl-12">
            <div className="sticky top-28 h-[62vh]">
              <BlueprintSchematic stepIndex={activeIndex} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
