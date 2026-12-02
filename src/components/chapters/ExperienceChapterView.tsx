"use client";

import React, { useMemo } from "react";
import { MapPin } from "lucide-react";
import { PORTFOLIO_CONFIG } from "@/data/portfolio";
import { SpatialLayer } from "@/components/ui/SpatialLayer";
import { KineticHeadline } from "@/components/ui/KineticHeadline";

interface ExperienceChapterViewProps {
  progress: number;
  alpha: number;
  activeExpIndex: number;
  onSelectExpIndex: (index: number) => void;
}

function BlueprintSchematic({ stepIndex }: { stepIndex: number }) {
  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5 font-code text-[10px] tracking-[0.22em] text-[var(--text-muted)]">
        <span>PAGE 03B // ARCHITECTURAL BLUEPRINT</span>
        <span className="text-[var(--accent-primary)]">
          STAGE 0{stepIndex + 1} / 04
        </span>
      </div>

      <div className="relative my-3 flex items-center justify-center border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/75 p-4">
        <svg viewBox="0 0 380 245" className="h-[185px] w-full max-w-[340px]" fill="none">
          <line x1="0" y1="122" x2="380" y2="122" stroke="var(--border-subtle)" strokeDasharray="3 4" />
          <line x1="190" y1="0" x2="190" y2="245" stroke="var(--border-subtle)" strokeDasharray="3 4" />

          {stepIndex === 0 && (
            <g>
              <path
                d="M190 38 L112 112 M190 38 L268 112 M112 112 L66 190 M112 112 L158 190 M268 112 L222 190 M268 112 L314 190"
                stroke="var(--accent-primary)"
                strokeWidth="1.6"
              />
              {[
                { x: 190, y: 38, t: "ROOT()" },
                { x: 112, y: 112, t: "C++ STL" },
                { x: 268, y: 112, t: "JAVA / PY" },
                { x: 66, y: 190, t: "GRAPH" },
                { x: 158, y: 190, t: "DP" },
                { x: 222, y: 190, t: "CLI" },
                { x: 314, y: 190, t: "SHADERS" },
              ].map((n, i) => (
                <g key={i}>
                  <circle cx={n.x} cy={n.y} r="15" fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth="1.5" />
                  <text x={n.x} y={n.y + 28} textAnchor="middle" fill="var(--text-secondary)" fontSize="9" fontFamily="monospace">
                    {n.t}
                  </text>
                </g>
              ))}
              <circle r="3.5" fill="var(--accent-primary)">
                <animateMotion dur="2.2s" repeatCount="indefinite" path="M190 38 L112 112 L66 190" />
              </circle>
            </g>
          )}

          {stepIndex === 1 && (
            <g>
              <path d="M90 74 L190 122 M90 170 L190 122 M190 122 L296 122" stroke="var(--accent-primary)" strokeWidth="1.6" />
              {[
                { x: 90, y: 74, label: "REACT WEB" },
                { x: 90, y: 170, label: "FLUTTER" },
                { x: 190, y: 122, label: "EXPRESS API" },
                { x: 296, y: 122, label: "MYSQL" },
              ].map((n, i) => (
                <g key={i}>
                  <rect x={n.x - 42} y={n.y - 17} width="84" height="34" rx="3" fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth="1.4" />
                  <text x={n.x} y={n.y + 4} textAnchor="middle" fill="var(--text-primary)" fontSize="9.5" fontFamily="monospace">
                    {n.label}
                  </text>
                </g>
              ))}
              <circle r="3.5" fill="var(--accent-primary)">
                <animateMotion dur="2s" repeatCount="indefinite" path="M90 74 L190 122 L296 122" />
              </circle>
            </g>
          )}

          {stepIndex === 2 && (
            <g>
              <path d="M72 122 L162 70 M72 122 L162 174 M162 70 L292 70 M162 174 L292 174 M162 70 L162 174" stroke="var(--accent-primary)" strokeWidth="1.6" />
              {[
                { x: 72, y: 122, label: "NGINX" },
                { x: 162, y: 70, label: "NODE SVC" },
                { x: 162, y: 174, label: "DOCKER" },
                { x: 292, y: 70, label: "REDIS" },
                { x: 292, y: 174, label: "MONGODB" },
              ].map((n, i) => (
                <g key={i}>
                  <rect x={n.x - 38} y={n.y - 17} width="76" height="34" rx="3" fill="var(--bg-surface)" stroke={i === 0 ? "var(--accent-primary)" : "var(--accent-secondary)"} strokeWidth="1.4" />
                  <text x={n.x} y={n.y + 4} textAnchor="middle" fill="var(--text-primary)" fontSize="9" fontFamily="monospace">
                    {n.label}
                  </text>
                </g>
              ))}
              <circle r="3.5" fill="var(--accent-primary)">
                <animateMotion dur="1.8s" repeatCount="indefinite" path="M72 122 L162 70 L292 70" />
              </circle>
            </g>
          )}

          {stepIndex === 3 && (
            <g>
              <path d="M84 64 L190 122 M84 180 L190 122 M190 122 L300 64 M190 122 L300 180" stroke="var(--accent-primary)" strokeWidth="1.8" />
              {[
                { x: 84, y: 64, label: "NEXT.JS" },
                { x: 84, y: 180, label: "THREE.JS" },
                { x: 190, y: 122, label: "NESTJS CORE" },
                { x: 300, y: 64, label: "POSTGRES" },
                { x: 300, y: 180, label: "AWS CLOUD" },
              ].map((n, i) => (
                <g key={i}>
                  <rect
                    x={n.x - 42}
                    y={n.y - 17}
                    width="84"
                    height="34"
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
                <animateMotion dur="1.8s" repeatCount="indefinite" path="M84 64 L190 122 L300 64" />
              </circle>
            </g>
          )}
        </svg>
      </div>

      <div className="border-t border-[var(--border-subtle)] pt-2.5 font-code text-[11px] tracking-[0.16em] text-[var(--accent-secondary)]">
        {stepIndex === 0 && "01 // ALGORITHMIC & GRAPH FOUNDATIONS"}
        {stepIndex === 1 && "02 // MULTI-SURFACE CLIENT ARCHITECTURE"}
        {stepIndex === 2 && "03 // CONTAINERIZED SERVICES & CACHING"}
        {stepIndex === 3 && "04 // SPATIAL WEBGL & DISTRIBUTED SYSTEMS"}
      </div>
    </div>
  );
}

export function ExperienceChapterView({
  progress,
  alpha,
  activeExpIndex,
  onSelectExpIndex,
}: ExperienceChapterViewProps) {
  const chronological = useMemo(
    () => [...PORTFOLIO_CONFIG.experience].reverse(),
    []
  );

  const autoStage = Math.min(3, Math.floor(progress * 4));
  const resolvedStage = Math.max(0, Math.min(3, activeExpIndex || autoStage));

  return (
    <div
      style={{ opacity: alpha }}
      className="relative flex h-full w-full flex-col overflow-y-auto bg-[var(--bg-primary)] px-5 pb-24 pt-20 sm:px-8"
    >
      <div className="relative z-10 mx-auto my-auto w-full max-w-7xl">
        <SpatialLayer progress={progress} enterStart={0} enterEnd={0.14} fromY={-14} fromZ={-50}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
            <div className="flex items-center gap-3 font-code text-xs tracking-[0.28em] text-[var(--accent-primary)]">
              <span className="h-px w-8 bg-[var(--accent-primary)]" />
              <span>CHAPTER 03 {"//"} ENGINEERING EVOLUTION</span>
            </div>
            <span className="font-code text-[10px] tracking-[0.24em] text-[var(--text-muted)]">
              CHRONOLOGICAL BLUEPRINT · FOLIO 05 — 06
            </span>
          </div>
        </SpatialLayer>

        <KineticHeadline
          text="CAREER & SYSTEM EVOLUTION."
          progress={progress}
          enterStart={0.02}
          enterEnd={0.22}
          className="font-monument text-3xl font-bold uppercase leading-[0.94] tracking-[0.02em] text-[var(--text-primary)] sm:text-5xl"
        />

        <div className="relative mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-0">
          <div
            aria-hidden="true"
            className="storybook-spine-seam pointer-events-none absolute bottom-0 left-[58.333%] top-0 hidden w-px lg:block"
          />

          <div className="space-y-3 lg:col-span-7 lg:pr-10">
            {chronological.map((exp, idx) => {
              const active = resolvedStage === idx;
              return (
                <SpatialLayer
                  key={exp.id}
                  progress={progress}
                  enterStart={0.06 + idx * 0.04}
                  enterEnd={0.26 + idx * 0.04}
                  fromX={-24}
                  fromZ={-80 - idx * 20}
                  fromRotateX={6}
                >
                  <button
                    type="button"
                    onClick={() => onSelectExpIndex(idx)}
                    data-cursor-mode="link"
                    className={`block w-full border-l-2 py-2.5 pl-4 text-left transition-all ${
                      active
                        ? "border-[var(--accent-primary)] bg-[var(--bg-secondary)]/80"
                        : "border-[var(--border-subtle)] opacity-65 hover:opacity-100"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pr-3 font-code text-[10px] tracking-[0.2em]">
                      <span className="text-[var(--accent-primary)]">
                        {exp.nodeCode} {"//"} {exp.period}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                        <MapPin className="h-3 w-3" />
                        {exp.location}
                      </span>
                    </div>
                    <h3 className="mt-1 font-tech text-base font-bold text-[var(--text-primary)] sm:text-lg">
                      {exp.role}
                    </h3>
                    <div className="font-code text-[11px] text-[var(--accent-secondary)]">
                      {exp.company}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {exp.summary}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-2 font-code text-[10px] text-[var(--text-muted)]">
                      {exp.stack.map((tech) => (
                        <span key={tech}>{tech}</span>
                      ))}
                    </div>
                  </button>
                </SpatialLayer>
              );
            })}
          </div>

          <SpatialLayer
            progress={progress}
            enterStart={0.12}
            enterEnd={0.34}
            fromX={30}
            fromZ={-120}
            fromRotateY={-12}
            className="lg:col-span-5 lg:pl-10"
          >
            <BlueprintSchematic stepIndex={resolvedStage} />
            <ul className="mt-4 space-y-1.5 border-t border-[var(--border-subtle)] pt-3">
              {chronological[resolvedStage]?.highlights.map((hl) => (
                <li
                  key={hl}
                  className="flex items-start gap-2 text-xs leading-relaxed text-[var(--text-secondary)]"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[var(--accent-primary)]" />
                  <span>{hl}</span>
                </li>
              ))}
            </ul>
          </SpatialLayer>
        </div>
      </div>
    </div>
  );
}
