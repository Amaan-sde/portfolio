"use client";

import React, { useRef } from "react";
import { gsap } from "@/lib/gsap";

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  href?: string;
  target?: string;
  rel?: string;
  variant?: "primary" | "secondary" | "ghost";
  cursorLabel?: string;
  strength?: number;
  type?: "button" | "submit" | "reset";
  ariaLabel?: string;
}

export function MagneticButton({
  children,
  className = "",
  onClick,
  href,
  target,
  rel,
  variant = "primary",
  cursorLabel = "",
  strength = 0.28,
  type = "button",
  ariaLabel,
}: MagneticButtonProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLSpanElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const el = outerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);

    gsap.to(el, {
      x: dx * strength,
      y: dy * strength,
      duration: 0.32,
      ease: "power3.out",
    });

    if (innerRef.current) {
      gsap.to(innerRef.current, {
        x: dx * (strength * 0.4),
        y: dy * (strength * 0.4),
        duration: 0.32,
        ease: "power3.out",
      });
    }
  };

  const handleMouseLeave = () => {
    const el = outerRef.current;
    if (!el) return;
    gsap.to(el, {
      x: 0,
      y: 0,
      duration: 0.5,
      ease: "elastic.out(1, 0.5)",
    });
    if (innerRef.current) {
      gsap.to(innerRef.current, {
        x: 0,
        y: 0,
        duration: 0.5,
        ease: "elastic.out(1, 0.5)",
      });
    }
  };

  const variantClasses = {
    primary:
      "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--bg-primary)] hover:opacity-90",
    secondary:
      "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] backdrop-blur-md hover:border-[var(--accent-primary)]",
    ghost:
      "border-transparent bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
  }[variant];

  const baseClass = `group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full border px-6 py-3 font-tech text-xs font-semibold tracking-[0.18em] uppercase transition-all duration-300 ${variantClasses} ${className}`;

  const content = (
    <span ref={innerRef} className="relative z-10 inline-flex items-center gap-2">
      {children}
    </span>
  );

  return (
    <div
      ref={outerRef}
      data-cursor-magnet="true"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="inline-block will-change-transform"
    >
      {href ? (
        <a
          href={href}
          target={target}
          rel={rel}
          aria-label={ariaLabel}
          data-cursor-mode="link"
          data-cursor-label={cursorLabel}
          className={baseClass}
        >
          {content}
        </a>
      ) : (
        <button
          type={type}
          onClick={onClick}
          aria-label={ariaLabel}
          data-cursor-mode="link"
          data-cursor-label={cursorLabel}
          className={baseClass}
        >
          {content}
        </button>
      )}
    </div>
  );
}
