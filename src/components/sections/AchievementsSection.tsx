"use client";

import React, { useEffect, useRef } from "react";
import { Award, GraduationCap, ShieldCheck } from "lucide-react";
import { PORTFOLIO_CONFIG } from "@/data/portfolio";
import { gsap, registerGsapPlugins } from "@/lib/gsap";
import { CodeTextReveal } from "@/components/ui/CodeTextReveal";

export function AchievementsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const rowsRef = useRef<HTMLDivElement>(null);
  const topRuleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    registerGsapPlugins();
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (topRuleRef.current) {
        gsap.fromTo(
          topRuleRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 86%",
              end: "top 52%",
              scrub: 0.6,
            },
          }
        );
      }

      if (rowsRef.current) {
        Array.from(rowsRef.current.children).forEach((row) => {
          gsap.fromTo(
            row,
            {
              clipPath: "inset(0 0 24% 0)",
              y: 20,
              opacity: 0.16,
            },
            {
              clipPath: "inset(0 0 0% 0)",
              y: 0,
              opacity: 1,
              ease: "power2.out",
              scrollTrigger: {
                trigger: row,
                start: "top 92%",
                end: "top 62%",
                scrub: 0.65,
              },
            }
          );
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const iconForType = (type: "education" | "achievement" | "certification") => {
    if (type === "education") return GraduationCap;
    if (type === "certification") return ShieldCheck;
    return Award;
  };

  return (
    <section
      id="achievements"
      ref={sectionRef}
      className="relative overflow-hidden bg-[var(--bg-primary)] py-28 sm:py-32 storybook-folio-page"
    >
      <div className="codex-hinge-edge absolute inset-x-0 top-0 h-px opacity-80" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-3 font-code text-xs tracking-[0.28em] text-[var(--accent-primary)]">
            <span className="h-px w-8 bg-[var(--accent-primary)]" />
            <span>APPENDIX {"//"} CREDENTIALS & RECOGNITION</span>
          </div>
          <span className="font-code text-[10px] tracking-[0.24em] text-[var(--text-muted)]">
            FOLIO 11
          </span>
        </div>

        <div className="mb-14 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <CodeTextReveal
            as="h2"
            scrub
            className="font-monument text-4xl font-bold uppercase leading-[0.92] tracking-[0.02em] text-[var(--text-primary)] sm:text-6xl"
          >
            ACADEMICS & MILESTONES.
          </CodeTextReveal>
          <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
            Structured digital archive for formal education, cloud
            certifications, and engineering recognition—fully editable in
            configuration.
          </p>
        </div>

        <div
          ref={topRuleRef}
          className="h-px w-full origin-left bg-[var(--accent-primary)]/60"
        />

        <div
          ref={rowsRef}
          className="divide-y divide-[var(--border-subtle)] border-b border-[var(--border-subtle)]"
        >
          {PORTFOLIO_CONFIG.achievements.map((item) => {
            const Icon = iconForType(item.type);
            return (
              <div
                key={item.id}
                className="group grid grid-cols-1 items-baseline gap-4 py-8 transition-colors duration-300 md:grid-cols-12 will-change-transform"
              >
                <div className="flex items-center gap-3.5 md:col-span-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-strong)] text-[var(--accent-primary)]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="font-code text-[10px] tracking-[0.22em] text-[var(--accent-primary)]">
                      {item.badge}
                    </div>
                    <div className="font-code text-xs text-[var(--text-muted)]">
                      {item.period}
                    </div>
                  </div>
                </div>

                <div className="md:col-span-6">
                  <h3 className="font-tech text-xl font-bold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-primary)]">
                    {item.title}
                  </h3>
                  <div className="mt-1 font-code text-xs text-[var(--accent-secondary)]">
                    {item.organization}
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {item.description}
                  </p>
                </div>

                <div className="font-code text-[10px] tracking-[0.2em] text-[var(--text-muted)] md:col-span-3 md:text-right">
                  {item.status}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
