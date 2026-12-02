"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { PORTFOLIO_CONFIG, SkillCategoryId, SkillItem } from "@/data/portfolio";
import { gsap, registerGsapPlugins } from "@/lib/gsap";

interface TechDependencyBookMapProps {
  activeCategory: SkillCategoryId | "all";
  selectedSkill: SkillItem | null;
  onSelectSkill: (skill: SkillItem) => void;
  revealProgress?: number;
}

interface NodeCoord {
  skill: SkillItem;
  x: number;
  y: number;
  col: number;
}

const COLUMN_META: Array<{
  id: SkillCategoryId;
  label: string;
  x: number;
}> = [
  { id: "frontend", label: "01 // CLIENT", x: 96 },
  { id: "backend", label: "02 // RUNTIME & API", x: 268 },
  { id: "database", label: "03 // PERSISTENCE", x: 440 },
  { id: "cloud", label: "04 // CLOUD & OPS", x: 612 },
  { id: "programming", label: "05 // LANGUAGES", x: 784 },
];

export const TechDependencyBookMap = React.memo(function TechDependencyBookMap({
  activeCategory,
  selectedSkill,
  onSelectSkill,
  revealProgress,
}: TechDependencyBookMapProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const baseEdgesRef = useRef<SVGGElement>(null);
  const pathMetaRef = useRef<Array<{ el: SVGPathElement; len: number }>>([]);
  const lastDrawFracRef = useRef(-1);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Deterministic architectural layout inside 880x440 folio blueprint viewBox
  const nodes = useMemo<NodeCoord[]>(() => {
    const result: NodeCoord[] = [];
    COLUMN_META.forEach((colMeta, colIdx) => {
      const catSkills = PORTFOLIO_CONFIG.skills.filter(
        (s) => s.category === colMeta.id
      );
      const count = catSkills.length;
      const topPad = 82;
      const availH = 326;
      const step = count > 1 ? availH / (count - 1) : 0;

      catSkills.forEach((skill, rowIdx) => {
        result.push({
          skill,
          x: colMeta.x,
          y: count === 1 ? 240 : topPad + rowIdx * step,
          col: colIdx,
        });
      });
    });
    return result;
  }, []);

  const nodeMap = useMemo(() => {
    const map = new Map<string, NodeCoord>();
    nodes.forEach((n) => map.set(n.skill.id, n));
    return map;
  }, [nodes]);

  // Unique deduplicated dependency edges
  const edges = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{ from: NodeCoord; to: NodeCoord; id: string; d: string }> =
      [];

    nodes.forEach((fromNode) => {
      fromNode.skill.connections.forEach((targetId) => {
        const toNode = nodeMap.get(targetId);
        if (!toNode) return;
        const pairKey = [fromNode.skill.id, toNode.skill.id].sort().join("--");
        if (seen.has(pairKey)) return;
        seen.add(pairKey);

        const dx = (toNode.x - fromNode.x) * 0.45;
        const curveY =
          fromNode.col === toNode.col
            ? fromNode.x + 36
            : undefined;

        const d =
          curveY !== undefined
            ? `M ${fromNode.x} ${fromNode.y} Q ${curveY} ${(fromNode.y + toNode.y) / 2}, ${toNode.x} ${toNode.y}`
            : `M ${fromNode.x} ${fromNode.y} C ${fromNode.x + dx} ${fromNode.y}, ${toNode.x - dx} ${toNode.y}, ${toNode.x} ${toNode.y}`;

        list.push({
          id: pairKey,
          from: fromNode,
          to: toNode,
          d,
        });
      });
    });
    return list;
  }, [nodes, nodeMap]);

  // Measure SVG edge lengths once whenever topology edges mount/change (zero layout reads during scroll)
  useEffect(() => {
    if (!baseEdgesRef.current) {
      pathMetaRef.current = [];
      return;
    }
    const paths = Array.from(
      baseEdgesRef.current.querySelectorAll<SVGPathElement>("path")
    );
    pathMetaRef.current = paths.map((el) => ({
      el,
      len: el.getTotalLength(),
    }));
    lastDrawFracRef.current = -1;
  }, [edges]);

  // Scrubbed SVG architecture drawing (supports external chapter progress OR standalone ScrollTrigger)
  useEffect(() => {
    if (revealProgress !== undefined) {
      const items = pathMetaRef.current;
      if (items.length === 0) return;
      const drawFrac = Math.min(1, Math.max(0.05, revealProgress * 2.4));
      if (drawFrac === lastDrawFracRef.current) return;
      lastDrawFracRef.current = drawFrac;
      for (let i = 0; i < items.length; i++) {
        const { el, len } = items[i];
        el.style.strokeDasharray = `${len}`;
        el.style.strokeDashoffset = `${len * (1 - drawFrac)}`;
      }
      return;
    }

    registerGsapPlugins();
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const items = pathMetaRef.current;
      items.forEach(({ el, len }) => {
        gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(el, {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: {
            trigger: svgRef.current,
            start: "top 92%",
            end: "top 46%",
            scrub: 0.7,
          },
        });
      });
    }, svgRef);

    return () => ctx.revert();
  }, [revealProgress, edges]);

  const focusId = hoveredId ?? selectedSkill?.id ?? null;
  const focusSkill = focusId ? nodeMap.get(focusId)?.skill ?? null : null;

  return (
    <div className="relative w-full overflow-x-auto pb-2">
      <svg
        ref={svgRef}
        viewBox="0 0 880 448"
        className="h-auto min-w-[680px] w-full select-none"
        role="img"
        aria-label="Interactive software technology dependency diagram"
      >
        <defs>
          <marker
            id="arrow-active"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-primary)" />
          </marker>
        </defs>

        {/* Architectural Layer Column Headers & Hairline Guides */}
        {COLUMN_META.map((col) => {
          const isCatActive =
            activeCategory === "all" || activeCategory === col.id;
          return (
            <g key={col.id} opacity={isCatActive ? 1 : 0.35}>
              <line
                x1={col.x}
                y1="44"
                x2={col.x}
                y2="424"
                stroke="var(--border-subtle)"
                strokeDasharray="3 4"
                strokeWidth="1"
              />
              <text
                x={col.x}
                y="26"
                textAnchor="middle"
                fill="var(--accent-secondary)"
                fontSize="9.5"
                fontFamily="monospace"
                letterSpacing="1.6"
              >
                {col.label}
              </text>
            </g>
          );
        })}

        {/* Dependency Relationship Edges */}
        <g ref={baseEdgesRef}>
          {edges.map((edge) => {
            const involvesFocus =
              focusId !== null &&
              (edge.from.skill.id === focusId || edge.to.skill.id === focusId);

            const matchesCategory =
              activeCategory === "all" ||
              edge.from.skill.category === activeCategory ||
              edge.to.skill.category === activeCategory;

            return (
              <path
                key={edge.id}
                d={edge.d}
                fill="none"
                stroke={
                  involvesFocus
                    ? "var(--accent-primary)"
                    : "var(--border-subtle)"
                }
                strokeWidth={involvesFocus ? "1.8" : "1"}
                strokeOpacity={
                  involvesFocus ? 0.95 : matchesCategory ? 0.65 : 0.18
                }
                markerEnd={involvesFocus ? "url(#arrow-active)" : undefined}
              />
            );
          })}
        </g>

        {/* Animated Data Packets Flowing Along Focused Dependency Paths */}
        {focusId &&
          edges
            .filter(
              (e) => e.from.skill.id === focusId || e.to.skill.id === focusId
            )
            .map((edge, idx) => (
              <circle
                key={`pkt-${edge.id}`}
                r="3.2"
                fill="var(--accent-primary)"
              >
                <animateMotion
                  dur={`${1.8 + (idx % 3) * 0.4}s`}
                  repeatCount="indefinite"
                  path={edge.d}
                />
              </circle>
            ))}

        {/* Technology Nodes */}
        {nodes.map((node) => {
          const isSelected = selectedSkill?.id === node.skill.id;
          const isHovered = hoveredId === node.skill.id;
          const isConnected = Boolean(
            focusSkill &&
              (focusSkill.connections as readonly string[]).includes(
                node.skill.id
              )
          );
          const matchesCat =
            activeCategory === "all" || node.skill.category === activeCategory;
          const emphasized = isSelected || isHovered || isConnected;

          return (
            <g
              key={node.skill.id}
              transform={`translate(${node.x}, ${node.y})`}
              onClick={() => onSelectSkill(node.skill)}
              onMouseEnter={() => setHoveredId(node.skill.id)}
              onMouseLeave={() => setHoveredId(null)}
              data-cursor-mode="link"
              className="cursor-pointer transition-opacity duration-200"
              opacity={matchesCat || emphasized ? 1 : 0.28}
            >
              {/* Node Plate */}
              <rect
                x="-58"
                y="-15"
                width="116"
                height="30"
                rx="3"
                fill={
                  isSelected
                    ? "var(--accent-primary)"
                    : "var(--bg-surface)"
                }
                stroke={
                  isSelected || isHovered
                    ? "var(--accent-primary)"
                    : isConnected
                      ? "var(--accent-secondary)"
                      : "var(--border-subtle)"
                }
                strokeWidth={emphasized ? "1.6" : "1"}
              />

              {/* Subtle status dot */}
              <circle
                cx="-44"
                cy="0"
                r="3"
                fill={
                  isSelected
                    ? "var(--bg-primary)"
                    : isConnected
                      ? "var(--accent-primary)"
                      : "var(--accent-secondary)"
                }
              />

              {/* Tech Label */}
              <text
                x="6"
                y="4"
                textAnchor="middle"
                fill={
                  isSelected ? "var(--bg-primary)" : "var(--text-primary)"
                }
                fontSize="11"
                fontWeight={isSelected ? "700" : "500"}
                fontFamily="sans-serif"
              >
                {node.skill.name}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
});
