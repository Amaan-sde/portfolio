"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ExternalLink, X } from "lucide-react";
import { PORTFOLIO_CONFIG, ProjectItem } from "@/data/portfolio";
import { gsap, registerGsapPlugins } from "@/lib/gsap";
import { CodeTextReveal } from "@/components/ui/CodeTextReveal";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { GitHubIcon } from "@/components/ui/BrandIcons";

function ProjectSystemDiagram({ project }: { project: ProjectItem }) {
  return (
    <div className="relative flex h-60 w-full flex-col justify-between border border-[var(--border-subtle)] bg-[var(--bg-primary)]/75 p-4 sm:h-72">
      <div className="flex items-center justify-between font-code text-[9px] tracking-[0.22em] text-[var(--text-muted)]">
        <span>SYSTEM DIAGRAM // {project.index}</span>
        <span className="text-[var(--accent-primary)]">
          {project.artifactType.toUpperCase()}
        </span>
      </div>

      <svg viewBox="0 0 360 190" className="w-full flex-1" fill="none">
        {project.artifactType === "spatial-os" && (
          <g>
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${i * 18 - 18}, ${i * -10 + 10})`}>
                <rect
                  x="76"
                  y="44"
                  width="208"
                  height="108"
                  rx="2"
                  fill="var(--bg-surface)"
                  fillOpacity={0.6 + i * 0.15}
                  stroke={i === 2 ? "var(--accent-primary)" : "var(--border-subtle)"}
                  strokeWidth={i === 2 ? "1.6" : "1"}
                />
              </g>
            ))}
            <circle cx="180" cy="96" r="24" stroke="var(--accent-primary)" strokeWidth="1.4" strokeDasharray="4 3" />
            <text x="180" y="100" textAnchor="middle" fill="var(--text-primary)" fontSize="9.5" fontFamily="monospace">
              R3F + GLSL
            </text>
          </g>
        )}

        {project.artifactType === "neural-flow" && (
          <g>
            <path
              d="M58 56 L156 96 M58 136 L156 96 M156 96 L252 56 M156 96 L252 136 M252 56 L316 96 M252 136 L316 96"
              stroke="var(--accent-secondary)"
              strokeWidth="1.4"
            />
            {[
              { x: 58, y: 56, l: "INPUT" },
              { x: 58, y: 136, l: "EVENT" },
              { x: 156, y: 96, l: "NESTJS" },
              { x: 252, y: 56, l: "REDIS" },
              { x: 252, y: 136, l: "PGSQL" },
              { x: 316, y: 96, l: "UI" },
            ].map((n, i) => (
              <g key={i}>
                <circle
                  cx={n.x}
                  cy={n.y}
                  r="14"
                  fill="var(--bg-surface)"
                  stroke="var(--accent-primary)"
                  strokeWidth="1.4"
                />
                <text
                  x={n.x}
                  y={n.y + 24}
                  textAnchor="middle"
                  fill="var(--text-secondary)"
                  fontSize="8.5"
                  fontFamily="monospace"
                >
                  {n.l}
                </text>
              </g>
            ))}
            <circle r="3.2" fill="var(--accent-primary)">
              <animateMotion
                dur="2.2s"
                repeatCount="indefinite"
                path="M58 56 L156 96 L252 56 L316 96"
              />
            </circle>
          </g>
        )}

        {project.artifactType === "cluster-lattice" && (
          <g>
            <path
              d="M66 96 L152 96 M152 96 L236 52 M152 96 L236 96 M152 96 L236 140 M236 52 L308 96 M236 96 L308 96 M236 140 L308 96"
              stroke="var(--accent-secondary)"
              strokeWidth="1.3"
            />
            {[
              { x: 66, y: 96, l: "NGINX" },
              { x: 152, y: 96, l: "INGRESS" },
              { x: 236, y: 52, l: "POD_A" },
              { x: 236, y: 96, l: "POD_B" },
              { x: 236, y: 140, l: "POD_C" },
              { x: 308, y: 96, l: "AWS" },
            ].map((n, i) => (
              <g key={i}>
                <rect
                  x={n.x - 24}
                  y={n.y - 12}
                  width="48"
                  height="24"
                  rx="2"
                  fill="var(--bg-surface)"
                  stroke={i === 1 ? "var(--accent-primary)" : "var(--accent-secondary)"}
                  strokeWidth="1.2"
                />
                <text
                  x={n.x}
                  y={n.y + 3}
                  textAnchor="middle"
                  fill="var(--text-primary)"
                  fontSize="8.5"
                  fontFamily="monospace"
                >
                  {n.l}
                </text>
              </g>
            ))}
            <circle r="3" fill="var(--accent-primary)">
              <animateMotion
                dur="2s"
                repeatCount="indefinite"
                path="M66 96 L152 96 L236 52 L308 96"
              />
            </circle>
          </g>
        )}

        {project.artifactType === "studio-diptych" && (
          <g>
            <path d="M112 72 L208 96 M112 132 L208 96 M208 96 L296 96" stroke="var(--accent-primary)" strokeWidth="1.4" />
            <rect x="44" y="48" width="68" height="44" rx="2" fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth="1.3" />
            <text x="78" y="74" textAnchor="middle" fill="var(--text-primary)" fontSize="8.5" fontFamily="monospace">NEXT.JS</text>
            <rect x="54" y="110" width="58" height="44" rx="2" fill="var(--bg-surface)" stroke="var(--accent-secondary)" strokeWidth="1.3" />
            <text x="83" y="136" textAnchor="middle" fill="var(--text-primary)" fontSize="8.5" fontFamily="monospace">FLUTTER</text>
            <rect x="174" y="78" width="68" height="36" rx="2" fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth="1.3" />
            <text x="208" y="100" textAnchor="middle" fill="var(--text-primary)" fontSize="8.5" fontFamily="monospace">EXPRESS</text>
            <rect x="264" y="78" width="64" height="36" rx="2" fill="var(--bg-surface)" stroke="var(--accent-secondary)" strokeWidth="1.3" />
            <text x="296" y="100" textAnchor="middle" fill="var(--text-primary)" fontSize="8.5" fontFamily="monospace">MONGO</text>
            <circle r="3" fill="var(--accent-primary)">
              <animateMotion dur="2s" repeatCount="indefinite" path="M112 72 L208 96 L296 96" />
            </circle>
          </g>
        )}
      </svg>

      <div className="border-t border-[var(--border-subtle)] pt-2 font-code text-[10px] text-[var(--text-secondary)]">
        {project.architectureNote}
      </div>
    </div>
  );
}

function ProjectFolioSlide({
  project,
  isFocused,
  onFocus,
  onInspect,
}: {
  project: ProjectItem;
  isFocused: boolean;
  onFocus: () => void;
  onInspect: () => void;
}) {
  return (
    <article
      onMouseEnter={onFocus}
      onClick={onInspect}
      data-cursor-mode="project"
      data-cursor-label="OPEN FOLIO"
      className={`group relative flex w-full shrink-0 cursor-pointer flex-col justify-between border-t border-[var(--border-subtle)] py-10 transition-opacity duration-300 lg:h-[64vh] lg:w-[74vw] lg:max-w-[980px] lg:border-l lg:border-t-0 lg:px-12 lg:py-8 ${
        isFocused ? "opacity-100" : "opacity-65 hover:opacity-100"
      }`}
    >
      {/* Top Index & Category Hairline */}
      <div className="flex items-baseline justify-between border-b border-[var(--border-subtle)] pb-4">
        <div className="flex items-baseline gap-4">
          <span className="font-monument text-5xl font-bold tracking-tight text-[var(--accent-primary)] sm:text-6xl">
            {project.index}
          </span>
          <span className="font-code text-[11px] tracking-[0.24em] text-[var(--accent-secondary)]">
            FOLIO {"//"} {project.category}
          </span>
        </div>
        <span className="font-code text-xs tracking-[0.2em] text-[var(--text-muted)]">
          {project.year}
        </span>
      </div>

      {/* Unobstructed Split Folio: Editorial Copy (Left) + Dedicated System Diagram (Right) */}
      <div className="my-6 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-6">
          <div className="font-code text-xs tracking-[0.18em] text-[var(--accent-secondary)]">
            {project.subtitle}
          </div>

          <h3 className="font-monument text-5xl font-bold uppercase leading-[0.88] tracking-[0.015em] text-[var(--text-primary)] transition-transform duration-500 group-hover:translate-x-1 sm:text-6xl">
            {project.title}
          </h3>

          <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {project.summary}
          </p>

          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1.5 font-code text-[11px] text-[var(--text-primary)]">
            {project.stack.map((tech) => (
              <span key={tech} className="inline-flex items-center gap-1.5">
                <span className="h-1 w-1 rounded-full bg-[var(--accent-primary)]" />
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6">
          <ProjectSystemDiagram project={project} />
        </div>
      </div>

      {/* Editorial Footer Links */}
      <div
        className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-6">
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noreferrer"
            data-cursor-mode="link"
            className="inline-flex items-center gap-2 font-code text-xs tracking-[0.18em] text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-primary)]"
          >
            <GitHubIcon className="h-4 w-4" />
            <span>SOURCE</span>
          </a>

          <a
            href={project.liveUrl}
            target="_blank"
            rel="noreferrer"
            data-cursor-mode="link"
            className="inline-flex items-center gap-2 font-code text-xs tracking-[0.18em] text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-primary)]"
          >
            <ExternalLink className="h-4 w-4" />
            <span>LIVE DEMO</span>
          </a>
        </div>

        <button
          type="button"
          onClick={onInspect}
          data-cursor-mode="link"
          className="inline-flex items-center gap-2 font-code text-xs tracking-[0.2em] text-[var(--accent-primary)] transition-transform group-hover:translate-x-1"
        >
          <span>OPEN CHAPTER DOSSIER</span>
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}

export function ProjectsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinContainerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const [focusedProject, setFocusedProject] = useState<ProjectItem>(
    PORTFOLIO_CONFIG.projects[0]
  );
  const [inspected, setInspected] = useState<ProjectItem | null>(null);

  useEffect(() => {
    registerGsapPlugins();

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const track = trackRef.current;
      const pinContainer = pinContainerRef.current;
      if (!track || !pinContainer) return;

      const getScrollAmount = () =>
        Math.max(0, track.scrollWidth - window.innerWidth + 120);

      const tween = gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: "none",
        scrollTrigger: {
          trigger: pinContainer,
          start: "top top",
          end: () => `+=${getScrollAmount() + 260}`,
          pin: true,
          scrub: 0.9,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${self.progress})`;
            }
            const total = PORTFOLIO_CONFIG.projects.length;
            const idx = Math.min(
              total - 1,
              Math.floor(self.progress * total)
            );
            setFocusedProject(PORTFOLIO_CONFIG.projects[idx]);
          },
        },
      });

      return () => {
        tween.kill();
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative overflow-hidden bg-[var(--bg-secondary)] storybook-folio-page"
    >
      <div className="codex-hinge-edge absolute inset-x-0 top-0 h-px opacity-80 z-20" />

      <div
        ref={pinContainerRef}
        className="relative flex min-h-screen flex-col justify-between py-24 lg:py-20"
      >
        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
            <div className="flex items-center gap-3 font-code text-xs tracking-[0.28em] text-[var(--accent-primary)]">
              <span className="h-px w-8 bg-[var(--accent-primary)]" />
              <span>CHAPTER 04 {"//"} PROJECT ARCHIVE</span>
            </div>
            <span className="font-code text-[10px] tracking-[0.24em] text-[var(--text-muted)]">
              FOLIO 07 — 10
            </span>
          </div>

          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <CodeTextReveal
              as="h2"
              scrub
              className="font-monument text-4xl font-bold uppercase leading-[0.9] tracking-[0.02em] text-[var(--text-primary)] sm:text-6xl"
            >
              ENGINEERING ARCHIVE.
            </CodeTextReveal>

            <div className="flex items-center gap-4 font-code text-xs tracking-[0.2em] text-[var(--text-muted)]">
              <span>ACTIVE FOLIO {"//"} {focusedProject.index}</span>
              <span className="text-[var(--accent-primary)]">
                {focusedProject.title}
              </span>
            </div>
          </div>

          <div className="mt-6 hidden h-px w-full overflow-hidden bg-[var(--border-subtle)] lg:block">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left scale-x-0 bg-[var(--accent-primary)]"
            />
          </div>
        </div>

        <div className="relative z-10 mt-8 w-full">
          <div
            ref={trackRef}
            className="mx-auto flex max-w-7xl flex-col gap-8 px-5 sm:px-8 lg:mx-0 lg:max-w-none lg:flex-row lg:flex-nowrap lg:gap-0 lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))]"
          >
            {PORTFOLIO_CONFIG.projects.map((project) => (
              <ProjectFolioSlide
                key={project.id}
                project={project}
                isFocused={focusedProject.id === project.id}
                onFocus={() => setFocusedProject(project)}
                onInspect={() => setInspected(project)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Unfolding Project Case Study Folio Drawer */}
      <AnimatePresence>
        {inspected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInspected(null)}
            className="fixed inset-0 z-[200] flex items-center justify-end bg-black/70 backdrop-blur-md"
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex h-full w-full max-w-xl flex-col justify-between overflow-y-auto border-l border-[var(--border-strong)] bg-[var(--bg-primary)] p-7 sm:p-10"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-5">
                  <span className="font-code text-xs tracking-[0.24em] text-[var(--accent-primary)]">
                    {inspected.index} {"//"} {inspected.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => setInspected(null)}
                    aria-label="Close case study"
                    data-cursor-mode="link"
                    className="rounded-full border border-[var(--border-subtle)] p-2 text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <h3 className="mt-8 font-monument text-5xl font-bold uppercase leading-[0.9] text-[var(--text-primary)]">
                  {inspected.title}
                </h3>
                <p className="mt-2 font-code text-xs tracking-[0.18em] text-[var(--accent-secondary)]">
                  {inspected.subtitle} — {inspected.year}
                </p>

                <div className="mt-6">
                  <ProjectSystemDiagram project={inspected} />
                </div>

                <div className="mt-6 space-y-5 border-y border-[var(--border-subtle)] py-5">
                  <div>
                    <div className="font-code text-[10px] tracking-[0.24em] text-[var(--text-muted)]">
                      CONCEPT OVERVIEW
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {inspected.summary}
                    </p>
                  </div>

                  <div>
                    <div className="font-code text-[10px] tracking-[0.24em] text-[var(--text-muted)]">
                      TECHNOLOGY STACK
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {inspected.stack.map((tech) => (
                        <span
                          key={tech}
                          className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 font-code text-xs text-[var(--text-primary)]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3 pt-4">
                <MagneticButton
                  variant="primary"
                  href={inspected.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>LIVE DEMO</span>
                  <ArrowUpRight className="h-4 w-4" />
                </MagneticButton>
                <MagneticButton
                  variant="secondary"
                  href={inspected.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <GitHubIcon className="h-4 w-4" />
                  <span>GITHUB REPO</span>
                </MagneticButton>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
