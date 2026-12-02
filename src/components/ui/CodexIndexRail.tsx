"use client";

import React from "react";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

const STORYBOOK_CHAPTERS = [
  { id: "about", code: "CH.01", label: "IDENTITY" },
  { id: "skills", code: "CH.02", label: "STACK MAP" },
  { id: "experience", code: "CH.03", label: "EVOLUTION" },
  { id: "projects", code: "CH.04", label: "ARCHIVE" },
  { id: "achievements", code: "APPX", label: "CREDENTIALS" },
  { id: "contact", code: "CH.05", label: "NEXT CHAPTER" },
];

export function CodexIndexRail() {
  const { activeSection, scrollTo } = useSmoothScroll();
  const visible = activeSection !== "hero";

  return (
    <aside
      aria-label="Engineering Storybook Chapters"
      className={`fixed right-5 top-1/2 z-[80] hidden -translate-y-1/2 flex-col items-end gap-3 transition-all duration-500 2xl:flex ${
        visible
          ? "opacity-100 translate-x-0"
          : "pointer-events-none opacity-0 translate-x-4"
      }`}
    >
      <div className="mb-1 font-code text-[9px] tracking-[0.26em] text-[var(--text-muted)]">
        BOOK // CHAPTERS
      </div>

      {STORYBOOK_CHAPTERS.map((ch) => {
        const isActive = activeSection === ch.id;
        return (
          <button
            key={ch.id}
            type="button"
            onClick={() => scrollTo(`#${ch.id}`)}
            data-cursor-mode="link"
            className="group flex items-center gap-2.5 text-right"
          >
            <span
              className={`font-code text-[9px] tracking-[0.2em] transition-all duration-300 ${
                isActive
                  ? "text-[var(--accent-primary)] opacity-100"
                  : "text-[var(--text-muted)] opacity-0 group-hover:opacity-100"
              }`}
            >
              {ch.code} · {ch.label}
            </span>
            <span
              className={`block h-px transition-all duration-300 ${
                isActive
                  ? "w-7 bg-[var(--accent-primary)] shadow-[0_0_8px_var(--accent-primary)]"
                  : "w-3 bg-[var(--border-subtle)] group-hover:w-5 group-hover:bg-[var(--accent-secondary)]"
              }`}
            />
          </button>
        );
      })}
    </aside>
  );
}
