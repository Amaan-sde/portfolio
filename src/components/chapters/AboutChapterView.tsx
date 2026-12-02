"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { PORTFOLIO_CONFIG } from "@/data/portfolio";
import { SpatialLayer } from "@/components/ui/SpatialLayer";
import { KineticHeadline } from "@/components/ui/KineticHeadline";

interface AboutChapterViewProps {
  progress: number;
  alpha: number;
  onNextChapter: () => void;
}

const CODE_LINES = [
  "const engineer = compileIdentity({",
  "  name: 'AMAAN KHAN',",
  "  domains: ['Full-Stack', 'AI Systems', 'WebGL'],",
  "  craft: 'Spatial Depth & Precision',",
  "  mindset: 'Build. Refine. Ship.',",
  "});",
];

function gate(p: number, start: number, end: number): number {
  return Math.max(0, Math.min(1, (p - start) / Math.max(0.001, end - start)));
}

export function AboutChapterView({
  progress,
  alpha,
  onNextChapter,
}: AboutChapterViewProps) {
  const astDrawFrac = Math.max(0.35, gate(progress, 0.06, 0.38));

  return (
    <div
      style={{ opacity: alpha }}
      className="relative flex h-full w-full flex-col overflow-y-auto bg-[var(--bg-primary)] px-5 pb-24 pt-20 sm:px-8"
    >
      {/* Subtle Architectural Radial Depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 55% at 50% 30%, var(--aura-glow) 0%, transparent 72%)",
        }}
      />

      <div className="relative z-10 mx-auto my-auto w-full max-w-7xl">
        {/* Phase B/C/D: Folio Header */}
        <SpatialLayer
          progress={progress}
          enterStart={0.0}
          enterEnd={0.14}
          fromY={-16}
          fromZ={-60}
          fromBlur={3}
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
            <div className="flex items-center gap-3 font-code text-xs tracking-[0.28em] text-[var(--accent-primary)]">
              <span className="h-px w-8 bg-[var(--accent-primary)]" />
              <span>CHAPTER 01 {"//"} THE IDENTITY</span>
            </div>
            <span className="font-code text-[10px] tracking-[0.24em] text-[var(--text-muted)]">
              {PORTFOLIO_CONFIG.identity.name} · FOLIO 01 — 02
            </span>
          </div>
        </SpatialLayer>

        {/* Word-level 3D Dimensional Headline */}
        <KineticHeadline
          text={PORTFOLIO_CONFIG.about.headline}
          progress={progress}
          enterStart={0.02}
          enterEnd={0.22}
          className="max-w-5xl font-monument text-3xl font-bold uppercase leading-[0.94] tracking-[0.02em] text-[var(--text-primary)] sm:text-5xl lg:text-6xl"
        />

        {/* Split Spatial Folio */}
        <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Plane: Unfolds from Y-axis rotation */}
          <SpatialLayer
            progress={progress}
            enterStart={0.06}
            enterEnd={0.28}
            fromX={-36}
            fromY={18}
            fromZ={-140}
            fromRotateY={14}
            fromScale={0.92}
            className="flex flex-col justify-between gap-5 border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/85 p-5 shadow-2xl sm:p-6 lg:col-span-5"
          >
            <div>
              <div className="mb-3 flex items-center justify-between font-code text-[10px] tracking-[0.22em] text-[var(--accent-secondary)]">
                <span>IDENTITY_SPEC.TS</span>
                <span>AST // COMPILED</span>
              </div>

              <div className="space-y-1.5 border-l-2 border-[var(--accent-primary)] pl-4 font-code text-xs leading-relaxed sm:text-[13px]">
                {CODE_LINES.map((line, i) => {
                  const lineVis = gate(
                    progress,
                    0.06 + (i / CODE_LINES.length) * 0.16,
                    0.16 + (i / CODE_LINES.length) * 0.16
                  );
                  return (
                    <div
                      key={i}
                      style={{
                        opacity: 0.25 + lineVis * 0.75,
                        transform: `translateX(${(1 - lineVis) * 10}px)`,
                      }}
                      className="flex gap-3 transition-all duration-200"
                    >
                      <span className="select-none text-[var(--text-muted)]">
                        0{i + 1}
                      </span>
                      <span
                        className={
                          i >= 1 && i <= 4
                            ? "text-[var(--accent-primary)]"
                            : "text-[var(--text-primary)]"
                        }
                      >
                        {line}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[var(--border-subtle)] pt-4">
              <div className="mb-2 font-code text-[9px] tracking-[0.22em] text-[var(--text-muted)]">
                ABSTRACT SYNTAX TREE {"//"} EXECUTION GRAPH
              </div>
              <svg viewBox="0 0 420 130" className="w-full" fill="none">
                <path
                  d="M210 22 L116 68 M210 22 L304 68 M116 68 L62 110 M116 68 L170 110 M304 68 L252 110 M304 68 L358 110"
                  stroke="var(--accent-primary)"
                  strokeWidth="1.4"
                  strokeDasharray="600"
                  strokeDashoffset={600 * (1 - astDrawFrac)}
                />
                {[
                  { x: 210, y: 22, l: "compileIdentity()", root: true },
                  { x: 116, y: 68, l: "domains[]", root: false },
                  { x: 304, y: 68, l: "architecture", root: false },
                  { x: 62, y: 110, l: "FullStack", root: false },
                  { x: 170, y: 110, l: "AI Systems", root: false },
                  { x: 252, y: 110, l: "WebGL", root: false },
                  { x: 358, y: 110, l: "Motion", root: false },
                ].map((node, idx) => (
                  <g key={idx}>
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={node.root ? 6.5 : 5}
                      fill={
                        node.root ? "var(--accent-primary)" : "var(--bg-primary)"
                      }
                      stroke="var(--accent-primary)"
                      strokeWidth="1.5"
                    />
                    <text
                      x={node.x}
                      y={node.y + (node.y < 35 ? -10 : 16)}
                      textAnchor="middle"
                      fill="var(--text-secondary)"
                      fontSize="9.5"
                      fontFamily="monospace"
                    >
                      {node.l}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </SpatialLayer>

          {/* Right Plane: Floating Editorial Narrative & Staggered Principles */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-7">
            <SpatialLayer
              progress={progress}
              enterStart={0.1}
              enterEnd={0.32}
              fromX={28}
              fromY={16}
              fromZ={-90}
              fromRotateY={-10}
              className="space-y-4"
            >
              <p className="text-lg font-medium leading-snug text-[var(--text-primary)] sm:text-xl">
                {PORTFOLIO_CONFIG.about.lead}
              </p>
              {PORTFOLIO_CONFIG.about.paragraphs.map((p, idx) => (
                <p
                  key={idx}
                  className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]"
                >
                  {p}
                </p>
              ))}
            </SpatialLayer>

            <div className="grid grid-cols-1 gap-4 border-t border-[var(--border-subtle)] pt-5 sm:grid-cols-3">
              {PORTFOLIO_CONFIG.about.principles.map((item, idx) => (
                <SpatialLayer
                  key={item.index}
                  progress={progress}
                  enterStart={0.16 + idx * 0.04}
                  enterEnd={0.36 + idx * 0.04}
                  fromY={22}
                  fromZ={-80 - idx * 25}
                  fromRotateX={12}
                  className="space-y-1.5"
                >
                  <div className="font-code text-[10px] tracking-[0.22em] text-[var(--accent-primary)]">
                    {item.index}
                  </div>
                  <h3 className="font-tech text-sm font-semibold text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.detail}
                  </p>
                </SpatialLayer>
              ))}
            </div>

            <SpatialLayer
              progress={progress}
              enterStart={0.22}
              enterEnd={0.4}
              fromY={12}
              fromZ={-40}
              className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-4"
            >
              <span className="font-code text-[10px] tracking-[0.22em] text-[var(--text-muted)]">
                {PORTFOLIO_CONFIG.identity.location.toUpperCase()}
              </span>
              <motion.button
                type="button"
                whileHover={{ x: 3 }}
                onClick={onNextChapter}
                data-cursor-mode="link"
                className="inline-flex items-center gap-2 font-code text-xs tracking-[0.2em] text-[var(--accent-primary)]"
              >
                <span>EMERGE CHAPTER 02 // STACK MAP</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </motion.button>
            </SpatialLayer>
          </div>
        </div>
      </div>
    </div>
  );
}
