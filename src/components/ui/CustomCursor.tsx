"use client";

import React, { useEffect, useRef, useState } from "react";
import { useViewportCapability } from "@/hooks/useViewportCapability";

type CursorMode = "default" | "link" | "project" | "3d-object" | "room";

interface CursorVisualState {
  visible: boolean;
  pressed: boolean;
  mode: CursorMode;
  label: string;
}

export function CustomCursor() {
  const { mounted, hasFinePointer, prefersReducedMotion } =
    useViewportCapability();
  const coreRef = useRef<HTMLDivElement>(null);
  const outerRef = useRef<HTMLDivElement>(null);
  const lightRef = useRef<HTMLDivElement>(null);
  const pulseRef = useRef<HTMLDivElement>(null);

  const [state, setState] = useState<CursorVisualState>({
    visible: false,
    pressed: false,
    mode: "default",
    label: "",
  });

  useEffect(() => {
    if (!mounted || !hasFinePointer || prefersReducedMotion) {
      document.body.classList.remove("has-custom-cursor");
      return;
    }

    document.body.classList.add("has-custom-cursor");

    const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const outer = { x: pointer.x, y: pointer.y };
    const light = { x: pointer.x, y: pointer.y };
    let rafId = 0;
    let magneticCenter: { x: number; y: number } | null = null;
    let lastMagneticEl: HTMLElement | null = null;

    const scheduleRender = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(render);
      }
    };

    const handleMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;

      const target = e.target as HTMLElement | null;
      const interactive = target?.closest<HTMLElement>(
        "[data-cursor-mode], [data-cursor-label], a, button, [role='button']"
      );
      const nextMag = target?.closest<HTMLElement>("[data-cursor-magnet]") ?? null;
      if (nextMag !== lastMagneticEl) {
        lastMagneticEl = nextMag;
        if (nextMag) {
          const rect = nextMag.getBoundingClientRect();
          magneticCenter = {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
          };
        } else {
          magneticCenter = null;
        }
      }

      const modeAttr = interactive?.getAttribute("data-cursor-mode") as CursorMode | null;
      const labelAttr = interactive?.getAttribute("data-cursor-label") ?? "";
      const nextMode: CursorMode = modeAttr || (interactive ? "link" : "default");

      setState((prev) => {
        if (
          prev.visible &&
          prev.mode === nextMode &&
          prev.label === labelAttr
        ) {
          return prev;
        }
        return {
          ...prev,
          visible: true,
          mode: nextMode,
          label: labelAttr,
        };
      });

      scheduleRender();
    };

    const handleDown = () => {
      setState((prev) => ({ ...prev, pressed: true }));
      if (pulseRef.current) {
        pulseRef.current.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0) translate(-50%, -50%) scale(0.4)`;
        pulseRef.current.style.opacity = "0.75";
        requestAnimationFrame(() => {
          if (!pulseRef.current) return;
          pulseRef.current.style.transition =
            "transform 420ms cubic-bezier(0.22,1,0.36,1), opacity 420ms ease-out";
          pulseRef.current.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0) translate(-50%, -50%) scale(2.1)`;
          pulseRef.current.style.opacity = "0";
        });
      }
    };

    const handleUp = () => {
      setState((prev) => ({ ...prev, pressed: false }));
      if (pulseRef.current) {
        pulseRef.current.style.transition = "none";
      }
    };

    const handleLeave = () => {
      lastMagneticEl = null;
      magneticCenter = null;
      setState((prev) => ({ ...prev, visible: false, pressed: false }));
    };

    const render = () => {
      rafId = 0;
      let targetX = pointer.x;
      let targetY = pointer.y;

      if (magneticCenter) {
        targetX = pointer.x + (magneticCenter.x - pointer.x) * 0.24;
        targetY = pointer.y + (magneticCenter.y - pointer.y) * 0.24;
      }

      outer.x += (targetX - outer.x) * 0.16;
      outer.y += (targetY - outer.y) * 0.16;
      light.x += (pointer.x - light.x) * 0.08;
      light.y += (pointer.y - light.y) * 0.08;

      if (coreRef.current) {
        coreRef.current.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0) translate(-50%, -50%)`;
      }
      if (outerRef.current) {
        outerRef.current.style.transform = `translate3d(${outer.x}px, ${outer.y}px, 0) translate(-50%, -50%)`;
      }
      if (lightRef.current) {
        lightRef.current.style.transform = `translate3d(${light.x}px, ${light.y}px, 0) translate(-50%, -50%)`;
      }

      const settled =
        Math.abs(targetX - outer.x) < 0.08 &&
        Math.abs(targetY - outer.y) < 0.08 &&
        Math.abs(pointer.x - light.x) < 0.08 &&
        Math.abs(pointer.y - light.y) < 0.08;
      if (!settled) {
        rafId = requestAnimationFrame(render);
      }
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    window.addEventListener("mousedown", handleDown);
    window.addEventListener("mouseup", handleUp);
    document.addEventListener("mouseleave", handleLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mousedown", handleDown);
      window.removeEventListener("mouseup", handleUp);
      document.removeEventListener("mouseleave", handleLeave);
      document.body.classList.remove("has-custom-cursor");
    };
  }, [mounted, hasFinePointer, prefersReducedMotion]);

  if (!mounted || !hasFinePointer || prefersReducedMotion) return null;

  const isRoom = state.mode === "room";
  const is3DObject = state.mode === "3d-object";
  const isProject = state.mode === "project";
  const isLink = state.mode === "link";
  const showBadge = Boolean(state.label) || isRoom || is3DObject || isProject;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9990] overflow-hidden"
    >
      {/* Dynamic Ambient Light Trail */}
      <div
        ref={lightRef}
        className={`fixed left-0 top-0 h-72 w-72 rounded-full transition-opacity duration-300 ${
          state.visible ? "opacity-100" : "opacity-0"
        }`}
        style={{
          background:
            "radial-gradient(circle, color-mix(in srgb, var(--accent-primary) 13%, transparent) 0%, transparent 68%)",
          filter: "blur(10px)",
        }}
      />

      {/* Click Pulse Ring */}
      <div
        ref={pulseRef}
        className="fixed left-0 top-0 h-8 w-8 rounded-full border border-[var(--accent-primary)] opacity-0"
      />

      {/* Outer Engineering Bracket / Orbital Frame */}
      <div
        ref={outerRef}
        className="fixed left-0 top-0 will-change-transform"
      >
        <div
          className={`relative flex items-center justify-center transition-[width,height,border-radius,border-color,background-color,opacity,transform] duration-200 ease-out ${
            state.visible ? "opacity-100" : "opacity-0"
          } ${
            isRoom
              ? "h-16 w-16 rounded-full border border-dashed border-[var(--accent-primary)] bg-[var(--bg-elevated)] backdrop-blur-md"
              : is3DObject
                ? "h-14 w-16 rounded-md border border-[var(--accent-secondary)] bg-[var(--bg-elevated)] backdrop-blur-md"
                : isProject
                  ? "h-16 w-16 rounded-full border border-[var(--accent-primary)] bg-[var(--bg-elevated)] backdrop-blur-md"
                  : isLink
                    ? "h-10 w-10 rounded-md border border-[var(--accent-primary)]/80 bg-[var(--accent-primary)]/10"
                    : "h-7 w-7 rounded-full border border-[var(--text-primary)]/35 bg-transparent"
          } ${state.pressed ? "scale-90" : "scale-100"}`}
        >
          {(is3DObject || isLink) && (
            <>
              <span className="absolute -left-1 -top-1 h-2 w-2 border-l border-t border-[var(--accent-primary)]" />
              <span className="absolute -right-1 -top-1 h-2 w-2 border-r border-t border-[var(--accent-primary)]" />
              <span className="absolute -bottom-1 -left-1 h-2 w-2 border-b border-l border-[var(--accent-primary)]" />
              <span className="absolute -bottom-1 -right-1 h-2 w-2 border-b border-r border-[var(--accent-primary)]" />
            </>
          )}

          {showBadge && (
            <span className="font-code text-[8px] font-semibold tracking-[0.16em] text-[var(--text-primary)] uppercase">
              {state.label ||
                (isRoom
                  ? state.pressed
                    ? "ORBITING"
                    : "DRAG 360°"
                  : isProject
                    ? "CASE"
                    : is3DObject
                      ? "INSPECT"
                      : "")}
            </span>
          )}
        </div>
      </div>

      {/* Central Precision Pointer */}
      <div
        ref={coreRef}
        className={`fixed left-0 top-0 transition-[opacity,transform] duration-150 ${
          state.visible ? "opacity-100" : "opacity-0"
        } ${showBadge ? "scale-0 opacity-0" : state.pressed ? "scale-75" : "scale-100"}`}
      >
        <div className="h-2 w-2 rotate-45 border border-[var(--bg-primary)] bg-[var(--accent-primary)] shadow-[0_0_8px_var(--accent-primary)]" />
      </div>
    </div>
  );
}
