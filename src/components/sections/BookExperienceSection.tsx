"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Send,
  X,
} from "lucide-react";
import { PORTFOLIO_CONFIG, ProjectItem } from "@/data/portfolio";
import {
  ACHIEVEMENTS_SUB_ANCHOR_SP,
  CHAPTER_SCHEDULES,
  evaluateBookChoreography,
} from "@/lib/bookChoreography";
import { gsap, registerGsapPlugins, ScrollTrigger } from "@/lib/gsap";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { BookStageCanvas } from "@/components/three/BookStageCanvas";
import type { BookInteractAction } from "@/components/three/Book3DScene";
import { GitHubIcon } from "@/components/ui/BrandIcons";

const loadAboutChapter = () => import("@/components/chapters/AboutChapterView");
const loadSkillsChapter = () => import("@/components/chapters/SkillsChapterView");
const loadExperienceChapter = () =>
  import("@/components/chapters/ExperienceChapterView");
const loadProjectsChapter = () =>
  import("@/components/chapters/ProjectsChapterView");
const loadContactChapter = () =>
  import("@/components/chapters/ContactChapterView");

const AboutChapterView = dynamic(
  () => loadAboutChapter().then((m) => m.AboutChapterView),
  { ssr: false }
);
const SkillsChapterView = dynamic(
  () => loadSkillsChapter().then((m) => m.SkillsChapterView),
  { ssr: false }
);
const ExperienceChapterView = dynamic(
  () => loadExperienceChapter().then((m) => m.ExperienceChapterView),
  { ssr: false }
);
const ProjectsChapterView = dynamic(
  () => loadProjectsChapter().then((m) => m.ProjectsChapterView),
  { ssr: false }
);
const ContactChapterView = dynamic(
  () => loadContactChapter().then((m) => m.ContactChapterView),
  { ssr: false }
);

interface ChapterAnchorBand {
  id: string;
  startSp: number;
  endSp: number;
}

const ANCHOR_BANDS: ChapterAnchorBand[] = [
  { id: "about", startSp: CHAPTER_SCHEDULES[0].navAnchorSp, endSp: CHAPTER_SCHEDULES[1].navAnchorSp },
  { id: "skills", startSp: CHAPTER_SCHEDULES[1].navAnchorSp, endSp: CHAPTER_SCHEDULES[2].navAnchorSp },
  { id: "experience", startSp: CHAPTER_SCHEDULES[2].navAnchorSp, endSp: CHAPTER_SCHEDULES[3].navAnchorSp },
  { id: "projects", startSp: CHAPTER_SCHEDULES[3].navAnchorSp, endSp: ACHIEVEMENTS_SUB_ANCHOR_SP },
  { id: "achievements", startSp: ACHIEVEMENTS_SUB_ANCHOR_SP, endSp: CHAPTER_SCHEDULES[4].navAnchorSp },
  { id: "contact", startSp: CHAPTER_SCHEDULES[4].navAnchorSp, endSp: 1.0 },
];

export function BookExperienceSection() {
  const { scrollTo } = useSmoothScroll();
  const containerRef = useRef<HTMLElement>(null);
  const overlayWrapRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);

  const [hudVisible, setHudVisible] = useState(false);
  const [activeChapterIdx, setActiveChapterIdx] = useState<number | null>(null);
  const [chapterProgress, setChapterProgress] = useState(0);
  const [overlayAlphaState, setOverlayAlphaState] = useState(0);
  const [bookOccluded, setBookOccluded] = useState(false);
  const [stageLabel, setStageLabel] = useState("VOL.01 // DIGITAL ENGINEERING CODEX");
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);

  const [selectedSkillId, setSelectedSkillId] = useState<string>("react");
  const [activeExpIndex, setActiveExpIndex] = useState<number>(0);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    message: "",
  });

  // Pre-warm dynamic chapter chunks only when browser idle so active Hero interactions never hitch
  useEffect(() => {
    const loaders = [
      loadAboutChapter,
      loadSkillsChapter,
      loadExperienceChapter,
      loadProjectsChapter,
      loadContactChapter,
    ];
    let cancelled = false;
    const timers: number[] = [];
    const idleIds: number[] = [];
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    loaders.forEach((loader, idx) => {
      const id = window.setTimeout(() => {
        if (cancelled) return;
        const run = () => {
          if (!cancelled) void loader();
        };
        if (typeof win.requestIdleCallback === "function") {
          idleIds.push(win.requestIdleCallback(run, { timeout: 2500 }));
        } else {
          run();
        }
      }, 1500 + idx * 220);
      timers.push(id);
    });
    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
      if (typeof win.cancelIdleCallback === "function") {
        idleIds.forEach((id) => win.cancelIdleCallback?.(id));
      }
    };
  }, []);

  // Pause underlying 3D book loop once a chapter overlay completely covers the viewport and finishes settling
  useEffect(() => {
    if (overlayAlphaState < 0.995) {
      const id = requestAnimationFrame(() => setBookOccluded(false));
      return () => cancelAnimationFrame(id);
    }
    const timer = window.setTimeout(() => setBookOccluded(true), 420);
    return () => window.clearTimeout(timer);
  }, [overlayAlphaState]);

  useEffect(() => {
    registerGsapPlugins();
    const el = containerRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 35%",
        end: "bottom bottom",
        onToggle: (self) => setHudVisible(self.isActive),
      });

      gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.22,
          onUpdate: (self) => {
            const sp = self.progress;
            scrollProgressRef.current = sp;

            const choreo = evaluateBookChoreography(sp);

            // Fast 60fps direct style update on overlay container
            if (overlayWrapRef.current) {
              overlayWrapRef.current.style.opacity = String(
                choreo.chapterOverlayAlpha
              );
              overlayWrapRef.current.style.pointerEvents =
                choreo.chapterOverlayAlpha >= 0.72 ? "auto" : "none";
            }

            setActiveChapterIdx((prev) =>
              prev === choreo.activeChapterIndex
                ? prev
                : choreo.activeChapterIndex
            );
            setStageLabel((prev) =>
              prev === choreo.activeStageLabel
                ? prev
                : choreo.activeStageLabel
            );

            // Quantized updates keep chapter scroll reveals smooth without thrashing
            const qAlpha = Math.round(choreo.chapterOverlayAlpha * 25) / 25;
            setOverlayAlphaState((prev) => (prev === qAlpha ? prev : qAlpha));

            if (choreo.activeChapterIndex !== null) {
              const qProg = Math.round(choreo.chapterLocalProgress * 50) / 50;
              setChapterProgress((prev) => (prev === qProg ? prev : qProg));
            }
          },
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveProject(null);
        setComposerOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_CONFIG.identity.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${PORTFOLIO_CONFIG.identity.email}`;
    }
  }, []);

  const handleBookAction = useCallback(
    (action: BookInteractAction) => {
      switch (action.type) {
        case "skill":
          setSelectedSkillId(action.skillId);
          break;
        case "exp":
          setActiveExpIndex(action.index);
          break;
        case "project": {
          const found = PORTFOLIO_CONFIG.projects.find(
            (p) => p.id === action.projectId
          );
          if (found) setActiveProject(found);
          break;
        }
        case "contact-modal":
          setComposerOpen(true);
          break;
        case "copy-email":
          handleCopyEmail();
          break;
        case "open-url":
          window.open(action.url, "_blank", "noopener,noreferrer");
          break;
      }
    },
    [handleCopyEmail]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setComposerOpen(false);
      setFormState({ name: "", email: "", message: "" });
    }, 1800);
  };

  const scrollToChapterIndex = (idx: number) => {
    if (idx < 0) {
      scrollTo("#codex-book");
      return;
    }
    const clamped = Math.min(CHAPTER_SCHEDULES.length - 1, idx);
    scrollTo(`#${CHAPTER_SCHEDULES[clamped].id}`);
  };

  const currentIdxForNav = activeChapterIdx ?? -1;

  return (
    <section
      ref={containerRef}
      id="codex-book"
      aria-label="3D Digital Engineering Storybook"
      className="relative w-full h-[1450vh] md:h-[1800vh] bg-[var(--bg-primary)]"
    >
      {/* Semantic SEO & Screen Reader Index */}
      <div className="sr-only">
        <h2>{PORTFOLIO_CONFIG.identity.name} — Engineering Storybook</h2>
        <p>{PORTFOLIO_CONFIG.about.lead}</p>
        {PORTFOLIO_CONFIG.about.paragraphs.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
        <h3>Technology Stack</h3>
        <ul>
          {PORTFOLIO_CONFIG.skills.map((s) => (
            <li key={s.id}>
              {s.name} ({s.focus}): {s.summary}
            </li>
          ))}
        </ul>
        <h3>Experience</h3>
        <ul>
          {PORTFOLIO_CONFIG.experience.map((exp) => (
            <li key={exp.id}>
              {exp.period} — {exp.role} at {exp.company}: {exp.summary}
            </li>
          ))}
        </ul>
        <h3>Projects</h3>
        <ul>
          {PORTFOLIO_CONFIG.projects.map((proj) => (
            <li key={proj.id}>
              {proj.title} ({proj.subtitle}): {proj.summary}
            </li>
          ))}
        </ul>
        <h3>Contact</h3>
        <p>Email: {PORTFOLIO_CONFIG.identity.email}</p>
      </div>

      {/* Exact Contiguous Navigation Anchor Bands */}
      {ANCHOR_BANDS.map((band, index) => {
        const isLast = index === ANCHOR_BANDS.length - 1;
        const heightExpr = isLast
          ? `calc(${(band.endSp - band.startSp).toFixed(4)} * (100% - 100vh) + 100vh)`
          : `calc(${(band.endSp - band.startSp).toFixed(4)} * (100% - 100vh))`;

        return (
          <div
            key={band.id}
            id={band.id}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0"
            style={{
              top: `calc(${band.startSp.toFixed(4)} * (100% - 100vh))`,
              height: heightExpr,
            }}
          />
        );
      })}

      {/* Sticky Viewport Stage: 3D Physical Book Source + Emerged Full-Screen Chapter Overlay */}
      <div className="sticky top-0 h-screen supports-[height:100dvh]:h-dvh w-full overflow-hidden">
        {/* Layer 1: WebGL 3D Source Book & Physical Page Flight */}
        <div className="relative z-10 h-full w-full">
          <BookStageCanvas
            scrollProgressRef={scrollProgressRef}
            selectedSkillId={selectedSkillId}
            activeExpIndex={activeExpIndex}
            isOccluded={bookOccluded}
            onAction={handleBookAction}
            onHoverRegionChange={setHoverLabel}
          />
        </div>

        {/* Layer 2: Seamless Full-Screen Chapter Experience (Fades in once 3D page expands past viewport edges) */}
        <div
          ref={overlayWrapRef}
          style={{
            opacity: 0,
            pointerEvents: "none",
          }}
          className="absolute inset-0 z-30 h-full w-full"
        >
          {activeChapterIdx === 0 && (
            <AboutChapterView
              progress={chapterProgress}
              alpha={overlayAlphaState}
              onNextChapter={() => scrollTo("#skills")}
            />
          )}
          {activeChapterIdx === 1 && (
            <SkillsChapterView
              progress={chapterProgress}
              alpha={overlayAlphaState}
              selectedSkillId={selectedSkillId}
              onSelectSkillId={setSelectedSkillId}
            />
          )}
          {activeChapterIdx === 2 && (
            <ExperienceChapterView
              progress={chapterProgress}
              alpha={overlayAlphaState}
              activeExpIndex={activeExpIndex}
              onSelectExpIndex={setActiveExpIndex}
            />
          )}
          {activeChapterIdx === 3 && (
            <ProjectsChapterView
              progress={chapterProgress}
              alpha={overlayAlphaState}
              onInspectProject={(p) => setActiveProject(p)}
            />
          )}
          {activeChapterIdx === 4 && (
            <ContactChapterView
              progress={chapterProgress}
              alpha={overlayAlphaState}
              copied={copied}
              onCopyEmail={handleCopyEmail}
              onOpenComposer={() => setComposerOpen(true)}
              onReturnToStudio={() => scrollTo("#hero")}
            />
          )}
        </div>

        {/* Layer 3: Compact Non-Obstructive Storybook Navigation HUD */}
        <div
          className={`pointer-events-none fixed inset-x-0 bottom-4 z-[70] flex flex-col items-center gap-2 px-4 transition-all duration-300 sm:bottom-5 ${
            hudVisible
              ? "translate-y-0 opacity-100"
              : "translate-y-4 opacity-0"
          }`}
        >
          <div
            className={`${
              hudVisible ? "pointer-events-auto" : "pointer-events-none"
            } flex items-center gap-3 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/92 px-4 py-2 shadow-[var(--shadow-soft)] backdrop-blur-xl`}
          >
            <button
              type="button"
              onClick={() => scrollTo("#codex-book")}
              title="Inspect Closed / Open Source Book"
              className="inline-flex items-center gap-1.5 font-code text-[10px] tracking-[0.18em] text-[var(--accent-primary)] transition-opacity hover:opacity-80"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">SOURCE BOOK</span>
            </button>

            <span className="h-3 w-px bg-[var(--border-subtle)]" />

            <div className="font-code text-[10px] tracking-[0.18em] text-[var(--text-secondary)]">
              {hoverLabel ?? stageLabel}
            </div>

            <div className="flex items-center gap-1 border-l border-[var(--border-subtle)] pl-2.5">
              <button
                type="button"
                aria-label="Previous Chapter"
                disabled={currentIdxForNav < 0}
                onClick={() => scrollToChapterIndex(currentIdxForNav - 1)}
                className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] disabled:opacity-30"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Next Chapter"
                disabled={currentIdxForNav >= CHAPTER_SCHEDULES.length - 1}
                onClick={() => scrollToChapterIndex(currentIdxForNav + 1)}
                className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] disabled:opacity-30"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Project Case Study Multi-Page Dossier Drawer */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150] flex justify-end bg-black/75 backdrop-blur-sm"
            onClick={() => setActiveProject(null)}
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 280, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex h-full w-full max-w-xl flex-col justify-between overflow-y-auto border-l border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-7 sm:p-10"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-5">
                  <div>
                    <div className="font-code text-[10px] tracking-[0.26em] text-[var(--accent-primary)]">
                      DOSSIER // {activeProject.index} · {activeProject.year}
                    </div>
                    <h3 className="mt-2 font-monument text-2xl font-bold uppercase tracking-tight text-[var(--text-primary)] sm:text-3xl">
                      {activeProject.title}
                    </h3>
                    <p className="mt-1 font-code text-xs tracking-[0.14em] text-[var(--accent-secondary)]">
                      {activeProject.subtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveProject(null)}
                    aria-label="Close Case Dossier"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-6 space-y-6">
                  <div>
                    <div className="font-code text-[10px] tracking-[0.24em] text-[var(--text-muted)]">
                      01 // OVERVIEW
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {activeProject.summary}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                    <div className="font-code text-[10px] tracking-[0.24em] text-[var(--accent-primary)]">
                      02 // ARCHITECTURE & SYSTEMS
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-primary)]">
                      {activeProject.architectureNote}
                    </p>
                  </div>

                  <div>
                    <div className="font-code text-[10px] tracking-[0.24em] text-[var(--text-muted)]">
                      03 // CORE TECHNOLOGIES
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {activeProject.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 font-code text-xs text-[var(--text-primary)]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[var(--border-subtle)] pt-6">
                <a
                  href={activeProject.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-primary)] px-5 py-2.5 font-code text-xs font-semibold tracking-[0.18em] text-[var(--bg-primary)] transition-opacity hover:opacity-90"
                >
                  <span>LIVE DEMO</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={activeProject.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-2.5 font-code text-xs tracking-[0.18em] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)]"
                >
                  <GitHubIcon className="h-3.5 w-3.5" />
                  <span>SOURCE REPO</span>
                </a>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Contact Composer Modal */}
      <AnimatePresence>
        {composerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={() => setComposerOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-7 shadow-2xl sm:p-8"
            >
              <div className="flex items-start justify-between border-b border-[var(--border-subtle)] pb-4">
                <div>
                  <div className="font-code text-[10px] tracking-[0.26em] text-[var(--accent-primary)]">
                    EPILOGUE // DIRECT DISPATCH
                  </div>
                  <h3 className="mt-1.5 font-monument text-xl font-bold uppercase text-[var(--text-primary)]">
                    START A CONVERSATION
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  aria-label="Close Composer"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {submitted ? (
                <div className="py-10 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[var(--accent-primary)] text-[var(--accent-primary)]">
                    <Check className="h-6 w-6" />
                  </div>
                  <p className="mt-4 font-monument text-lg uppercase text-[var(--text-primary)]">
                    TRANSMISSION LOGGED
                  </p>
                  <p className="mt-2 font-code text-xs text-[var(--text-secondary)]">
                    Or reach out directly at {PORTFOLIO_CONFIG.identity.email}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block font-code text-[10px] tracking-[0.2em] text-[var(--text-muted)]"
                    >
                      NAME
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={formState.name}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, name: e.target.value }))
                      }
                      placeholder="Your name or organization"
                      className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-primary)]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block font-code text-[10px] tracking-[0.2em] text-[var(--text-muted)]"
                    >
                      EMAIL
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={formState.email}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, email: e.target.value }))
                      }
                      placeholder="you@domain.com"
                      className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-primary)]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block font-code text-[10px] tracking-[0.2em] text-[var(--text-muted)]"
                    >
                      PROJECT OR INQUIRY
                    </label>
                    <textarea
                      id="contact-message"
                      required
                      rows={4}
                      value={formState.message}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          message: e.target.value,
                        }))
                      }
                      placeholder="Tell me about the system, 3D experience, or product you want to build..."
                      className="mt-1.5 w-full resize-none rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-primary)]"
                    />
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <span className="font-code text-[10px] text-[var(--text-muted)]">
                      © {PORTFOLIO_CONFIG.identity.name} · 2026
                    </span>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-primary)] px-5 py-2.5 font-code text-xs font-semibold tracking-[0.18em] text-[var(--bg-primary)] transition-opacity hover:opacity-90"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>DISPATCH</span>
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
