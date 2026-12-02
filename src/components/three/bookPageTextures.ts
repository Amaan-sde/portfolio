import * as THREE from "three";
import { PORTFOLIO_CONFIG, ProjectItem, SkillItem } from "@/data/portfolio";
import { ThemeMode } from "@/components/providers/ThemeProvider";

export const PAGE_TEX_W = 1024;
export const PAGE_TEX_H = 1368;

export interface BookHitRegion {
  id: string;
  action:
    | { type: "skill"; skillId: string }
    | { type: "project"; projectId: string }
    | { type: "exp"; index: number }
    | { type: "contact-modal" }
    | { type: "copy-email" }
    | { type: "open-url"; url: string };
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
}

interface Palette {
  bg: string;
  bgSoft: string;
  ink: string;
  inkMuted: string;
  inkSubtle: string;
  accent: string;
  accentSec: string;
  rule: string;
}

function getPalette(theme: ThemeMode): Palette {
  if (theme === "dark") {
    return {
      bg: "#090D0B",
      bgSoft: "#111A15",
      ink: "#ECF2EE",
      inkMuted: "#A8B8AF",
      inkSubtle: "#6E8076",
      accent: "#65FF4F",
      accentSec: "#10B981",
      rule: "rgba(101, 255, 79, 0.22)",
    };
  }
  return {
    bg: "#F3ECE1",
    bgSoft: "#E9DFCF",
    ink: "#1F1916",
    inkMuted: "#4E433B",
    inkSubtle: "#7C6E63",
    accent: "#C45730",
    accentSec: "#4D6B53",
    rule: "rgba(196, 87, 48, 0.24)",
  };
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(" ");
  let line = "";
  let curY = y;

  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + " ";
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && n > 0) {
      ctx.fillText(line.trim(), x, curY);
      line = words[n] + " ";
      curY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line.trim()) {
    ctx.fillText(line.trim(), x, curY);
    curY += lineHeight;
  }
  return curY;
}

function drawPageChrome(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  chapterLabel: string,
  folioLabel: string
) {
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, PAGE_TEX_W, PAGE_TEX_H);

  // Subtle architectural dot grid
  ctx.fillStyle = p.rule;
  for (let gx = 64; gx < PAGE_TEX_W - 48; gx += 48) {
    for (let gy = 112; gy < PAGE_TEX_H - 72; gy += 48) {
      ctx.fillRect(gx, gy, 2, 2);
    }
  }

  // Outer editorial hairline frame
  ctx.strokeStyle = p.rule;
  ctx.lineWidth = 2;
  ctx.strokeRect(52, 44, PAGE_TEX_W - 104, PAGE_TEX_H - 88);

  // Top running folio header
  ctx.font = "600 18px monospace";
  ctx.fillStyle = p.accent;
  ctx.textAlign = "left";
  ctx.fillText(chapterLabel, 78, 92);

  ctx.fillStyle = p.inkSubtle;
  ctx.textAlign = "right";
  ctx.fillText(folioLabel, PAGE_TEX_W - 78, 92);

  ctx.strokeStyle = p.rule;
  ctx.beginPath();
  ctx.moveTo(78, 114);
  ctx.lineTo(PAGE_TEX_W - 78, 114);
  ctx.stroke();

  // Bottom running footer
  ctx.beginPath();
  ctx.moveTo(72, PAGE_TEX_H - 96);
  ctx.lineTo(PAGE_TEX_W - 72, PAGE_TEX_H - 96);
  ctx.stroke();

  ctx.font = "500 16px monospace";
  ctx.fillStyle = p.inkSubtle;
  ctx.textAlign = "left";
  ctx.fillText("AMAAN KHAN // ENGINEERING CODEX VOL. I", 72, PAGE_TEX_H - 64);

  ctx.textAlign = "right";
  ctx.fillStyle = p.accentSec;
  ctx.fillText(folioLabel, PAGE_TEX_W - 72, PAGE_TEX_H - 64);
  ctx.textAlign = "left";
}

function makeTexture(maxAnisotropy: number) {
  const canvas = document.createElement("canvas");
  canvas.width = PAGE_TEX_W;
  canvas.height = PAGE_TEX_H;
  const ctx = canvas.getContext("2d");
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return { canvas, ctx, texture };
}

export function drawCoverOuter(
  ctx: CanvasRenderingContext2D,
  theme: ThemeMode
) {
  const isDark = theme === "dark";
  const bg = isDark ? "#080E0B" : "#B8532F";
  const insetBg = isDark ? "#0E1712" : "#241B17";
  const accent = isDark ? "#65FF4F" : "#F3ECE1";
  const sec = isDark ? "#10B981" : "#D9A066";
  const text = isDark ? "#ECF2EE" : "#FAF3E8";

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, PAGE_TEX_W, PAGE_TEX_H);

  ctx.fillStyle = insetBg;
  ctx.fillRect(68, 68, PAGE_TEX_W - 136, PAGE_TEX_H - 136);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(86, 86, PAGE_TEX_W - 172, PAGE_TEX_H - 172);

  // Architectural geometric emblem
  const cx = PAGE_TEX_W / 2;
  const cy = 470;
  ctx.strokeStyle = sec;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 148, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 122);
  ctx.lineTo(cx + 106, cy);
  ctx.lineTo(cx, cy + 122);
  ctx.lineTo(cx - 106, cy);
  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - 106, cy);
  ctx.lineTo(cx + 106, cy);
  ctx.moveTo(cx, cy - 122);
  ctx.lineTo(cx, cy + 122);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = sec;
  ctx.font = "600 24px monospace";
  ctx.fillText("VOL. 01 // INTERACTIVE MONOGRAPH", cx, 190);

  ctx.fillStyle = text;
  ctx.font = "800 92px sans-serif";
  ctx.fillText("AMAAN KHAN", cx, 780);

  ctx.fillStyle = accent;
  ctx.font = "700 32px sans-serif";
  ctx.fillText("THE LIVING ENGINEERING STORYBOOK", cx, 850);

  ctx.fillStyle = sec;
  ctx.font = "500 21px monospace";
  ctx.fillText("FULL-STACK SYSTEMS · AI · INTERACTIVE 3D", cx, 930);

  ctx.fillStyle = text;
  ctx.font = "500 20px monospace";
  ctx.fillText("SCROLL TO OPEN COVER & TURN PAGES", cx, 1185);
  ctx.textAlign = "left";
}

export function drawPage01A(
  ctx: CanvasRenderingContext2D,
  theme: ThemeMode
) {
  const p = getPalette(theme);
  drawPageChrome(ctx, p, "CHAPTER 01 // THE IDENTITY", "PAGE 01A");

  ctx.fillStyle = p.accentSec;
  ctx.font = "600 20px monospace";
  ctx.fillText("PROLOGUE & CODE SPECIFICATION", 72, 178);

  ctx.fillStyle = p.ink;
  ctx.font = "800 66px sans-serif";
  let y = wrapText(ctx, PORTFOLIO_CONFIG.about.headline, 72, 258, PAGE_TEX_W - 144, 74);

  // Code block
  y += 28;
  ctx.fillStyle = p.bgSoft;
  ctx.fillRect(72, y, PAGE_TEX_W - 144, 290);
  ctx.fillStyle = p.accent;
  ctx.fillRect(72, y, 5, 290);

  const code = [
    "const engineer = compileIdentity({",
    "  name: 'AMAAN KHAN',",
    "  domains: ['Full-Stack', 'AI Systems', 'WebGL'],",
    "  craft: 'Spatial Depth & Precision',",
    "  mindset: 'Build. Refine. Ship.',",
    "});",
  ];
  ctx.font = "500 22px monospace";
  code.forEach((line, idx) => {
    ctx.fillStyle = p.inkSubtle;
    ctx.fillText(`0${idx + 1}`, 98, y + 52 + idx * 42);
    ctx.fillStyle = idx === 1 ? p.accent : idx === 2 ? p.accentSec : p.ink;
    ctx.fillText(line, 150, y + 52 + idx * 42);
  });

  // AST Parse Tree Diagram below code
  const astY = y + 360;
  ctx.fillStyle = p.inkSubtle;
  ctx.font = "600 18px monospace";
  ctx.fillText("AST // SYNTAX PARSE TREE", 72, astY);

  const cx = PAGE_TEX_W / 2;
  const rY = astY + 60;
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx, rY);
  ctx.lineTo(cx - 190, rY + 95);
  ctx.moveTo(cx, rY);
  ctx.lineTo(cx + 190, rY + 95);
  ctx.moveTo(cx - 190, rY + 95);
  ctx.lineTo(cx - 290, rY + 190);
  ctx.moveTo(cx - 190, rY + 95);
  ctx.lineTo(cx - 90, rY + 190);
  ctx.moveTo(cx + 190, rY + 95);
  ctx.lineTo(cx + 90, rY + 190);
  ctx.moveTo(cx + 190, rY + 95);
  ctx.lineTo(cx + 290, rY + 190);
  ctx.stroke();

  const astNodes = [
    { x: cx, y: rY, t: "compileIdentity()" },
    { x: cx - 190, y: rY + 95, t: "domains[]" },
    { x: cx + 190, y: rY + 95, t: "architecture" },
    { x: cx - 290, y: rY + 190, t: "FullStack" },
    { x: cx - 90, y: rY + 190, t: "AI_Sys" },
    { x: cx + 90, y: rY + 190, t: "WebGL" },
    { x: cx + 290, y: rY + 190, t: "Motion" },
  ];
  ctx.textAlign = "center";
  astNodes.forEach((n, i) => {
    ctx.fillStyle = p.bg;
    ctx.beginPath();
    ctx.arc(n.x, n.y, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = i === 0 ? p.accent : p.accentSec;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = p.ink;
    ctx.font = "600 18px monospace";
    ctx.fillText(n.t, n.x, n.y + (i === 0 ? -24 : 36));
  });
  ctx.textAlign = "left";
}

export function drawPage01B(
  ctx: CanvasRenderingContext2D,
  theme: ThemeMode
) {
  const p = getPalette(theme);
  drawPageChrome(ctx, p, "CHAPTER 01 // THE IDENTITY", "PAGE 01B");

  ctx.fillStyle = p.accentSec;
  ctx.font = "600 20px monospace";
  ctx.fillText("ARCHITECTURAL PHILOSOPHY", 72, 178);

  ctx.fillStyle = p.ink;
  ctx.font = "600 36px sans-serif";
  let y = wrapText(ctx, PORTFOLIO_CONFIG.about.lead, 72, 240, PAGE_TEX_W - 144, 48);

  y += 26;
  ctx.fillStyle = p.inkMuted;
  ctx.font = "400 26px sans-serif";
  PORTFOLIO_CONFIG.about.paragraphs.forEach((para) => {
    y = wrapText(ctx, para, 72, y, PAGE_TEX_W - 144, 38) + 22;
  });

  // Engineering Principles
  y += 18;
  ctx.strokeStyle = p.rule;
  ctx.beginPath();
  ctx.moveTo(72, y);
  ctx.lineTo(PAGE_TEX_W - 72, y);
  ctx.stroke();

  y += 46;
  PORTFOLIO_CONFIG.about.principles.forEach((pr) => {
    ctx.fillStyle = p.accent;
    ctx.font = "700 20px monospace";
    ctx.fillText(pr.index, 72, y);

    ctx.fillStyle = p.ink;
    ctx.font = "700 26px sans-serif";
    ctx.fillText(pr.title, 130, y);

    ctx.fillStyle = p.inkMuted;
    ctx.font = "400 22px sans-serif";
    y = wrapText(ctx, pr.detail, 130, y + 34, PAGE_TEX_W - 202, 30) + 22;
  });

  // Specifications
  y += 16;
  PORTFOLIO_CONFIG.about.specifications.forEach((spec) => {
    ctx.fillStyle = p.accentSec;
    ctx.font = "600 18px monospace";
    ctx.fillText(spec.code, 72, y);

    ctx.fillStyle = p.ink;
    ctx.font = "600 22px sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(spec.value, PAGE_TEX_W - 72, y);
    ctx.textAlign = "left";

    ctx.strokeStyle = p.rule;
    ctx.beginPath();
    ctx.moveTo(72, y + 16);
    ctx.lineTo(PAGE_TEX_W - 72, y + 16);
    ctx.stroke();
    y += 50;
  });
}

interface TechLayerCache {
  key: string;
  baseCanvas: HTMLCanvasElement;
  nodesCanvas: HTMLCanvasElement;
  activeEdges: Array<{
    fromX: number;
    fromY: number;
    cx1: number;
    cx2: number;
    toX: number;
    toY: number;
  }>;
  accentColor: string;
  hits: BookHitRegion[];
}

function buildTechStaticLayers(
  theme: ThemeMode,
  selectedSkillId: string,
  hoveredSkillId: string | null
): TechLayerCache {
  const p = getPalette(theme);
  const baseCanvas = document.createElement("canvas");
  baseCanvas.width = PAGE_TEX_W;
  baseCanvas.height = PAGE_TEX_H;
  const bctx = baseCanvas.getContext("2d");

  const nodesCanvas = document.createElement("canvas");
  nodesCanvas.width = PAGE_TEX_W;
  nodesCanvas.height = PAGE_TEX_H;
  const nctx = nodesCanvas.getContext("2d");

  const hits: BookHitRegion[] = [];
  const activeEdges: TechLayerCache["activeEdges"] = [];

  if (bctx && nctx) {
    drawPageChrome(bctx, p, "CHAPTER 02 // TECHNOLOGY UNIVERSE", "PAGE 02A");

    bctx.fillStyle = p.ink;
    bctx.font = "800 54px sans-serif";
    bctx.fillText("SYSTEMS DEPENDENCY MAP", 72, 192);

    bctx.fillStyle = p.inkMuted;
    bctx.font = "400 22px sans-serif";
    bctx.fillText(
      "Click or hover any node on this 3D page to trace architecture links.",
      72,
      232
    );

    const cols = [
      { id: "frontend", label: "CLIENT", x: 160 },
      { id: "backend", label: "API / SVC", x: 380 },
      { id: "database", label: "DATA", x: 600 },
      { id: "cloud", label: "CLOUD", x: 820 },
    ] as const;

    const nodeCoords = new Map<
      string,
      { x: number; y: number; skill: SkillItem }
    >();

    cols.forEach((col) => {
      bctx.fillStyle = p.accentSec;
      bctx.font = "700 18px monospace";
      bctx.textAlign = "center";
      bctx.fillText(col.label, col.x, 304);

      bctx.strokeStyle = p.rule;
      bctx.setLineDash([6, 8]);
      bctx.beginPath();
      bctx.moveTo(col.x, 326);
      bctx.lineTo(col.x, 1080);
      bctx.stroke();
      bctx.setLineDash([]);

      const catSkills = PORTFOLIO_CONFIG.skills.filter(
        (s) => s.category === col.id
      );
      const step = 680 / Math.max(1, catSkills.length - 1);
      catSkills.forEach((sk, rIdx) => {
        nodeCoords.set(sk.id, {
          x: col.x,
          y: catSkills.length === 1 ? 660 : 375 + rIdx * step,
          skill: sk,
        });
      });
    });

    const langs = PORTFOLIO_CONFIG.skills.filter(
      (s) => s.category === "programming"
    );
    langs.forEach((sk, idx) => {
      nodeCoords.set(sk.id, {
        x: 240 + idx * 270,
        y: 1170,
        skill: sk,
      });
    });
    bctx.fillStyle = p.accentSec;
    bctx.font = "700 18px monospace";
    bctx.textAlign = "left";
    bctx.fillText("FOUNDATION LANGUAGES", 72, 1120);

    const focusId = hoveredSkillId ?? selectedSkillId;
    const focusSkill = nodeCoords.get(focusId)?.skill ?? null;

    const seen = new Set<string>();
    nodeCoords.forEach((fromNode) => {
      fromNode.skill.connections.forEach((targetId) => {
        const toNode = nodeCoords.get(targetId);
        if (!toNode) return;
        const key = [fromNode.skill.id, toNode.skill.id].sort().join("--");
        if (seen.has(key)) return;
        seen.add(key);

        const active =
          fromNode.skill.id === focusId || toNode.skill.id === focusId;

        bctx.strokeStyle = active ? p.accent : p.rule;
        bctx.lineWidth = active ? 3.2 : 1.5;
        const cx1 = fromNode.x + (toNode.x - fromNode.x) * 0.45;
        const cx2 = toNode.x - (toNode.x - fromNode.x) * 0.45;

        bctx.beginPath();
        bctx.moveTo(fromNode.x, fromNode.y);
        bctx.bezierCurveTo(cx1, fromNode.y, cx2, toNode.y, toNode.x, toNode.y);
        bctx.stroke();

        if (active) {
          activeEdges.push({
            fromX: fromNode.x,
            fromY: fromNode.y,
            cx1,
            cx2,
            toX: toNode.x,
            toY: toNode.y,
          });
        }
      });
    });

    nodeCoords.forEach((n) => {
      const isSelected = n.skill.id === selectedSkillId;
      const isHovered = n.skill.id === hoveredSkillId;
      const isConn = Boolean(
        focusSkill &&
          (focusSkill.connections as readonly string[]).includes(n.skill.id)
      );

      const w = 166;
      const h = 48;
      const rx = n.x - w / 2;
      const ry = n.y - h / 2;

      nctx.fillStyle = isSelected ? p.accent : p.bgSoft;
      nctx.fillRect(rx, ry, w, h);

      nctx.strokeStyle =
        isSelected || isHovered
          ? p.accent
          : isConn
            ? p.accentSec
            : p.rule;
      nctx.lineWidth = isSelected || isHovered || isConn ? 2.5 : 1.4;
      nctx.strokeRect(rx, ry, w, h);

      nctx.fillStyle = isSelected ? p.bg : p.ink;
      nctx.font = isSelected ? "700 20px sans-serif" : "600 19px sans-serif";
      nctx.textAlign = "center";
      nctx.fillText(n.skill.name, n.x, n.y + 7);

      hits.push({
        id: `skill-${n.skill.id}`,
        action: { type: "skill", skillId: n.skill.id },
        x: rx,
        y: ry,
        w,
        h,
        label: n.skill.name,
      });
    });
  }

  return {
    key: `${theme}:${selectedSkillId}:${hoveredSkillId ?? ""}`,
    baseCanvas,
    nodesCanvas,
    activeEdges,
    accentColor: p.accent,
    hits,
  };
}

function renderTechPulseFromCache(
  ctx: CanvasRenderingContext2D,
  cache: TechLayerCache,
  pulsePhase: number
) {
  ctx.drawImage(cache.baseCanvas, 0, 0);
  if (cache.activeEdges.length > 0) {
    const t = pulsePhase % 1;
    const inv = 1 - t;
    const w0 = inv * inv * inv;
    const w1 = 3 * inv * inv * t;
    const w2 = 3 * inv * t * t;
    const w3 = t * t * t;
    ctx.fillStyle = cache.accentColor;
    for (let i = 0; i < cache.activeEdges.length; i++) {
      const e = cache.activeEdges[i];
      const px = w0 * e.fromX + w1 * e.cx1 + w2 * e.cx2 + w3 * e.toX;
      const py = w0 * e.fromY + w1 * e.fromY + w2 * e.toY + w3 * e.toY;
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.drawImage(cache.nodesCanvas, 0, 0);
}

export function drawPage02A_TechMap(
  ctx: CanvasRenderingContext2D,
  theme: ThemeMode,
  selectedSkillId: string,
  hoveredSkillId: string | null,
  pulsePhase: number
): BookHitRegion[] {
  const cache = buildTechStaticLayers(theme, selectedSkillId, hoveredSkillId);
  renderTechPulseFromCache(ctx, cache, pulsePhase);
  return cache.hits;
}

export function drawPage02B_TechMarginalia(
  ctx: CanvasRenderingContext2D,
  theme: ThemeMode,
  selectedSkillId: string
): BookHitRegion[] {
  const p = getPalette(theme);
  drawPageChrome(ctx, p, "CHAPTER 02 // TECHNOLOGY UNIVERSE", "PAGE 02B");

  const skill =
    PORTFOLIO_CONFIG.skills.find((s) => s.id === selectedSkillId) ??
    PORTFOLIO_CONFIG.skills[1];

  ctx.fillStyle = p.accentSec;
  ctx.font = "600 20px monospace";
  ctx.fillText(`${skill.category.toUpperCase()} // ${skill.focus.toUpperCase()}`, 72, 184);

  ctx.fillStyle = p.ink;
  ctx.font = "800 84px sans-serif";
  ctx.fillText(skill.name.toUpperCase(), 72, 286);

  ctx.fillStyle = p.inkMuted;
  ctx.font = "400 28px sans-serif";
  let y = wrapText(ctx, skill.summary, 72, 360, PAGE_TEX_W - 144, 40);

  y += 38;
  ctx.strokeStyle = p.rule;
  ctx.beginPath();
  ctx.moveTo(72, y);
  ctx.lineTo(PAGE_TEX_W - 72, y);
  ctx.stroke();

  y += 48;
  ctx.fillStyle = p.inkSubtle;
  ctx.font = "600 19px monospace";
  ctx.fillText("ENGINEERING CAPABILITIES", 72, y);
  y += 42;

  skill.capabilities.forEach((cap) => {
    ctx.fillStyle = p.accent;
    ctx.beginPath();
    ctx.arc(84, y - 7, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = p.ink;
    ctx.font = "600 26px sans-serif";
    ctx.fillText(cap, 108, y);
    y += 46;
  });

  y += 28;
  ctx.strokeStyle = p.rule;
  ctx.beginPath();
  ctx.moveTo(72, y);
  ctx.lineTo(PAGE_TEX_W - 72, y);
  ctx.stroke();

  y += 48;
  ctx.fillStyle = p.inkSubtle;
  ctx.font = "600 19px monospace";
  ctx.fillText("ACTIVE ARCHITECTURE PATHS (CLICK TO JUMP)", 72, y);
  y += 36;

  const hits: BookHitRegion[] = [];
  skill.connections.forEach((depId) => {
    const dep = PORTFOLIO_CONFIG.skills.find((s) => s.id === depId);
    if (!dep) return;

    ctx.fillStyle = p.bgSoft;
    ctx.fillRect(72, y, PAGE_TEX_W - 144, 62);
    ctx.strokeStyle = p.rule;
    ctx.strokeRect(72, y, PAGE_TEX_W - 144, 62);

    ctx.fillStyle = p.ink;
    ctx.font = "600 23px monospace";
    ctx.fillText(`${skill.name}  →  ${dep.name}`, 98, y + 39);

    ctx.fillStyle = p.accent;
    ctx.textAlign = "right";
    ctx.fillText("INSPECT →", PAGE_TEX_W - 96, y + 39);
    ctx.textAlign = "left";

    hits.push({
      id: `jump-${dep.id}`,
      action: { type: "skill", skillId: dep.id },
      x: 72,
      y,
      w: PAGE_TEX_W - 144,
      h: 62,
      label: dep.name,
    });

    y += 78;
  });

  return hits;
}

export function drawPage03A_Experience(
  ctx: CanvasRenderingContext2D,
  theme: ThemeMode,
  activeExpIndex: number
): BookHitRegion[] {
  const p = getPalette(theme);
  drawPageChrome(ctx, p, "CHAPTER 03 // EXPERIENCE & EVOLUTION", "PAGE 03A");

  ctx.fillStyle = p.ink;
  ctx.font = "800 56px sans-serif";
  ctx.fillText("CHRONOLOGICAL RECORD", 72, 194);

  const items = [...PORTFOLIO_CONFIG.experience].reverse();
  const hits: BookHitRegion[] = [];

  // Timeline spine rail
  ctx.strokeStyle = p.rule;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(96, 260);
  ctx.lineTo(96, 1210);
  ctx.stroke();

  let y = 266;
  items.forEach((exp, idx) => {
    const isActive = idx === activeExpIndex;
    ctx.fillStyle = isActive ? p.accent : p.bgSoft;
    ctx.beginPath();
    ctx.arc(96, y + 12, isActive ? 11 : 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = isActive ? p.accent : p.accentSec;
    ctx.font = "600 18px monospace";
    ctx.fillText(`0${idx + 1} // ${exp.period}`, 134, y + 18);

    ctx.fillStyle = isActive ? p.ink : p.inkMuted;
    ctx.font = "700 28px sans-serif";
    ctx.fillText(exp.role, 134, y + 58);

    ctx.fillStyle = p.inkSubtle;
    ctx.font = "500 20px monospace";
    ctx.fillText(`${exp.company} · ${exp.location}`, 134, y + 90);

    ctx.fillStyle = p.inkMuted;
    ctx.font = "400 21px sans-serif";
    const endY = wrapText(ctx, exp.summary, 134, y + 126, PAGE_TEX_W - 210, 29);

    ctx.fillStyle = p.accentSec;
    ctx.font = "500 18px monospace";
    ctx.fillText(exp.stack.join(" / "), 134, endY + 12);

    hits.push({
      id: `exp-${idx}`,
      action: { type: "exp", index: idx },
      x: 72,
      y: y - 10,
      w: PAGE_TEX_W - 144,
      h: 220,
      label: `Stage 0${idx + 1}`,
    });

    y += 248;
  });

  return hits;
}

export function drawPage03B_Blueprint(
  ctx: CanvasRenderingContext2D,
  theme: ThemeMode,
  activeExpIndex: number
) {
  const p = getPalette(theme);
  drawPageChrome(ctx, p, "CHAPTER 03 // EXPERIENCE & EVOLUTION", "PAGE 03B");

  ctx.fillStyle = p.accentSec;
  ctx.font = "600 20px monospace";
  ctx.fillText(`STAGE 0${activeExpIndex + 1} // SYSTEM EVOLUTION BLUEPRINT`, 72, 182);

  const items = [...PORTFOLIO_CONFIG.experience].reverse();
  const activeExp = items[activeExpIndex] ?? items[3];

  ctx.fillStyle = p.ink;
  ctx.font = "800 33px sans-serif";
  const afterTitleY = wrapText(
    ctx,
    activeExp.role.toUpperCase(),
    72,
    234,
    PAGE_TEX_W - 144,
    40
  );

  // Blueprint Diagram Box
  const bx = 72;
  const by = Math.max(296, afterTitleY + 14);
  const bw = PAGE_TEX_W - 144;
  const bh = 460;
  ctx.fillStyle = p.bgSoft;
  ctx.fillRect(bx, by, bw, bh);
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, bw, bh);

  const cx = bx + bw / 2;
  const cy = by + bh / 2;

  ctx.strokeStyle = p.accentSec;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx - 230, cy - 110);
  ctx.lineTo(cx, cy);
  ctx.moveTo(cx - 230, cy + 110);
  ctx.lineTo(cx, cy);
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + 230, cy - 110);
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + 230, cy + 110);
  ctx.stroke();

  const labelsByStage = [
    ["C++ / STL", "JAVA / OOP", "ALGORITHM KERNEL", "PYTHON CLI", "WEBGL SHADERS"],
    ["REACT WEB", "FLUTTER MOBILE", "EXPRESS REST API", "TYPESCRIPT", "MYSQL DB"],
    ["NGINX PROXY", "DOCKER MESH", "NODE.JS SERVICES", "REDIS CACHE", "MONGODB"],
    ["NEXT.JS SSR", "THREE.JS 3D", "NESTJS CORE", "POSTGRESQL", "AWS CLOUD"],
  ][activeExpIndex] ?? ["NEXT.JS", "THREE.JS", "NESTJS", "POSTGRES", "AWS"];

  const coords = [
    [cx - 230, cy - 110],
    [cx - 230, cy + 110],
    [cx, cy],
    [cx + 230, cy - 110],
    [cx + 230, cy + 110],
  ];
  ctx.textAlign = "center";
  coords.forEach(([nx, ny], i) => {
    ctx.fillStyle = i === 2 ? p.accent : p.bg;
    ctx.fillRect(nx - 105, ny - 32, 210, 64);
    ctx.strokeStyle = p.accent;
    ctx.strokeRect(nx - 105, ny - 32, 210, 64);
    ctx.fillStyle = i === 2 ? p.bg : p.ink;
    ctx.font = "700 20px monospace";
    ctx.fillText(labelsByStage[i], nx, ny + 7);
  });
  ctx.textAlign = "left";

  // Highlights list below diagram
  let hy = by + bh + 54;
  ctx.fillStyle = p.inkSubtle;
  ctx.font = "600 19px monospace";
  ctx.fillText("ARCHITECTURAL HIGHLIGHTS", 72, hy);
  hy += 44;
  activeExp.highlights.forEach((hl) => {
    ctx.fillStyle = p.accent;
    ctx.fillRect(72, hy - 14, 10, 10);
    ctx.fillStyle = p.ink;
    ctx.font = "400 24px sans-serif";
    hy = wrapText(ctx, hl, 102, hy, PAGE_TEX_W - 174, 34) + 22;
  });
}

function drawProjectBlock(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  project: ProjectItem,
  topY: number,
  compact: boolean
): BookHitRegion[] {
  const hits: BookHitRegion[] = [];
  ctx.fillStyle = p.accent;
  ctx.font = "800 58px sans-serif";
  ctx.fillText(project.index, 72, topY + 52);

  ctx.fillStyle = p.accentSec;
  ctx.font = "600 18px monospace";
  ctx.fillText(`${project.category} // ${project.year}`, 158, topY + 38);

  ctx.fillStyle = p.ink;
  ctx.font = compact ? "800 44px sans-serif" : "800 54px sans-serif";
  ctx.fillText(project.title, 72, topY + 116);

  ctx.fillStyle = p.inkMuted;
  ctx.font = "400 23px sans-serif";
  const afterSummary = wrapText(
    ctx,
    project.summary,
    72,
    topY + 162,
    PAGE_TEX_W - 144,
    32
  );

  // Clean inline system diagram
  const diagY = afterSummary + 18;
  const diagH = compact ? 150 : 320;
  ctx.fillStyle = p.bgSoft;
  ctx.fillRect(72, diagY, PAGE_TEX_W - 144, diagH);
  ctx.strokeStyle = p.rule;
  ctx.strokeRect(72, diagY, PAGE_TEX_W - 144, diagH);

  ctx.fillStyle = p.accentSec;
  ctx.font = "600 17px monospace";
  ctx.fillText(`ARCHITECTURE // ${project.artifactType.toUpperCase()}`, 96, diagY + 34);

  // Schematic nodes inside diagram
  const midY = diagY + diagH / 2 + 12;
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(150, midY);
  ctx.lineTo(PAGE_TEX_W - 150, midY);
  ctx.stroke();

  project.stack.slice(0, 4).forEach((tech, i) => {
    const nx = 180 + i * 220;
    ctx.fillStyle = p.bg;
    ctx.fillRect(nx - 80, midY - 24, 160, 48);
    ctx.strokeStyle = i === 1 ? p.accent : p.accentSec;
    ctx.strokeRect(nx - 80, midY - 24, 160, 48);
    ctx.fillStyle = p.ink;
    ctx.font = "600 18px monospace";
    ctx.textAlign = "center";
    ctx.fillText(tech.toUpperCase(), nx, midY + 6);
  });
  ctx.textAlign = "left";

  if (!compact) {
    ctx.fillStyle = p.inkMuted;
    ctx.font = "400 21px monospace";
    wrapText(ctx, project.architectureNote, 96, diagY + diagH - 64, PAGE_TEX_W - 192, 28);
  }

  // Interactive Case Study Button Hitbox
  const btnY = diagY + diagH + 22;
  ctx.fillStyle = p.accent;
  ctx.fillRect(72, btnY, 340, 52);
  ctx.fillStyle = p.bg;
  ctx.font = "700 19px monospace";
  ctx.fillText("OPEN CASE DOSSIER →", 102, btnY + 33);

  hits.push({
    id: `proj-${project.id}`,
    action: { type: "project", projectId: project.id },
    x: 72,
    y: btnY,
    w: 340,
    h: 52,
    label: `Inspect ${project.title}`,
  });

  return hits;
}

export function drawPage04SingleProject(
  ctx: CanvasRenderingContext2D,
  theme: ThemeMode,
  project: ProjectItem,
  folioLabel: string
): BookHitRegion[] {
  const p = getPalette(theme);
  drawPageChrome(ctx, p, "CHAPTER 04 // PROJECT ARCHIVE", folioLabel);
  return drawProjectBlock(ctx, p, project, 175, false);
}

export function drawPage04DoubleProjects(
  ctx: CanvasRenderingContext2D,
  theme: ThemeMode,
  projA: ProjectItem,
  projB: ProjectItem
): BookHitRegion[] {
  const p = getPalette(theme);
  drawPageChrome(ctx, p, "CHAPTER 04 // PROJECT ARCHIVE", "PAGE 04C");
  const hitsA = drawProjectBlock(ctx, p, projA, 155, true);
  ctx.strokeStyle = p.rule;
  ctx.beginPath();
  ctx.moveTo(72, 690);
  ctx.lineTo(PAGE_TEX_W - 72, 690);
  ctx.stroke();
  const hitsB = drawProjectBlock(ctx, p, projB, 725, true);
  return [...hitsA, ...hitsB];
}

export function drawPage04Appendix(
  ctx: CanvasRenderingContext2D,
  theme: ThemeMode
) {
  const p = getPalette(theme);
  drawPageChrome(ctx, p, "APPENDIX // CREDENTIALS ARCHIVE", "PAGE 04D");

  ctx.fillStyle = p.ink;
  ctx.font = "800 54px sans-serif";
  ctx.fillText("ACADEMICS & RECOGNITION", 72, 196);

  let y = 278;
  PORTFOLIO_CONFIG.achievements.forEach((item) => {
    ctx.fillStyle = p.accent;
    ctx.font = "600 18px monospace";
    ctx.fillText(`${item.badge} · ${item.period}`, 72, y);

    ctx.fillStyle = p.ink;
    ctx.font = "700 28px sans-serif";
    ctx.fillText(item.title, 72, y + 40);

    ctx.fillStyle = p.accentSec;
    ctx.font = "500 20px monospace";
    ctx.fillText(item.organization, 72, y + 72);

    ctx.fillStyle = p.inkMuted;
    ctx.font = "400 22px sans-serif";
    const endY = wrapText(ctx, item.description, 72, y + 108, PAGE_TEX_W - 144, 30);

    ctx.strokeStyle = p.rule;
    ctx.beginPath();
    ctx.moveTo(72, endY + 20);
    ctx.lineTo(PAGE_TEX_W - 72, endY + 20);
    ctx.stroke();

    y = endY + 58;
  });
}

export function drawPage05A_Epilogue(
  ctx: CanvasRenderingContext2D,
  theme: ThemeMode
): BookHitRegion[] {
  const p = getPalette(theme);
  drawPageChrome(ctx, p, "CHAPTER 05 // THE NEXT CHAPTER", "PAGE 05A");

  ctx.fillStyle = p.accentSec;
  ctx.font = "600 20px monospace";
  ctx.fillText("THE ENGINEERING STORY CONTINUES", 72, 186);

  ctx.fillStyle = p.ink;
  ctx.font = "800 54px sans-serif";
  let y = wrapText(
    ctx,
    "EVERY SYSTEM BEGINS AS A QUESTION ON AN EMPTY PAGE.",
    72,
    260,
    PAGE_TEX_W - 144,
    64
  );

  y += 28;
  ctx.fillStyle = p.inkMuted;
  ctx.font = "400 26px sans-serif";
  y = wrapText(
    ctx,
    "Open to ambitious full-stack roles, AI system architectures, and interactive 3D web collaborations.",
    72,
    y,
    PAGE_TEX_W - 144,
    38
  );

  y += 64;
  ctx.fillStyle = p.inkSubtle;
  ctx.font = "600 18px monospace";
  ctx.fillText("DIRECT CHANNELS (CLICK ON PAGE)", 72, y);
  y += 38;

  const hits: BookHitRegion[] = [];
  const links = [
    { label: "GITHUB // @amaankhan-dev", url: PORTFOLIO_CONFIG.identity.github },
    { label: "LINKEDIN // amaankhan-dev", url: PORTFOLIO_CONFIG.identity.linkedin },
    { label: "X // @amaankhan_dev", url: PORTFOLIO_CONFIG.identity.twitter },
  ];

  links.forEach((lnk) => {
    ctx.fillStyle = p.bgSoft;
    ctx.fillRect(72, y, PAGE_TEX_W - 144, 68);
    ctx.strokeStyle = p.rule;
    ctx.strokeRect(72, y, PAGE_TEX_W - 144, 68);

    ctx.fillStyle = p.ink;
    ctx.font = "600 22px monospace";
    ctx.fillText(lnk.label, 102, y + 42);

    ctx.fillStyle = p.accent;
    ctx.textAlign = "right";
    ctx.fillText("OPEN ↗", PAGE_TEX_W - 102, y + 42);
    ctx.textAlign = "left";

    hits.push({
      id: `link-${lnk.label}`,
      action: { type: "open-url", url: lnk.url },
      x: 72,
      y,
      w: PAGE_TEX_W - 144,
      h: 68,
      label: lnk.label,
    });
    y += 88;
  });

  return hits;
}

export function drawPage05B_Contact(
  ctx: CanvasRenderingContext2D,
  theme: ThemeMode
): BookHitRegion[] {
  const p = getPalette(theme);
  drawPageChrome(ctx, p, "CHAPTER 05 // THE NEXT CHAPTER", "PAGE 05B");

  ctx.fillStyle = p.accentSec;
  ctx.font = "600 20px monospace";
  ctx.fillText("FINAL TRANSMISSION", 72, 186);

  ctx.fillStyle = p.ink;
  ctx.font = "800 76px sans-serif";
  wrapText(
    ctx,
    "LET'S BUILD SOMETHING EXTRAORDINARY.",
    72,
    290,
    PAGE_TEX_W - 144,
    84
  );

  // Subtle luminous horizon seal
  const cx = PAGE_TEX_W / 2;
  const cy = 720;
  ctx.strokeStyle = p.rule;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 128, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = p.accent;
  ctx.beginPath();
  ctx.arc(cx, cy, 86, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = p.accent;
  ctx.font = "700 20px monospace";
  ctx.textAlign = "center";
  ctx.fillText("STATUS // READY", cx, cy + 6);
  ctx.textAlign = "left";

  const hits: BookHitRegion[] = [];

  // Primary CTA Button on Page
  ctx.fillStyle = p.accent;
  ctx.fillRect(72, 950, PAGE_TEX_W - 144, 78);
  ctx.fillStyle = p.bg;
  ctx.font = "700 24px monospace";
  ctx.textAlign = "center";
  ctx.fillText("LET'S CONNECT — OPEN COMPOSER", cx, 998);
  hits.push({
    id: "cta-connect",
    action: { type: "contact-modal" },
    x: 72,
    y: 950,
    w: PAGE_TEX_W - 144,
    h: 78,
    label: "Open Message Composer",
  });

  // Secondary Copy Email Button on Page
  ctx.fillStyle = p.bgSoft;
  ctx.fillRect(72, 1052, PAGE_TEX_W - 144, 74);
  ctx.strokeStyle = p.accentSec;
  ctx.strokeRect(72, 1052, PAGE_TEX_W - 144, 74);
  ctx.fillStyle = p.ink;
  ctx.font = "600 22px monospace";
  ctx.fillText(`COPY EMAIL: ${PORTFOLIO_CONFIG.identity.email}`, cx, 1098);
  ctx.textAlign = "left";
  hits.push({
    id: "cta-copy-email",
    action: { type: "copy-email" },
    x: 72,
    y: 1052,
    w: PAGE_TEX_W - 144,
    h: 74,
    label: "Copy Email",
  });

  return hits;
}

export function createBookTextureSet(
  maxAnisotropy: number,
  theme: ThemeMode,
  selectedSkillId: string,
  activeExpIndex: number
) {
  const coverOuter = makeTexture(maxAnisotropy);
  const coverInner = makeTexture(maxAnisotropy); // Page 01A
  const s0Front = makeTexture(maxAnisotropy);    // Page 01B
  const s0Back = makeTexture(maxAnisotropy);     // Page 02A (Tech Map)
  const s1Front = makeTexture(maxAnisotropy);    // Page 02B (Tech Marginalia)
  const s1Back = makeTexture(maxAnisotropy);     // Page 03A (Experience)
  const s2Front = makeTexture(maxAnisotropy);    // Page 03B (Blueprint)
  const s2Back = makeTexture(maxAnisotropy);     // Page 04A (Project 1)
  const s3Front = makeTexture(maxAnisotropy);    // Page 04B (Project 2)
  const s3Back = makeTexture(maxAnisotropy);     // Page 04C (Projects 3 & 4)
  const s4Front = makeTexture(maxAnisotropy);    // Page 04D (Appendix)
  const s4Back = makeTexture(maxAnisotropy);     // Page 05A (Epilogue)
  const s5Front = makeTexture(maxAnisotropy);    // Page 05B (Contact)
  const s5Back = makeTexture(maxAnisotropy);     // Back Cover Inner

  const hitMap: Record<string, BookHitRegion[]> = {};
  let techCache: TechLayerCache | null = null;
  const drawnStages = [false, false, false, false, false, false];
  let currentSkill = selectedSkillId;
  let currentExpIdx = activeExpIndex;

  // Stage 0 (Immediate): Cover Outer + Cover Inner + Sheet 0 Front
  if (coverOuter.ctx) {
    drawCoverOuter(coverOuter.ctx, theme);
    coverOuter.texture.needsUpdate = true;
  }
  if (coverInner.ctx) {
    drawPage01B(coverInner.ctx, theme);
    coverInner.texture.needsUpdate = true;
  }
  if (s0Front.ctx) {
    drawPage01A(s0Front.ctx, theme);
    s0Front.texture.needsUpdate = true;
  }
  drawnStages[0] = true;

  const drawStage = (stage: number) => {
    if (stage < 0 || stage >= drawnStages.length || drawnStages[stage]) return;
    drawnStages[stage] = true;

    if (stage === 1) {
      if (s0Back.ctx) {
        hitMap["0-back"] = drawPage02B_TechMarginalia(
          s0Back.ctx,
          theme,
          currentSkill
        );
        s0Back.texture.needsUpdate = true;
      }
      if (s1Front.ctx) {
        techCache = buildTechStaticLayers(theme, currentSkill, null);
        renderTechPulseFromCache(s1Front.ctx, techCache, 0.35);
        hitMap["1-front"] = techCache.hits;
        s1Front.texture.needsUpdate = true;
      }
    } else if (stage === 2) {
      if (s1Back.ctx) {
        drawPage03B_Blueprint(s1Back.ctx, theme, currentExpIdx);
        s1Back.texture.needsUpdate = true;
      }
      if (s2Front.ctx) {
        hitMap["2-front"] = drawPage03A_Experience(
          s2Front.ctx,
          theme,
          currentExpIdx
        );
        s2Front.texture.needsUpdate = true;
      }
    } else if (stage === 3) {
      if (s2Back.ctx) {
        hitMap["2-back"] = drawPage04DoubleProjects(
          s2Back.ctx,
          theme,
          PORTFOLIO_CONFIG.projects[2],
          PORTFOLIO_CONFIG.projects[3]
        );
        s2Back.texture.needsUpdate = true;
      }
      if (s3Front.ctx) {
        hitMap["3-front"] = drawPage04SingleProject(
          s3Front.ctx,
          theme,
          PORTFOLIO_CONFIG.projects[0],
          "PAGE 04A"
        );
        s3Front.texture.needsUpdate = true;
      }
    } else if (stage === 4) {
      if (s3Back.ctx) {
        hitMap["3-back"] = drawPage05A_Epilogue(s3Back.ctx, theme);
        s3Back.texture.needsUpdate = true;
      }
      if (s4Front.ctx) {
        hitMap["4-front"] = drawPage05B_Contact(s4Front.ctx, theme);
        s4Front.texture.needsUpdate = true;
      }
    } else if (stage === 5) {
      if (s4Back.ctx) {
        drawCoverOuter(s4Back.ctx, theme);
        s4Back.texture.needsUpdate = true;
      }
      if (s5Front.ctx) {
        drawPage04Appendix(s5Front.ctx, theme);
        s5Front.texture.needsUpdate = true;
      }
      if (s5Back.ctx) {
        drawCoverOuter(s5Back.ctx, theme);
        s5Back.texture.needsUpdate = true;
      }
    }
  };

  const all = [
    coverOuter,
    coverInner,
    s0Front,
    s0Back,
    s1Front,
    s1Back,
    s2Front,
    s2Back,
    s3Front,
    s3Back,
    s4Front,
    s4Back,
    s5Front,
    s5Back,
  ];

  return {
    coverOuter,
    coverInner,
    sheets: [
      { front: s0Front, back: s0Back },
      { front: s1Front, back: s1Back },
      { front: s2Front, back: s2Back },
      { front: s3Front, back: s3Back },
      { front: s4Front, back: s4Back },
      { front: s5Front, back: s5Back },
    ],
    prepareNextStage: () => {
      for (let i = 1; i < drawnStages.length; i++) {
        if (!drawnStages[i]) {
          drawStage(i);
          return i < drawnStages.length - 1;
        }
      }
      return false;
    },
    ensureUpToStage: (maxStage: number) => {
      const target = Math.min(drawnStages.length - 1, Math.max(0, maxStage));
      for (let i = 1; i <= target; i++) {
        if (!drawnStages[i]) drawStage(i);
      }
    },
    isAllPrepared: () => drawnStages.every(Boolean),
    getHitRegions: (key: string) => hitMap[key],
    updateTech: (
      nextTheme: ThemeMode,
      nextSkillId: string,
      hoverSkill: string | null,
      pulsePhase: number
    ) => {
      currentSkill = nextSkillId;
      if (!drawnStages[1]) {
        drawStage(1);
        return;
      }
      const cacheKey = `${nextTheme}:${nextSkillId}:${hoverSkill ?? ""}`;
      if (s1Front.ctx) {
        if (!techCache || techCache.key !== cacheKey) {
          techCache = buildTechStaticLayers(nextTheme, nextSkillId, hoverSkill);
          hitMap["1-front"] = techCache.hits;
        }
        renderTechPulseFromCache(s1Front.ctx, techCache, pulsePhase);
        s1Front.texture.needsUpdate = true;
      }
      if (s0Back.ctx) {
        hitMap["0-back"] = drawPage02B_TechMarginalia(
          s0Back.ctx,
          nextTheme,
          nextSkillId
        );
        s0Back.texture.needsUpdate = true;
      }
    },
    updateTechPulse: (
      nextTheme: ThemeMode,
      nextSkillId: string,
      hoverSkill: string | null,
      pulsePhase: number
    ) => {
      if (!drawnStages[1]) drawStage(1);
      if (!s1Front.ctx) return;
      const cacheKey = `${nextTheme}:${nextSkillId}:${hoverSkill ?? ""}`;
      if (!techCache || techCache.key !== cacheKey) {
        techCache = buildTechStaticLayers(nextTheme, nextSkillId, hoverSkill);
        hitMap["1-front"] = techCache.hits;
      }
      renderTechPulseFromCache(s1Front.ctx, techCache, pulsePhase);
      s1Front.texture.needsUpdate = true;
    },
    updateExp: (nextTheme: ThemeMode, nextExpIdx: number) => {
      currentExpIdx = nextExpIdx;
      if (!drawnStages[2]) {
        drawStage(2);
        return;
      }
      if (s2Front.ctx) {
        hitMap["2-front"] = drawPage03A_Experience(
          s2Front.ctx,
          nextTheme,
          nextExpIdx
        );
        s2Front.texture.needsUpdate = true;
      }
      if (s1Back.ctx) {
        drawPage03B_Blueprint(s1Back.ctx, nextTheme, nextExpIdx);
        s1Back.texture.needsUpdate = true;
      }
    },
    dispose: () => {
      all.forEach((item) => item.texture.dispose());
    },
  };
}
