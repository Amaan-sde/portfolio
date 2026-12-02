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
import { TechDependencyBookMap } from "@/components/ui/TechDependencyBookMap";
import { SpatialLayer } from "@/components/ui/SpatialLayer";
import { KineticHeadline } from "@/components/ui/KineticHeadline";

interface SkillsChapterViewProps {
  progress: number;
  alpha: number;
  selectedSkillId: string;
  onSelectSkillId: (skillId: string) => void;
}

export function SkillsChapterView({
  progress,
  alpha,
  selectedSkillId,
  onSelectSkillId,
}: SkillsChapterViewProps) {
  const indexRowRef = useRef<HTMLDivElement>(null);
  const [activeCategory, setActiveCategory] = useState<SkillCategoryId | "all">(
    "all"
  );

  const selectedSkill = useMemo<SkillItem | null>(
    () =>
      PORTFOLIO_CONFIG.skills.find((s) => s.id === selectedSkillId) ??
      PORTFOLIO_CONFIG.skills[0] ??
      null,
    [selectedSkillId]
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
    const state = indexRowRef.current
      ? Flip.getState(indexRowRef.current.children)
      : null;
    setActiveCategory(next);
    if (state && indexRowRef.current) {
      requestAnimationFrame(() => {
        Flip.from(state, {
          duration: 0.38,
          ease: "power3.out",
          stagger: 0.012,
          absolute: false,
        });
      });
    }
  };

  return (
    <div
      style={{ opacity: alpha }}
      className="relative flex h-full w-full flex-col overflow-y-auto bg-[var(--bg-primary)] px-5 pb-24 pt-20 sm:px-8"
    >
      <div className="relative z-10 mx-auto my-auto w-full max-w-7xl">
        <SpatialLayer
          progress={progress}
          enterStart={0.0}
          enterEnd={0.14}
          fromY={-14}
          fromZ={-50}
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
            <div className="flex items-center gap-3 font-code text-xs tracking-[0.28em] text-[var(--accent-primary)]">
              <span className="h-px w-8 bg-[var(--accent-primary)]" />
              <span>CHAPTER 02 {"//"} THE TECHNOLOGY UNIVERSE</span>
            </div>
            <span className="font-code text-[10px] tracking-[0.24em] text-[var(--text-muted)]">
              INTERACTIVE TOPOLOGY · FOLIO 03 — 04
            </span>
          </div>
        </SpatialLayer>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <KineticHeadline
            text="SYSTEMS DEPENDENCY MAP."
            progress={progress}
            enterStart={0.02}
            enterEnd={0.22}
            className="font-monument text-3xl font-bold uppercase leading-[0.94] tracking-[0.02em] text-[var(--text-primary)] sm:text-5xl"
          />
          <SpatialLayer
            progress={progress}
            enterStart={0.06}
            enterEnd={0.24}
            fromX={20}
            fromZ={-60}
          >
            <p className="max-w-md text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              The interactive architecture graph expanded from Page 02—click any
              node to trace live upstream and downstream dependencies.
            </p>
          </SpatialLayer>
        </div>

        <SpatialLayer
          progress={progress}
          enterStart={0.08}
          enterEnd={0.26}
          fromY={10}
          fromZ={-50}
          className="mt-5 flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-3"
        >
          <button
            type="button"
            onClick={() => handleCategoryChange("all")}
            data-cursor-mode="link"
            className={`px-3.5 py-1 font-code text-[10px] tracking-[0.18em] transition-colors ${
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
                className={`px-3.5 py-1 font-code text-[10px] tracking-[0.18em] transition-colors ${
                  active
                    ? "border-b-2 border-[var(--accent-primary)] text-[var(--accent-primary)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </SpatialLayer>

        {/* Main Spread: Dependency Graph + Technical Marginalia */}
        <div className="relative mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-0">
          <div
            aria-hidden="true"
            className="storybook-spine-seam pointer-events-none absolute bottom-0 left-[66.666%] top-0 hidden w-px lg:block"
          />

          <SpatialLayer
            progress={progress}
            enterStart={0.08}
            enterEnd={0.3}
            fromX={-24}
            fromZ={-130}
            fromRotateX={8}
            fromScale={0.94}
            className="lg:col-span-8 lg:pr-8"
          >
            <div className="mb-2 flex items-center justify-between font-code text-[10px] tracking-[0.22em] text-[var(--text-muted)]">
              <span>PAGE 02A // ARCHITECTURE TOPOLOGY DIAGRAM</span>
              <span className="text-[var(--accent-primary)]">
                HOVER OR CLICK NODE
              </span>
            </div>
            <div className="border-y border-[var(--border-subtle)] bg-[var(--bg-secondary)]/65 px-2 py-2.5">
              <TechDependencyBookMap
                activeCategory={activeCategory}
                selectedSkill={selectedSkill}
                onSelectSkill={(skill) => onSelectSkillId(skill.id)}
                revealProgress={Math.max(0.42, progress)}
              />
            </div>
          </SpatialLayer>

          <SpatialLayer
            progress={progress}
            enterStart={0.14}
            enterEnd={0.34}
            fromX={30}
            fromZ={-100}
            fromRotateY={-12}
            className="flex flex-col justify-between lg:col-span-4 lg:pl-8"
          >
            <div className="mb-2 font-code text-[10px] tracking-[0.22em] text-[var(--accent-secondary)]">
              PAGE 02B // TECHNICAL MARGINALIA
            </div>

            <AnimatePresence mode="wait">
              {selectedSkill ? (
                <motion.div
                  key={selectedSkill.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="flex flex-1 flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between border-b border-[var(--border-subtle)] pb-3">
                      <div>
                        <span className="font-code text-[10px] uppercase tracking-[0.22em] text-[var(--accent-primary)]">
                          {selectedSkill.category}
                        </span>
                        <div className="mt-0.5 font-code text-[11px] text-[var(--text-muted)]">
                          {selectedSkill.focus}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectSkillId("react")}
                        aria-label="Reset selected technology"
                        data-cursor-mode="link"
                        className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <h3 className="mt-4 font-monument text-3xl font-bold uppercase tracking-wide text-[var(--text-primary)] sm:text-4xl">
                      {selectedSkill.name}
                    </h3>

                    <p className="mt-2.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                      {selectedSkill.summary}
                    </p>

                    <div className="mt-4 border-t border-[var(--border-subtle)] pt-3.5">
                      <div className="mb-2 font-code text-[10px] tracking-[0.22em] text-[var(--text-muted)]">
                        ENGINEERING CAPABILITIES
                      </div>
                      <ul className="flex flex-col gap-1.5">
                        {selectedSkill.capabilities.map((cap) => (
                          <li
                            key={cap}
                            className="flex items-center gap-2 font-code text-xs text-[var(--text-primary)]"
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)]" />
                            <span>{cap}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {connectedSkills.length > 0 && (
                      <div className="mt-4 border-t border-[var(--border-subtle)] pt-3.5">
                        <div className="mb-2 font-code text-[10px] tracking-[0.22em] text-[var(--text-muted)]">
                          CONNECTED DEPENDENCIES
                        </div>
                        <div className="flex flex-col gap-1.5">
                          {connectedSkills.slice(0, 4).map((dep) => (
                            <button
                              key={dep.id}
                              type="button"
                              onClick={() => onSelectSkillId(dep.id)}
                              data-cursor-mode="link"
                              className="group flex items-center justify-between border-b border-[var(--border-subtle)] pb-1 text-left font-code text-xs text-[var(--text-primary)] transition-colors hover:text-[var(--accent-primary)]"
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
              ) : null}
            </AnimatePresence>
          </SpatialLayer>
        </div>

        <SpatialLayer
          progress={progress}
          enterStart={0.18}
          enterEnd={0.36}
          fromY={14}
          fromZ={-40}
        >
          <div
            ref={indexRowRef}
            className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--border-subtle)] pt-3.5"
          >
            {filteredSkills.map((skill) => {
              const isSelected = selectedSkill?.id === skill.id;
              return (
                <button
                  key={skill.id}
                  type="button"
                  onClick={() => onSelectSkillId(skill.id)}
                  data-cursor-mode="link"
                  className={`inline-flex items-baseline gap-1.5 border-b pb-0.5 text-left transition-all ${
                    isSelected
                      ? "border-[var(--accent-primary)] text-[var(--accent-primary)]"
                      : "border-transparent text-[var(--text-secondary)] hover:border-[var(--border-subtle)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <span className="font-code text-[9px] uppercase text-[var(--text-muted)]">
                    {skill.category.slice(0, 2)}
                  </span>
                  <span className="font-tech text-xs font-semibold sm:text-sm">
                    {skill.name}
                  </span>
                </button>
              );
            })}
          </div>
        </SpatialLayer>
      </div>
    </div>
  );
}
