"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Moon, Sun } from "lucide-react";
import { PORTFOLIO_CONFIG } from "@/data/portfolio";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { useTheme } from "@/components/providers/ThemeProvider";

const PRIMARY_NAV = PORTFOLIO_CONFIG.navigation.filter(
  (item) => item.id !== "achievements"
);

export function Navbar() {
  const { scrollTo, activeSection, isScrolled } = useSmoothScroll();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleNavigate = (id: string) => {
    setMenuOpen(false);
    scrollTo(`#${id}`, 0);
  };

  const displayActive =
    activeSection === "achievements" ? "projects" : activeSection;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[100] transition-all duration-500 ${
          isScrolled
            ? "border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-3 backdrop-blur-xl"
            : "border-b border-transparent bg-transparent py-5"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8">
          {/* Minimal Architectural Brand Mark */}
          <button
            type="button"
            onClick={() => handleNavigate("hero")}
            data-cursor-mode="link"
            data-cursor-magnet="true"
            className="group flex items-center gap-3 text-left"
          >
            <div className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-colors duration-300 group-hover:border-[var(--accent-primary)]">
              <span className="font-monument text-lg font-bold tracking-wider text-[var(--text-primary)]">
                AK
              </span>
            </div>
            <div className="hidden sm:flex flex-col">
              <span className="font-tech text-xs font-semibold tracking-[0.26em] text-[var(--text-primary)]">
                {PORTFOLIO_CONFIG.identity.name}
              </span>
              <span className="font-code text-[10px] tracking-[0.18em] text-[var(--text-muted)]">
                3D STUDIO {"//"} SYSTEMS
              </span>
            </div>
          </button>

          {/* Desktop Center Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 backdrop-blur-md"
          >
            {PRIMARY_NAV.map((item) => {
              const isActive = displayActive === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  data-cursor-mode="link"
                  data-cursor-magnet="true"
                  className={`relative px-4 py-1.5 font-tech text-[11px] font-medium tracking-[0.2em] transition-colors duration-300 ${
                    isActive
                      ? "text-[var(--text-primary)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                      }}
                      className="absolute inset-x-3 bottom-0.5 h-[2px] rounded-full bg-[var(--accent-primary)]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Animated Theme Switcher + Connect + Mobile Menu */}
          <div className="flex items-center gap-2.5">
            {/* Animated Dark / Light Theme Switcher */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              data-cursor-mode="link"
              data-cursor-magnet="true"
              data-cursor-label={theme === "dark" ? "DAY" : "NIGHT"}
              className="group relative flex h-9 items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 backdrop-blur-md transition-colors duration-300 hover:border-[var(--accent-primary)]"
            >
              <AnimatePresence mode="wait" initial={false}>
                {theme === "dark" ? (
                  <motion.span
                    key="moon"
                    initial={{ rotate: -45, opacity: 0, scale: 0.7 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: 45, opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.25 }}
                    className="flex items-center gap-1.5 font-code text-[10px] tracking-[0.16em] text-[var(--text-secondary)]"
                  >
                    <Moon className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                    <span className="hidden sm:inline">NIGHT</span>
                  </motion.span>
                ) : (
                  <motion.span
                    key="sun"
                    initial={{ rotate: 45, opacity: 0, scale: 0.7 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: -45, opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.25 }}
                    className="flex items-center gap-1.5 font-code text-[10px] tracking-[0.16em] text-[var(--text-secondary)]"
                  >
                    <Sun className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                    <span className="hidden sm:inline">DAY</span>
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <button
              type="button"
              onClick={() => handleNavigate("contact")}
              data-cursor-mode="link"
              data-cursor-magnet="true"
              className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 font-code text-[10px] tracking-[0.18em] text-[var(--text-primary)] backdrop-blur-md transition-colors duration-300 hover:border-[var(--accent-primary)]"
            >
              <span>CONNECT</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              className="lg:hidden relative flex h-9 w-9 flex-col items-center justify-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] backdrop-blur-md"
            >
              <span
                className={`h-[1.5px] w-4 bg-[var(--text-primary)] transition-all duration-300 ${
                  menuOpen ? "translate-y-[4.5px] rotate-45" : ""
                }`}
              />
              <span
                className={`h-[1.5px] w-4 bg-[var(--text-primary)] transition-all duration-300 ${
                  menuOpen ? "-translate-y-[4.5px] -rotate-45" : ""
                }`}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Mobile Navigation */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[95] flex flex-col justify-between bg-[var(--bg-primary)] px-6 pb-10 pt-28 lg:hidden"
          >
            <div className="pointer-events-none absolute inset-0 studio-grid-bg opacity-60" />

            <nav className="relative z-10 flex flex-col gap-2">
              {PRIMARY_NAV.map((item, idx) => {
                const isActive = displayActive === item.id;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    initial={{ opacity: 0, x: -28 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{
                      delay: 0.04 * idx,
                      duration: 0.36,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    onClick={() => handleNavigate(item.id)}
                    className="group flex items-baseline justify-between border-b border-[var(--border-subtle)] py-3.5 text-left"
                  >
                    <div className="flex items-baseline gap-4">
                      <span className="font-code text-xs text-[var(--accent-primary)]">
                        {item.code}
                      </span>
                      <span
                        className={`font-monument text-4xl font-bold tracking-wider transition-colors ${
                          isActive
                            ? "text-[var(--accent-primary)]"
                            : "text-[var(--text-primary)]"
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>
                    <ArrowUpRight className="h-5 w-5 text-[var(--text-muted)]" />
                  </motion.button>
                );
              })}
            </nav>

            <div className="relative z-10 flex flex-col gap-3 border-t border-[var(--border-subtle)] pt-6">
              <span className="font-code text-xs tracking-[0.2em] text-[var(--text-muted)]">
                {PORTFOLIO_CONFIG.identity.email}
              </span>
              <div className="flex gap-5 font-code text-xs text-[var(--accent-primary)]">
                <a
                  href={PORTFOLIO_CONFIG.identity.github}
                  target="_blank"
                  rel="noreferrer"
                >
                  GITHUB
                </a>
                <a
                  href={PORTFOLIO_CONFIG.identity.linkedin}
                  target="_blank"
                  rel="noreferrer"
                >
                  LINKEDIN
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
