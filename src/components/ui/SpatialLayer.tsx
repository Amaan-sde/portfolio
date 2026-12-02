"use client";

import React from "react";

interface SpatialLayerProps {
  children: React.ReactNode;
  /** Normalized chapter dwell progress (0..1) */
  progress: number;
  /** When this component finishes assembling (e.g. 0.08 -> 0.34) */
  enterStart?: number;
  enterEnd?: number;
  /** When this component begins retracting for chapter exit (e.g. 0.84 -> 1.0) */
  exitStart?: number;
  exitEnd?: number;
  /** Initial 3D offset during disassembly */
  fromX?: number;
  fromY?: number;
  fromZ?: number;
  fromRotateX?: number;
  fromRotateY?: number;
  fromRotateZ?: number;
  fromScale?: number;
  fromBlur?: number;
  className?: string;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Reusable GPU-friendly 3D spatial component wrapper.
 * Drives Phase B/C (Disassembly -> Spatial Movement) -> Phase D/E (Reassembly -> Dwell)
 * -> Phase F (Controlled Exit), 100% reversible on upward scroll.
 */
export function SpatialLayer({
  children,
  progress,
  enterStart = 0.02,
  enterEnd = 0.28,
  exitStart = 0.86,
  exitEnd = 1.0,
  fromX = 0,
  fromY = 24,
  fromZ = -120,
  fromRotateX = 0,
  fromRotateY = 0,
  fromRotateZ = 0,
  fromScale = 0.94,
  fromBlur = 6,
  className = "",
}: SpatialLayerProps) {
  const enterT = smoothstep(enterStart, enterEnd, progress);
  const exitT = smoothstep(exitStart, exitEnd, progress);

  // 1 when settled in layout, 0 when disassembled/exiting
  const settled = enterT * (1 - exitT * 0.85);
  const inv = 1 - settled;
  const isSettled = inv <= 0.002;

  const tx = fromX * inv;
  const ty = fromY * inv;
  const tz = fromZ * inv;
  const rx = fromRotateX * inv;
  const ry = fromRotateY * inv;
  const rz = fromRotateZ * inv;
  const sc = 1 - (1 - fromScale) * inv;
  const blur = fromBlur * inv;
  const opacity = isSettled ? 1 : clamp01(0.15 + settled * 0.85);

  return (
    <div
      className={`${isSettled ? "" : "will-change-transform "}${className}`}
      style={
        isSettled
          ? { opacity: 1 }
          : {
              opacity,
              filter: blur > 0.25 ? `blur(${blur.toFixed(1)}px)` : undefined,
              transform: `perspective(1200px) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) rotateZ(${rz.toFixed(1)}deg) scale(${sc.toFixed(3)})`,
            }
      }
    >
      {children}
    </div>
  );
}
