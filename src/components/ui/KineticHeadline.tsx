"use client";

import React from "react";

interface KineticHeadlineProps {
  text: string;
  progress: number;
  enterStart?: number;
  enterEnd?: number;
  exitStart?: number;
  exitEnd?: number;
  className?: string;
  as?: "h1" | "h2" | "h3";
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Word-level 3D dimensional typography reveal.
 * Words emerge from Z-depth with subtle X-rotation and settle into crisp alignment.
 */
export function KineticHeadline({
  text,
  progress,
  enterStart = 0.0,
  enterEnd = 0.22,
  exitStart = 0.88,
  exitEnd = 1.0,
  className = "",
  as: Tag = "h2",
}: KineticHeadlineProps) {
  const words = text.split(" ");
  const exitT = smoothstep(exitStart, exitEnd, progress);

  return (
    <Tag className={`[perspective:1000px] ${className}`}>
      {words.map((word, idx) => {
        const stagger = (idx / Math.max(1, words.length)) * 0.12;
        const enterT = smoothstep(
          enterStart + stagger,
          enterEnd + stagger,
          progress
        );
        const settled = enterT * (1 - exitT * 0.7);
        const inv = 1 - settled;

        return (
          <span
            key={`${word}-${idx}`}
            className="inline-block will-change-transform"
            style={{
              marginRight: idx < words.length - 1 ? "0.28em" : 0,
              opacity: clamp01(0.2 + settled * 0.8),
              transform: `translate3d(0, ${(inv * 18).toFixed(1)}px, ${(inv * -70).toFixed(1)}px) rotateX(${(inv * 24).toFixed(1)}deg)`,
              transition: "transform 80ms linear, opacity 80ms linear",
            }}
          >
            {word}
          </span>
        );
      })}
    </Tag>
  );
}
