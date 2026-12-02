"use client";

import React, { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, X } from "lucide-react";
import {
  PORTFOLIO_CONFIG,
  SkillCategoryId,
  SkillItem,
} from "@/data/portfolio";
import { Flip } from "@/lib/gsap";
import { CodeTextReveal } from "@/components/ui/CodeTextReveal";
import { StorybookSpread } from "@/components/ui/StorybookSpread";
import { TechDependencyBookMap } from "@/components/ui/TechDependencyBookMap";

export function SkillsSection() {
  const gridRef = useRef<HTMLDivElement>(null);

  const [activeCategory, setActiveCategory] = useState<
    SkillCategoryId | "all"
  >("all");
  const [selectedSkill, setSelectedSkill] = useState<SkillItem | null>(
    PORTFOLIO_CONFIG.skills[1]
  );

  const filteredSkills = useMemo(() => {
    if (activeCategory === "all") return PORTFOLIO_CONFIG.skills;
    return PORTFOLIO_CONFIG.skills.filter((s) => s.category === activeCategory);
  }, [activeCategory]);

  const connectedSkills = useMemo(() => {
    if (!selectedSkill) return [];
    return PORTFOLIO_CONFIG.skills.filter((s) =>
      (selectedSkill.connections as readonly string[]).includes(s.id)
    );
  }, [selectedSkill]);

  const handleCategoryChange = (next: SkillCategoryId | "all") => {
    const state = gridRef.current
      ? Flip.getState(gridRef.current.children)
      : null;
    setActiveCategory(next);
    if (state && gridRef.current) {
      requestAnimationFrame(() => {
        Flip.from(state, {
          duration: 0.42,
          ease: "power3.out",
          stagger: 0.015,
          absolute: false,
        });
      });
    }
  };

  return (
    <section
      id="skills"
      className="relative overflow-hidden bg-[var(--bg-secondary)] py-28 sm:py-36 storybook-folio-page"
    >
      <div className="codex-hinge-edge absolute inset-x-0 top-0 h-px opacity-80" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        {/* Book Chapter Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-3 font-code text-xs tracking-[0.28em] text-[var(--accent-primary)]">
            <span className="h-px w-8 bg-[var(--accent-primary)]" />
            <span>CHAPTER 02 {"//"} THE TECHNOLOGY UNIVERSE</span>
          </div>
          <span className="font-code text-[10px] tracking-[0.24em] text-[var(--text-muted)]">
            FOLIO 03 — 04
          </span>
        </div>

        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <CodeTextReveal
            as="h2"
            scrub
            className="font-monument text-4xl font-bold uppercase leading-[0.92] tracking-[0.02em] text-[var(--text-primary)] sm:text-6xl"
          >
            SYSTEMS DEPENDENCY MAP.
          </CodeTextReveal>
          <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
            An integrated architecture diagram embedded into the engineering
            book—select any node to trace live relationships from client UI to
            cloud infrastructure.
          </p>
        </div>

        {/* Sector Filter Tabs */}
        <div className="mt-10 flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-4">
          <button
            type="button"
            onClick={() => handleCategoryChange("all")}
            data-cursor-mode="link"
            className={`px-4 py-1.5 font-code text-[11px] tracking-[0.18em] transition-colors ${
              activeCategory === "all"
                ? "border-b-2 border-[var(--accent-primary)] text-[var(--accent-primary)]"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            ALL LAYERS ({PORTFOLIO_CONFIG.skills.length})
          </button>

          {PORTFOLIO_CONFIG.skillCategories.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                data-cursor-mode="link"
                className={`px-4 py-1.5 font-code text-[11px] tracking-[0.18em] transition-colors ${
                  active
                    ? "border-b-2 border-[var(--accent-primary)] text-[var(--accent-primary)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Digital Book Spread: Interactive Dependency Blueprint (Left) + Marginalia Inspector (Right) */}
        <div className="relative mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-0">
          {/* Central Book Spine Seam */}
          <div
            aria-hidden="true"
            className="storybook-spine-seam pointer-events-none absolute bottom-0 left-[66.666%] top-0 hidden w-px lg:block"
          />

          <StorybookSpread
            mode="folio-expand"
            className="lg:col-span-8 lg:pr-8"
          >
            <div className="mb-3 flex items-center justify-between font-code text-[10px] tracking-[0.22em] text-[var(--text-muted)]">
              <span>PAGE 02A // ARCHITECTURE TOPOLOGY DIAGRAM</span>
              <span className="text-[var(--accent-primary)]">
                HOVER OR CLICK NODE
              </span>
            </div>

            <div className="border-y border-[var(--border-subtle)] bg-[var(--bg-primary)]/55 py-4 px-2">
              <TechDependencyBookMap
                activeCategory={activeCategory}
                selectedSkill={selectedSkill}
                onSelectSkill={(skill) => setSelectedSkill(skill)}
              />
            </div>
          </StorybookSpread>

          <StorybookSpread
            mode="spine-right"
            className="flex flex-col justify-between lg:col-span-4 lg:pl-8"
          >
            <div className="mb-3 font-code text-[10px] tracking-[0.22em] text-[var(--accent-secondary)]">
              PAGE 02B // TECHNICAL MARGINALIA
            </div>

            <AnimatePresence mode="wait">
              {selectedSkill ? (
                <motion.div
                  key={selectedSkill.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24 }}
                  className="flex flex-1 flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between border-b border-[var(--border-subtle)] pb-4">
                      <div>
                        <span className="font-code text-[10px] tracking-[0.22em] text-[var(--accent-primary)] uppercase">
                          {selectedSkill.category}
                        </span>
                        <div className="mt-0.5 font-code text-[11px] text-[var(--text-muted)]">
                          {selectedSkill.focus}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedSkill(null)}
                        aria-label="Clear selected technology"
                        data-cursor-mode="link"
                        className="p-1 text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <h3 className="mt-6 font-monument text-5xl font-bold uppercase tracking-wide text-[var(--text-primary)]">
                      {selectedSkill.name}
                    </h3>

                    <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {selectedSkill.summary}
                    </p>

                    <div className="mt-6 border-t border-[var(--border-subtle)] pt-5">
                      <div className="mb-3 font-code text-[10px] tracking-[0.22em] text-[var(--text-muted)]">
                        ENGINEERING CAPABILITIES
                      </div>
                      <ul className="flex flex-col gap-2">
                        {selectedSkill.capabilities.map((cap) => (
                          <li
                            key={cap}
                            className="flex items-center gap-2.5 font-code text-xs text-[var(--text-primary)]"
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)]" />
                            <span>{cap}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {connectedSkills.length > 0 && (
                      <div className="mt-6 border-t border-[var(--border-subtle)] pt-5">
                        <div className="mb-3 font-code text-[10px] tracking-[0.22em] text-[var(--text-muted)]">
                          CONNECTED DEPENDENCIES
                        </div>
                        <div className="flex flex-col gap-2">
                          {connectedSkills.map((dep) => (
                            <button
                              key={dep.id}
                              type="button"
                              onClick={() => setSelectedSkill(dep)}
                              data-cursor-mode="link"
                              className="group flex items-center justify-between border-b border-[var(--border-subtle)] pb-1.5 text-left font-code text-xs text-[var(--text-primary)] transition-colors hover:text-[var(--accent-primary)]"
                            >
                              <span>
                                {selectedSkill.name} → {dep.name}
                              </span>
                              <ArrowRight className="h-3.5 w-3.5 text-[var(--accent-primary)] transition-transform group-hover:translate-x-1" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-1 items-center justify-center py-12 text-center font-tech text-sm text-[var(--text-secondary)]"
                >
                  Select any technology in the blueprint diagram to inspect its
                  role and system relationships.
                </motion.div>
              )}
            </AnimatePresence>
          </StorybookSpread>
        </div>

        {/* Clean Index Footnote Row */}
        <div
          ref={gridRef}
          className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[var(--border-subtle)] pt-6"
        >
          {filteredSkills.map((skill) => {
            const isSelected = selectedSkill?.id === skill.id;
            return (
              <button
                key={skill.id}
                type="button"
                onClick={() => setSelectedSkill(skill)}
                data-cursor-mode="link"
                className={`inline-flex items-baseline gap-2 border-b pb-1 text-left transition-all duration-200 ${
                  isSelected
                    ? "border-[var(--accent-primary)] text-[var(--accent-primary)]"
                    : "border-transparent text-[var(--text-secondary)] hover:border-[var(--border-subtle)] hover:text-[var(--text-primary)]"
                }`}
              >
                <span className="font-code text-[9px] uppercase text-[var(--text-muted)]">
                  {skill.category.slice(0, 2)}
                </span>
                <span className="font-tech text-sm font-semibold">
                  {skill.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
