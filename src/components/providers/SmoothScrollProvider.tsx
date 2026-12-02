"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import Lenis from "lenis";
import { gsap, registerGsapPlugins, ScrollTrigger } from "@/lib/gsap";
import { PORTFOLIO_CONFIG } from "@/data/portfolio";

interface SmoothScrollContextValue {
  scrollTo: (target: string | number | HTMLElement, offset?: number) => void;
  activeSection: string;
  isScrolled: boolean;
  introComplete: boolean;
  setIntroComplete: (value: boolean) => void;
  globalScrollProgressRef: React.MutableRefObject<number>;
  codexChapterProgressRef: React.MutableRefObject<number>;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue | null>(null);

export function useSmoothScroll() {
  const ctx = useContext(SmoothScrollContext);
  if (!ctx) {
    throw new Error("useSmoothScroll must be used inside SmoothScrollProvider");
  }
  return ctx;
}

export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const lenisRef = useRef<Lenis | null>(null);
  const globalScrollProgressRef = useRef(0);
  const codexChapterProgressRef = useRef(0);
  const [activeSection, setActiveSection] = useState<string>("hero");
  const [isScrolled, setIsScrolled] = useState(false);
  const [introComplete, setIntroComplete] = useState(false);

  useEffect(() => {
    registerGsapPlugins();

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const lenis = new Lenis({
      duration: prefersReducedMotion ? 0.01 : 1.18,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !prefersReducedMotion,
      touchMultiplier: 1.5,
      autoRaf: false,
    });

    lenisRef.current = lenis;

    const handleLenisScroll = ({
      scroll,
      limit,
    }: {
      scroll: number;
      limit: number;
    }) => {
      ScrollTrigger.update();
      globalScrollProgressRef.current = limit > 0 ? scroll / limit : 0;
      setIsScrolled(scroll > 48);
    };

    lenis.on("scroll", handleLenisScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const sectionTriggers: ScrollTrigger[] = [];
    const navIds = PORTFOLIO_CONFIG.navigation.map((n) => n.id);

    const setupSectionTriggers = () => {
      navIds.forEach((id, idx) => {
        const el = document.getElementById(id);
        if (!el) return;
        const trigger = ScrollTrigger.create({
          trigger: el,
          start: "top 45%",
          end: "bottom 45%",
          onEnter: () => setActiveSection(id),
          onEnterBack: () => setActiveSection(id),
          onUpdate: (self) => {
            if (self.isActive) {
              codexChapterProgressRef.current = idx + self.progress;
            }
          },
        });
        sectionTriggers.push(trigger);
      });
    };

    const rafId = requestAnimationFrame(() => {
      setupSectionTriggers();
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(rafId);
      sectionTriggers.forEach((t) => t.kill());
      gsap.ticker.remove(tick);
      lenis.off("scroll", handleLenisScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollTo = useCallback(
    (target: string | number | HTMLElement, offset = 0) => {
      const lenis = lenisRef.current;
      if (lenis) {
        lenis.scrollTo(target, {
          offset,
          duration: 1.25,
        });
        return;
      }

      if (typeof target === "string") {
        const el = document.querySelector(target);
        el?.scrollIntoView({ behavior: "smooth" });
      }
    },
    []
  );

  return (
    <SmoothScrollContext.Provider
      value={{
        scrollTo,
        activeSection,
        isScrolled,
        introComplete,
        setIntroComplete,
        globalScrollProgressRef,
        codexChapterProgressRef,
      }}
    >
      {children}
    </SmoothScrollContext.Provider>
  );
}
