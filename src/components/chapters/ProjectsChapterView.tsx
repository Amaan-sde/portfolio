"use client";

import React, { useState } from "react";
import {
  ArrowUpRight,
  Award,
  ExternalLink,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import { PORTFOLIO_CONFIG, ProjectItem } from "@/data/portfolio";
import { GitHubIcon } from "@/components/ui/BrandIcons";
import { SpatialLayer } from "@/components/ui/SpatialLayer";
import { KineticHeadline } from "@/components/ui/KineticHeadline";

interface ProjectsChapterViewProps {
  progress: number;
  alpha: number;
  onInspectProject: (project: ProjectItem) => void;
}

function ProjectSchematic({ project }: { project: ProjectItem }) {
  return (
    <div className="relative flex h-56 w-full flex-col justify-between border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/85 p-4 shadow-xl sm:h-64">
      <div className="flex items-center justify-between font-code text-[9px] tracking-[0.22em] text-[var(--text-muted)]">
        <span>SYSTEM DIAGRAM // {project.index}</span>
        <span className="text-[var(--accent-primary)]">
          {project.artifactType.toUpperCase()}
        </span>
      </div>

      <svg viewBox="0 0 360 180" className="w-full flex-1" fill="none">
        {project.artifactType === "spatial-os" && (
          <g>
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${i * 18 - 18}, ${i * -10 + 10})`}>
                <rect
                  x="76"
                  y="38"
                  width="208"
                  height="102"
                  rx="2"
                  fill="var(--bg-surface)"
                  fillOpacity={0.65 + i * 0.12}
                  stroke={i === 2 ? "var(--accent-primary)" : "var(--border-subtle)"}
                  strokeWidth={i === 2 ? "1.6" : "1"}
                />
              </g>
            ))}
            <circle cx="180" cy="88" r="24" stroke="var(--accent-primary)" strokeWidth="1.4" strokeDasharray="4 3" />
            <text x="180" y="92" textAnchor="middle" fill="var(--text-primary)" fontSize="9.5" fontFamily="monospace">
              R3F + GLSL
            </text>
          </g>
        )}

        {project.artifactType === "neural-flow" && (
          <g>
            <path d="M58 50 L156 90 M58 130 L156 90 M156 90 L252 50 M156 90 L252 130 M252 50 L316 90 M252 130 L316 90" stroke="var(--accent-secondary)" strokeWidth="1.4" />
            {[
              { x: 58, y: 50, l: "INPUT" },
              { x: 58, y: 130, l: "EVENT" },
              { x: 156, y: 90, l: "NESTJS" },
              { x: 252, y: 50, l: "REDIS" },
              { x: 252, y: 130, l: "PGSQL" },
              { x: 316, y: 90, l: "UI" },
            ].map((n, i) => (
              <g key={i}>
                <circle cx={n.x} cy={n.y} r="13" fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth="1.4" />
                <text x={n.x} y={n.y + 23} textAnchor="middle" fill="var(--text-secondary)" fontSize="8" fontFamily="monospace">
                  {n.l}
                </text>
              </g>
            ))}
            <circle r="3" fill="var(--accent-primary)">
              <animateMotion dur="2s" repeatCount="indefinite" path="M58 50 L156 90 L252 50 L316 90" />
            </circle>
          </g>
        )}

        {project.artifactType === "cluster-lattice" && (
          <g>
            <path d="M66 90 L152 90 M152 90 L236 46 M152 90 L236 90 M152 90 L236 134 M236 46 L308 90 M236 90 L308 90 M236 134 L308 90" stroke="var(--accent-secondary)" strokeWidth="1.3" />
            {[
              { x: 66, y: 90, l: "NGINX" },
              { x: 152, y: 90, l: "INGRESS" },
              { x: 236, y: 46, l: "POD_A" },
              { x: 236, y: 90, l: "POD_B" },
              { x: 236, y: 134, l: "POD_C" },
              { x: 308, y: 90, l: "AWS" },
            ].map((n, i) => (
              <g key={i}>
                <rect x={n.x - 24} y={n.y - 12} width="48" height="24" rx="2" fill="var(--bg-surface)" stroke={i === 1 ? "var(--accent-primary)" : "var(--accent-secondary)"} strokeWidth="1.2" />
                <text x={n.x} y={n.y + 3} textAnchor="middle" fill="var(--text-primary)" fontSize="8.5" fontFamily="monospace">
                  {n.l}
                </text>
              </g>
            ))}
          </g>
        )}

        {project.artifactType === "studio-diptych" && (
          <g>
            <path d="M112 68 L208 90 M112 126 L208 90 M208 90 L296 90" stroke="var(--accent-primary)" strokeWidth="1.4" />
            <rect x="44" y="44" width="68" height="44" rx="2" fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth="1.3" />
            <text x="78" y="70" textAnchor="middle" fill="var(--text-primary)" fontSize="8.5" fontFamily="monospace">NEXT.JS</text>
            <rect x="54" y="106" width="58" height="44" rx="2" fill="var(--bg-surface)" stroke="var(--accent-secondary)" strokeWidth="1.3" />
            <text x="83" y="132" textAnchor="middle" fill="var(--text-primary)" fontSize="8.5" fontFamily="monospace">FLUTTER</text>
            <rect x="174" y="72" width="68" height="36" rx="2" fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth="1.3" />
            <text x="208" y="94" textAnchor="middle" fill="var(--text-primary)" fontSize="8.5" fontFamily="monospace">EXPRESS</text>
            <rect x="264" y="72" width="64" height="36" rx="2" fill="var(--bg-surface)" stroke="var(--accent-secondary)" strokeWidth="1.3" />
            <text x="296" y="94" textAnchor="middle" fill="var(--text-primary)" fontSize="8.5" fontFamily="monospace">MONGO</text>
          </g>
        )}
      </svg>

      <div className="border-t border-[var(--border-subtle)] pt-2 font-code text-[10px] text-[var(--text-secondary)]">
        {project.architectureNote}
      </div>
    </div>
  );
}

export function ProjectsChapterView({
  progress,
  alpha,
  onInspectProject,
}: ProjectsChapterViewProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [tab, setTab] = useState<"projects" | "credentials" | null>(null);

  const activeTab =
    tab ?? (progress > 0.64 ? "credentials" : "projects");

  const activeProj = PORTFOLIO_CONFIG.projects[selectedIdx] ?? PORTFOLIO_CONFIG.projects[0];

  const iconForType = (type: "education" | "achievement" | "certification") => {
    if (type === "education") return GraduationCap;
    if (type === "certification") return ShieldCheck;
    return Award;
  };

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
              <span>CHAPTER 04 {"//"} ARCHIVE & CREDENTIALS</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTab("projects")}
                className={`rounded-full px-3 py-1 font-code text-[10px] tracking-[0.18em] transition-colors ${
                  activeTab === "projects"
                    ? "bg-[var(--accent-primary)] font-semibold text-[var(--bg-primary)]"
                    : "border border-[var(--border-subtle)] text-[var(--text-secondary)]"
                }`}
              >
                PROJECTS ({PORTFOLIO_CONFIG.projects.length})
              </button>
              <button
                type="button"
                onClick={() => setTab("credentials")}
                className={`rounded-full px-3 py-1 font-code text-[10px] tracking-[0.18em] transition-colors ${
                  activeTab === "credentials"
                    ? "bg-[var(--accent-primary)] font-semibold text-[var(--bg-primary)]"
                    : "border border-[var(--border-subtle)] text-[var(--text-secondary)]"
                }`}
              >
                APPENDIX · CREDENTIALS
              </button>
            </div>
          </div>
        </SpatialLayer>

        {activeTab === "projects" ? (
          <>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <KineticHeadline
                text="INVENTION ARCHIVE."
                progress={progress}
                enterStart={0.02}
                enterEnd={0.22}
                className="font-monument text-3xl font-bold uppercase leading-[0.94] tracking-[0.02em] text-[var(--text-primary)] sm:text-5xl"
              />

              <SpatialLayer
                progress={progress}
                enterStart={0.08}
                enterEnd={0.26}
                fromX={20}
                fromZ={-60}
                className="flex flex-wrap gap-2"
              >
                {PORTFOLIO_CONFIG.projects.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    data-cursor-mode="link"
                    className={`rounded-full border px-3 py-1 font-code text-[10px] tracking-[0.16em] transition-colors ${
                      selectedIdx === idx
                        ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] font-semibold text-[var(--bg-primary)]"
                        : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]"
                    }`}
                  >
                    {p.index} · {p.title}
                  </button>
                ))}
              </SpatialLayer>
            </div>

            <div className="mt-6 grid grid-cols-1 items-center gap-8 border-y border-[var(--border-subtle)] py-6 lg:grid-cols-12">
              <SpatialLayer
                progress={progress}
                enterStart={0.08}
                enterEnd={0.3}
                fromX={-28}
                fromZ={-110}
                fromRotateY={10}
                className="space-y-4 lg:col-span-6"
              >
                <div className="flex items-center gap-3 font-code text-[11px] tracking-[0.22em] text-[var(--accent-secondary)]">
                  <span>{activeProj.index}</span>
                  <span>{"//"}</span>
                  <span>{activeProj.category}</span>
                  <span>·</span>
                  <span>{activeProj.year}</span>
                </div>

                <h3 className="font-monument text-3xl font-bold uppercase leading-[0.92] text-[var(--text-primary)] sm:text-5xl">
                  {activeProj.title}
                </h3>

                <div className="font-code text-xs text-[var(--accent-primary)]">
                  {activeProj.subtitle}
                </div>

                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {activeProj.summary}
                </p>

                <div className="flex flex-wrap gap-x-4 gap-y-1.5 font-code text-[11px] text-[var(--text-primary)]">
                  {activeProj.stack.map((tech) => (
                    <span key={tech} className="inline-flex items-center gap-1.5">
                      <span className="h-1 w-1 rounded-full bg-[var(--accent-primary)]" />
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-5 pt-2">
                  <button
                    type="button"
                    onClick={() => onInspectProject(activeProj)}
                    data-cursor-mode="link"
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-primary)] px-4 py-2 font-code text-[11px] font-semibold tracking-[0.18em] text-[var(--bg-primary)] transition-opacity hover:opacity-90"
                  >
                    <span>OPEN CASE DOSSIER</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                  <a
                    href={activeProj.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-code text-xs tracking-[0.16em] text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
                  >
                    <GitHubIcon className="h-4 w-4" />
                    <span>SOURCE</span>
                  </a>
                  <a
                    href={activeProj.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-code text-xs tracking-[0.16em] text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>LIVE DEMO</span>
                  </a>
                </div>
              </SpatialLayer>

              <SpatialLayer
                progress={progress}
                enterStart={0.14}
                enterEnd={0.34}
                fromX={30}
                fromZ={-130}
                fromRotateY={-12}
                fromRotateX={6}
                className="lg:col-span-6"
              >
                <ProjectSchematic project={activeProj} />
              </SpatialLayer>
            </div>
          </>
        ) : (
          <div>
            <KineticHeadline
              text="ACADEMICS & CREDENTIALS."
              progress={progress}
              enterStart={0.02}
              enterEnd={0.22}
              className="font-monument text-3xl font-bold uppercase leading-[0.94] tracking-[0.02em] text-[var(--text-primary)] sm:text-5xl"
            />
            <div className="mt-6 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
              {PORTFOLIO_CONFIG.achievements.map((item, idx) => {
                const Icon = iconForType(item.type);
                return (
                  <SpatialLayer
                    key={item.id}
                    progress={progress}
                    enterStart={0.08 + idx * 0.04}
                    enterEnd={0.28 + idx * 0.04}
                    fromY={18}
                    fromZ={-70 - idx * 15}
                    className="grid grid-cols-1 items-center gap-3 py-4 md:grid-cols-12"
                  >
                    <div className="flex items-center gap-3 md:col-span-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-strong)] text-[var(--accent-primary)]">
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="font-code text-[10px] tracking-[0.18em] text-[var(--accent-primary)]">
                        {item.badge}
                      </span>
                    </div>
                    <div className="md:col-span-7">
                      <h3 className="font-tech text-base font-bold text-[var(--text-primary)]">
                        {item.title}
                      </h3>
                      <div className="font-code text-[11px] text-[var(--accent-secondary)]">
                        {item.organization}
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                        {item.description}
                      </p>
                    </div>
                    <div className="font-code text-[10px] tracking-[0.16em] text-[var(--text-muted)] md:col-span-2 md:text-right">
                      {item.status}
                    </div>
                  </SpatialLayer>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
