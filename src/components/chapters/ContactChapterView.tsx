"use client";

import React from "react";
import { ArrowUp, Check, Copy, Mail } from "lucide-react";
import { PORTFOLIO_CONFIG } from "@/data/portfolio";
import { GitHubIcon, LinkedInIcon, XIcon } from "@/components/ui/BrandIcons";
import { SpatialLayer } from "@/components/ui/SpatialLayer";
import { KineticHeadline } from "@/components/ui/KineticHeadline";

interface ContactChapterViewProps {
  progress?: number;
  alpha: number;
  copied: boolean;
  onCopyEmail: () => void;
  onOpenComposer: () => void;
  onReturnToStudio: () => void;
}

export function ContactChapterView({
  progress = 0.5,
  alpha,
  copied,
  onCopyEmail,
  onOpenComposer,
  onReturnToStudio,
}: ContactChapterViewProps) {
  return (
    <div
      style={{ opacity: alpha }}
      className="relative flex h-full w-full flex-col overflow-y-auto bg-[var(--bg-primary)] px-5 pb-24 pt-20 sm:px-8"
    >
      <div className="relative z-10 mx-auto my-auto w-full max-w-7xl">
        <SpatialLayer progress={progress} enterStart={0} enterEnd={0.14} exitStart={1.1} exitEnd={1.2} fromY={-14} fromZ={-50}>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
            <div className="flex items-center gap-3 font-code text-xs tracking-[0.28em] text-[var(--accent-primary)]">
              <span className="h-px w-8 bg-[var(--accent-primary)]" />
              <span>CHAPTER 05 {"//"} THE NEXT CHAPTER</span>
            </div>
            <span className="font-code text-[10px] tracking-[0.24em] text-[var(--text-muted)]">
              FINAL FOLIO · OPEN TRANSMISSION
            </span>
          </div>
        </SpatialLayer>

        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <SpatialLayer progress={progress} enterStart={0.02} enterEnd={0.18} exitStart={1.1} exitEnd={1.2} fromY={10} fromZ={-40}>
              <div className="font-code text-[11px] tracking-[0.22em] text-[var(--accent-secondary)]">
                THE ENGINEERING STORY CONTINUES
              </div>
            </SpatialLayer>

            <KineticHeadline
              text="LET'S BUILD SOMETHING EXTRAORDINARY."
              progress={progress}
              enterStart={0.04}
              enterEnd={0.24}
              exitStart={1.1}
              exitEnd={1.2}
              className="font-monument text-3xl font-bold uppercase leading-[0.94] tracking-[0.02em] text-[var(--text-primary)] sm:text-5xl lg:text-6xl"
            />

            <SpatialLayer progress={progress} enterStart={0.1} enterEnd={0.3} exitStart={1.1} exitEnd={1.2} fromY={14} fromZ={-60}>
              <p className="max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                Every system begins as a question on an empty page. Open to
                ambitious full-stack engineering roles, AI architectures, and
                interactive 3D web experiences.
              </p>
            </SpatialLayer>

            <SpatialLayer progress={progress} enterStart={0.14} enterEnd={0.34} exitStart={1.1} exitEnd={1.2} fromY={16} fromZ={-70}>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onOpenComposer}
                  data-cursor-mode="link"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-primary)] px-5 py-2.5 font-code text-xs font-semibold tracking-[0.18em] text-[var(--bg-primary)] transition-opacity hover:opacity-90"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>INITIATE CONVERSATION</span>
                </button>

                <button
                  type="button"
                  onClick={onCopyEmail}
                  data-cursor-mode="link"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 py-2.5 font-code text-xs tracking-[0.14em] text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  )}
                  <span>{copied ? "COPIED EMAIL" : PORTFOLIO_CONFIG.identity.email}</span>
                </button>
              </div>
            </SpatialLayer>
          </div>

          <SpatialLayer
            progress={progress}
            enterStart={0.12}
            enterEnd={0.34}
            exitStart={1.1}
            exitEnd={1.2}
            fromX={28}
            fromZ={-120}
            fromRotateY={-12}
            className="flex flex-col justify-between gap-5 border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/85 p-6 shadow-2xl lg:col-span-5"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <div>
                <div className="font-code text-[10px] tracking-[0.22em] text-[var(--text-muted)]">
                  AUTHOR // MONOGRAPH
                </div>
                <div className="mt-1 font-tech text-base font-semibold text-[var(--text-primary)]">
                  {PORTFOLIO_CONFIG.identity.name}
                </div>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-primary)]/40 bg-[var(--bg-surface)] px-3 py-1 font-code text-[10px] tracking-[0.2em] text-[var(--accent-primary)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)] animate-pulse" />
                STATUS // READY
              </span>
            </div>

            <div className="divide-y divide-[var(--border-subtle)]">
              <a
                href={PORTFOLIO_CONFIG.identity.github}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between py-3 font-code text-xs text-[var(--text-primary)] transition-colors hover:text-[var(--accent-primary)]"
              >
                <span className="inline-flex items-center gap-2.5">
                  <GitHubIcon className="h-4 w-4 text-[var(--accent-primary)]" />
                  GITHUB
                </span>
                <span className="text-[var(--text-muted)]">@amaankhan-dev</span>
              </a>
              <a
                href={PORTFOLIO_CONFIG.identity.linkedin}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between py-3 font-code text-xs text-[var(--text-primary)] transition-colors hover:text-[var(--accent-primary)]"
              >
                <span className="inline-flex items-center gap-2.5">
                  <LinkedInIcon className="h-4 w-4 text-[var(--accent-primary)]" />
                  LINKEDIN
                </span>
                <span className="text-[var(--text-muted)]">/in/amaankhan-dev</span>
              </a>
              <a
                href={PORTFOLIO_CONFIG.identity.twitter}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between py-3 font-code text-xs text-[var(--text-primary)] transition-colors hover:text-[var(--accent-primary)]"
              >
                <span className="inline-flex items-center gap-2.5">
                  <XIcon className="h-4 w-4 text-[var(--accent-primary)]" />
                  X // TWITTER
                </span>
                <span className="text-[var(--text-muted)]">@amaankhan_dev</span>
              </a>
            </div>

            <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
              <span className="font-code text-[10px] tracking-[0.2em] text-[var(--text-muted)]">
                © {PORTFOLIO_CONFIG.identity.name} · 2026
              </span>
              <button
                type="button"
                onClick={onReturnToStudio}
                data-cursor-mode="link"
                className="inline-flex items-center gap-1.5 font-code text-[11px] tracking-[0.18em] text-[var(--accent-primary)]"
              >
                <ArrowUp className="h-3.5 w-3.5" />
                <span>RETURN TO 3D STUDIO</span>
              </button>
            </div>
          </SpatialLayer>
        </div>
      </div>
    </div>
  );
}
