"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUp,
  Check,
  Copy,
  Mail,
  Send,
  X,
} from "lucide-react";
import { PORTFOLIO_CONFIG } from "@/data/portfolio";
import { gsap, registerGsapPlugins } from "@/lib/gsap";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { CodeTextReveal } from "@/components/ui/CodeTextReveal";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { StorybookSpread } from "@/components/ui/StorybookSpread";
import {
  GitHubIcon,
  LinkedInIcon,
  XIcon,
} from "@/components/ui/BrandIcons";

export function ContactSection() {
  const { scrollTo } = useSmoothScroll();
  const sectionRef = useRef<HTMLElement>(null);
  const leftFolioRef = useRef<HTMLDivElement>(null);
  const rightFolioRef = useRef<HTMLDivElement>(null);

  const [copied, setCopied] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    message: "",
  });

  useEffect(() => {
    registerGsapPlugins();
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (leftFolioRef.current && rightFolioRef.current) {
        gsap.fromTo(
          leftFolioRef.current,
          { x: -36, opacity: 0.25 },
          {
            x: 0,
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 85%",
              end: "top 40%",
              scrub: 0.65,
            },
          }
        );
        gsap.fromTo(
          rightFolioRef.current,
          { x: 36, opacity: 0.25 },
          {
            x: 0,
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 85%",
              end: "top 40%",
              scrub: 0.65,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_CONFIG.identity.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${PORTFOLIO_CONFIG.identity.email}`;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setComposerOpen(false);
      setFormState({ name: "", email: "", message: "" });
    }, 1800);
  };

  const socials = [
    {
      name: "GITHUB",
      href: PORTFOLIO_CONFIG.identity.github,
      icon: GitHubIcon,
    },
    {
      name: "LINKEDIN",
      href: PORTFOLIO_CONFIG.identity.linkedin,
      icon: LinkedInIcon,
    },
    {
      name: "X",
      href: PORTFOLIO_CONFIG.identity.twitter,
      icon: XIcon,
    },
    {
      name: "EMAIL",
      href: `mailto:${PORTFOLIO_CONFIG.identity.email}`,
      icon: Mail,
    },
  ];

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[var(--bg-secondary)] pt-28 storybook-folio-page"
    >
      <div className="codex-hinge-edge absolute inset-x-0 top-0 h-px opacity-80" />

      {/* Subtle Converging Left & Right Book Edge Lines */}
      <div
        ref={leftFolioRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-24 left-6 hidden w-px bg-gradient-to-b from-transparent via-[var(--accent-primary)]/40 to-transparent lg:block"
      />
      <div
        ref={rightFolioRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-24 right-6 hidden w-px bg-gradient-to-b from-transparent via-[var(--accent-primary)]/40 to-transparent lg:block"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-5 py-16 text-center sm:px-8">
        <div className="mb-8 flex w-full max-w-2xl items-center justify-center gap-4">
          <StorybookSpread mode="page-converge-left" className="flex-1">
            <div className="h-px w-full bg-gradient-to-r from-transparent to-[var(--accent-primary)]" />
          </StorybookSpread>
          <span className="font-code text-xs tracking-[0.28em] text-[var(--accent-primary)]">
            CHAPTER 05 {"//"} THE NEXT CHAPTER
          </span>
          <StorybookSpread mode="page-converge-right" className="flex-1">
            <div className="h-px w-full bg-gradient-to-l from-transparent to-[var(--accent-primary)]" />
          </StorybookSpread>
        </div>

        <CodeTextReveal
          as="h2"
          scrub
          className="max-w-5xl font-monument text-5xl font-bold uppercase leading-[0.88] tracking-[0.02em] text-[var(--text-primary)] sm:text-7xl lg:text-[6.2rem]"
        >
          LET&apos;S BUILD SOMETHING EXTRAORDINARY.
        </CodeTextReveal>

        <p className="mt-6 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          The engineering journey continues—open to ambitious full-stack
          collaborations, interactive 3D web experiences, and creative
          engineering roles.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <MagneticButton
            variant="primary"
            cursorLabel="COMPOSE"
            onClick={() => setComposerOpen(true)}
          >
            <Send className="h-4 w-4" />
            <span>LET&apos;S CONNECT</span>
          </MagneticButton>

          <MagneticButton
            variant="secondary"
            cursorLabel="EMAIL"
            href={`mailto:${PORTFOLIO_CONFIG.identity.email}`}
          >
            <Mail className="h-4 w-4 text-[var(--accent-primary)]" />
            <span>SEND AN EMAIL</span>
          </MagneticButton>
        </div>

        <button
          type="button"
          onClick={handleCopyEmail}
          data-cursor-mode="link"
          data-cursor-label="COPY"
          className="mt-6 inline-flex items-center gap-2.5 border-b border-[var(--border-subtle)] pb-1.5 font-code text-xs tracking-[0.18em] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]"
        >
          <span>{PORTFOLIO_CONFIG.identity.email}</span>
          {copied ? (
            <Check className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
          ) : (
            <Copy className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
          )}
        </button>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-6">
          {socials.map((soc) => {
            const Icon = soc.icon;
            return (
              <a
                key={soc.name}
                href={soc.href}
                target={soc.name === "EMAIL" ? undefined : "_blank"}
                rel={soc.name === "EMAIL" ? undefined : "noreferrer"}
                data-cursor-mode="link"
                data-cursor-magnet="true"
                className="group inline-flex items-center gap-2 font-code text-[11px] tracking-[0.22em] text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-primary)]"
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{soc.name}</span>
              </a>
            );
          })}
        </div>
      </div>

      <footer className="relative z-10 border-t border-[var(--border-subtle)] bg-[var(--bg-primary)]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-6 sm:flex-row sm:px-8">
          <div className="font-code text-[11px] tracking-[0.2em] text-[var(--text-muted)]">
            © 2026 {PORTFOLIO_CONFIG.identity.name} {"//"} LIVING DIGITAL
            ENGINEERING STORYBOOK
          </div>

          <button
            type="button"
            onClick={() => scrollTo("#hero")}
            data-cursor-mode="link"
            data-cursor-magnet="true"
            className="group inline-flex items-center gap-2 font-code text-[10px] tracking-[0.22em] text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-primary)]"
          >
            <span>RETURN TO OPENING STUDIO</span>
            <ArrowUp className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5" />
          </button>
        </div>
      </footer>

      {/* Direct Message Drawer Modal */}
      <AnimatePresence>
        {composerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setComposerOpen(false)}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg border border-[var(--border-strong)] bg-[var(--bg-primary)] p-6 sm:p-8"
            >
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                aria-label="Close message composer"
                data-cursor-mode="link"
                className="absolute right-5 top-5 p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="font-code text-[10px] tracking-[0.24em] text-[var(--accent-primary)]">
                CHAPTER 05 // DIRECT TRANSMISSION
              </div>
              <h3 className="mt-2 font-monument text-4xl font-bold uppercase tracking-wide text-[var(--text-primary)]">
                INITIATE CONVERSATION
              </h3>

              {submitted ? (
                <div className="my-10 flex flex-col items-center text-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--accent-primary)]/50 text-[var(--accent-primary)]">
                    <Check className="h-6 w-6" />
                  </div>
                  <p className="font-tech text-lg font-semibold text-[var(--text-primary)]">
                    Transmission Ready
                  </p>
                  <p className="mt-1 font-code text-xs text-[var(--text-muted)]">
                    Direct email: {PORTFOLIO_CONFIG.identity.email}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
                  <div>
                    <label className="mb-1.5 block font-code text-[10px] tracking-[0.2em] text-[var(--text-muted)]">
                      NAME
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.name}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, name: e.target.value }))
                      }
                      placeholder="Your name"
                      className="w-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition-colors focus:border-[var(--accent-primary)]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-code text-[10px] tracking-[0.2em] text-[var(--text-muted)]">
                      EMAIL
                    </label>
                    <input
                      type="email"
                      required
                      value={formState.email}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, email: e.target.value }))
                      }
                      placeholder="you@domain.com"
                      className="w-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition-colors focus:border-[var(--accent-primary)]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-code text-[10px] tracking-[0.2em] text-[var(--text-muted)]">
                      MESSAGE
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={formState.message}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, message: e.target.value }))
                      }
                      placeholder="Tell me about your project or role..."
                      className="w-full resize-none border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition-colors focus:border-[var(--accent-primary)]"
                    />
                  </div>
                  <div className="mt-2 flex justify-end">
                    <MagneticButton type="submit" variant="primary" cursorLabel="SEND">
                      <Send className="h-4 w-4" />
                      <span>SEND MESSAGE</span>
                    </MagneticButton>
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
