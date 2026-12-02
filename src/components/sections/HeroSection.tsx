"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowUpRight,
  Compass,
  RotateCcw,
  X,
} from "lucide-react";
import { PORTFOLIO_CONFIG } from "@/data/portfolio";
import { gsap, registerGsapPlugins, ScrollTrigger } from "@/lib/gsap";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { HeroWorkspaceCanvas } from "@/components/three/HeroWorkspaceCanvas";
import type { HeroRoomInteraction } from "@/components/three/HeroWorkspaceScene";
import { MagneticButton } from "@/components/ui/MagneticButton";

export function HeroSection() {
  const { scrollTo } = useSmoothScroll();
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const revealWrapRef = useRef<HTMLDivElement>(null);
  const nameLineRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const metaRowRef = useRef<HTMLDivElement>(null);
  const initialCueRef = useRef<HTMLDivElement>(null);
  const codeTokensRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);

  const [exploreMode, setExploreMode] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [roomNotice, setRoomNotice] = useState<HeroRoomInteraction | null>(null);

  // Escape exits 360° room exploration cleanly
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && exploreMode) {
        setExploreMode(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [exploreMode]);

  // Auto-dismiss interactive 3D object notice after 4s
  useEffect(() => {
    if (!roomNotice) return;
    const timer = setTimeout(() => setRoomNotice(null), 4000);
    return () => clearTimeout(timer);
  }, [roomNotice]);

  useEffect(() => {
    registerGsapPlugins();

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const sectionEl = sectionRef.current;
    const pinEl = pinRef.current;
    if (!sectionEl || !pinEl) return;

    const isDesktop = window.innerWidth >= 1024;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionEl,
          start: "top top",
          end: isDesktop ? "+=155%" : "+=80%",
          pin: isDesktop ? pinEl : false,
          scrub: 0.9,
          anticipatePin: 1,
          onUpdate: (self) => {
            scrollProgressRef.current = self.progress;
          },
        },
      });

      // Phase 1 (0 -> 0.25): Fade out the initial minimal scroll cue as camera begins dollying in
      if (initialCueRef.current) {
        tl.to(
          initialCueRef.current,
          {
            opacity: 0,
            y: -14,
            duration: 0.22,
            ease: "none",
          },
          0
        );
      }

      // Phase 2 (0.14 -> 0.55): Directional architectural scrim rises so typography reads cleanly
      if (scrimRef.current) {
        tl.fromTo(
          scrimRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.35, ease: "none" },
          0.14
        );
      }

      // Phase 3 (0.18 -> 0.72): Masked editorial introduction emerges in choreography with camera dolly
      if (revealWrapRef.current) {
        tl.fromTo(
          revealWrapRef.current,
          { opacity: 0, y: 36 },
          { opacity: 1, y: 0, duration: 0.32, ease: "power2.out" },
          0.18
        );
      }

      if (nameLineRef.current) {
        tl.fromTo(
          nameLineRef.current,
          { clipPath: "inset(0 100% 0 0)", opacity: 0 },
          {
            clipPath: "inset(0 0% 0 0)",
            opacity: 1,
            duration: 0.3,
            ease: "power3.out",
          },
          0.2
        );
      }

      if (headlineRef.current) {
        tl.fromTo(
          headlineRef.current,
          {
            clipPath: "inset(100% 0% 0% 0%)",
            y: 44,
            opacity: 0,
          },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            y: 0,
            opacity: 1,
            duration: 0.36,
            ease: "power3.out",
          },
          0.26
        );
      }

      if (metaRowRef.current) {
        tl.fromTo(
          metaRowRef.current,
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.3, ease: "power2.out" },
          0.38
        );
      }

      if (codeTokensRef.current) {
        tl.fromTo(
          codeTokensRef.current.children,
          { y: 30, opacity: 0 },
          {
            y: -20,
            opacity: 0.72,
            stagger: 0.06,
            duration: 0.35,
            ease: "none",
          },
          0.16
        );
      }
    }, sectionRef);

    return () => {
      ctx.revert();
      ScrollTrigger.refresh();
    };
  }, []);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-screen supports-[min-height:100dvh]:min-h-dvh w-full overflow-hidden bg-[var(--bg-primary)]"
    >
      <div
        ref={pinRef}
        className="relative flex min-h-screen supports-[min-height:100dvh]:min-h-dvh w-full flex-col justify-between overflow-hidden"
      >
        {/* True 360° Interactive Architectural 3D Studio */}
        <HeroWorkspaceCanvas
          scrollProgressRef={scrollProgressRef}
          exploreMode={exploreMode}
          resetSignal={resetSignal}
          onObjectInteract={(info) => setRoomNotice(info)}
        />

        {/* Directional Gradient Scrim (Reveals gracefully on scroll so initial load is unobstructed) */}
        <div
          ref={scrimRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-500 ${
            exploreMode ? "!opacity-0" : ""
          }`}
          style={{
            background:
              "linear-gradient(180deg, transparent 0%, color-mix(in srgb, var(--bg-primary) 35%, transparent) 45%, var(--scrim) 100%)",
          }}
        />

        {/* Top Bar Spacer */}
        <div className="relative z-20 h-20 pointer-events-none" />

        {/* Interactive 3D Object Callout Toast */}
        <AnimatePresence>
          {roomNotice && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="fixed left-1/2 top-24 z-30 -translate-x-1/2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2.5 backdrop-blur-xl shadow-lg"
            >
              <div className="font-code text-[10px] tracking-[0.22em] text-[var(--accent-primary)]">
                {roomNotice.title}
              </div>
              <div className="mt-0.5 text-xs text-[var(--text-secondary)]">
                {roomNotice.detail}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Subtle Emerging Syntax Stream during Scroll Transition */}
        <div
          ref={codeTokensRef}
          aria-hidden="true"
          className={`pointer-events-none absolute right-8 top-28 z-20 hidden flex-col items-end gap-2 font-code text-[11px] tracking-[0.2em] text-[var(--accent-primary)] lg:flex ${
            exploreMode ? "!opacity-0" : ""
          }`}
        >
          <span>{"const studio = init3D();"}</span>
          <span className="text-[var(--accent-secondary)]">
            {"=> compile(neuralGraph)"}
          </span>
          <span>{"<Architecture mode='spatial' />"}</span>
        </div>

        {/* Choreographed Editorial Introduction (Hidden on initial load, emerges on scroll) */}
        <div
          ref={revealWrapRef}
          className={`relative z-20 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-5 pb-20 sm:px-8 lg:pb-24 transition-opacity duration-300 ${
            exploreMode ? "pointer-events-none !opacity-0" : ""
          }`}
        >
          <div className="max-w-4xl">
            <div
              ref={nameLineRef}
              className="mb-3 flex items-center gap-3 font-code text-xs tracking-[0.28em] text-[var(--accent-primary)]"
            >
              <span className="h-px w-8 bg-[var(--accent-primary)]" />
              <span>{PORTFOLIO_CONFIG.identity.name}</span>
              <span className="text-[var(--text-muted)]">
                {"//"} {PORTFOLIO_CONFIG.identity.role}
              </span>
            </div>

            <h1
              ref={headlineRef}
              className="font-monument text-5xl font-bold uppercase leading-[0.88] tracking-[0.02em] text-[var(--text-primary)] sm:text-7xl lg:text-[5.8rem]"
            >
              {PORTFOLIO_CONFIG.identity.headline}
            </h1>

            <div
              ref={metaRowRef}
              className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
            >
              <div>
                <p className="font-tech text-lg font-medium tracking-[0.08em] text-[var(--text-secondary)] sm:text-xl">
                  {PORTFOLIO_CONFIG.identity.subHeadline}
                </p>
                <div className="mt-3 inline-flex items-center gap-2 font-code text-[10px] tracking-[0.22em] text-[var(--text-muted)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)]" />
                  <span>{PORTFOLIO_CONFIG.identity.availability}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <MagneticButton
                  variant="primary"
                  cursorLabel="ABOUT"
                  onClick={() => scrollTo("#about")}
                >
                  <span>EXPLORE MY WORLD</span>
                  <ArrowDown className="h-3.5 w-3.5" />
                </MagneticButton>

                <MagneticButton
                  variant="secondary"
                  cursorLabel="WORK"
                  onClick={() => scrollTo("#projects")}
                >
                  <span>VIEW PROJECTS</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                </MagneticButton>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Studio Control Bar (Always Accessible: Scroll Cue + 360° Explore Toggle) */}
        <div className="pointer-events-none relative z-30 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 pb-6 sm:px-8">
          {/* Initial Scroll Hint */}
          <div
            ref={initialCueRef}
            className={`flex items-center gap-3 font-code text-[10px] tracking-[0.24em] text-[var(--text-secondary)] transition-opacity ${
              exploreMode ? "opacity-0 pointer-events-none" : "opacity-100"
            }`}
          >
            <span className="inline-block h-5 w-px bg-[var(--accent-primary)] animate-pulse" />
            <span>SCROLL TO REVEAL STORY // CLICK LAMP OR SCREEN TO INTERACT</span>
          </div>

          {/* 360° Exploration Controls */}
          <div className="pointer-events-auto ml-auto flex items-center gap-2">
            {exploreMode ? (
              <>
                <button
                  type="button"
                  onClick={() => setResetSignal((n) => n + 1)}
                  data-cursor-mode="link"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 font-code text-[10px] tracking-[0.2em] text-[var(--text-primary)] backdrop-blur-md transition-colors hover:border-[var(--accent-primary)]"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  <span>RESET VIEW</span>
                </button>
                <button
                  type="button"
                  onClick={() => setExploreMode(false)}
                  data-cursor-mode="link"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-primary)] bg-[var(--accent-primary)] px-4 py-2 font-code text-[10px] font-semibold tracking-[0.2em] text-[var(--bg-primary)] transition-opacity hover:opacity-90"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>EXIT 360°</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  scrollTo("#hero");
                  setExploreMode(true);
                }}
                data-cursor-mode="link"
                data-cursor-magnet="true"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 font-code text-[10px] tracking-[0.2em] text-[var(--text-primary)] backdrop-blur-md transition-colors hover:border-[var(--accent-primary)]"
              >
                <Compass className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span>EXPLORE 360° ROOM</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
