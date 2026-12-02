export type ChapterSlug =
  | "about"
  | "skills"
  | "experience"
  | "projects"
  | "contact";

export interface ChapterSchedule {
  index: number;
  sheetIndex: number;
  id: ChapterSlug;
  code: string;
  label: string;
  navAnchorSp: number;
  emergeStart: number;
  emergeEnd: number;
  dwellEnd: number;
  retreatEnd: number;
  flightStyle: {
    yawBias: number;
    pitchBias: number;
    rollBias: number;
    originOffsetX: number;
    originOffsetY: number;
    cornerLead: number;
  };
}

/**
 * Master normalized scroll choreography (`sp` from 0 to 1 inside #codex-book).
 * Sequence guarantees:
 * 1. Closed book appears -> swings cover open (`0.00 -> 0.06`).
 * 2. Each chapter sheet lifts from spine, curls, separates, flies toward camera,
 *    expands beyond viewport edges, becomes a full-screen interactive chapter,
 *    then folds back into the left stack so the physical 3D book briefly appears
 *    between chapters before the next sheet launches forward.
 */
export const CHAPTER_SCHEDULES: ChapterSchedule[] = [
  {
    index: 0,
    sheetIndex: 0,
    id: "about",
    code: "CHAPTER 01",
    label: "IDENTITY",
    navAnchorSp: 0.19,
    emergeStart: 0.06,
    emergeEnd: 0.14,
    dwellEnd: 0.24,
    retreatEnd: 0.285,
    flightStyle: {
      yawBias: -0.34,
      pitchBias: -0.14,
      rollBias: 0.22,
      originOffsetX: 0.1,
      originOffsetY: 0.08,
      cornerLead: 0.24,
    },
  },
  {
    index: 1,
    sheetIndex: 1,
    id: "skills",
    code: "CHAPTER 02",
    label: "STACK UNIVERSE",
    navAnchorSp: 0.415,
    emergeStart: 0.29,
    emergeEnd: 0.365,
    dwellEnd: 0.475,
    retreatEnd: 0.515,
    flightStyle: {
      yawBias: 0.3,
      pitchBias: 0.26,
      rollBias: -0.2,
      originOffsetX: -0.15,
      originOffsetY: -0.12,
      cornerLead: 0.34,
    },
  },
  {
    index: 2,
    sheetIndex: 2,
    id: "experience",
    code: "CHAPTER 03",
    label: "EVOLUTION",
    navAnchorSp: 0.64,
    emergeStart: 0.52,
    emergeEnd: 0.59,
    dwellEnd: 0.70,
    retreatEnd: 0.738,
    flightStyle: {
      yawBias: -0.26,
      pitchBias: -0.32,
      rollBias: -0.16,
      originOffsetX: 0.14,
      originOffsetY: 0.18,
      cornerLead: 0.28,
    },
  },
  {
    index: 3,
    sheetIndex: 3,
    id: "projects",
    code: "CHAPTER 04",
    label: "ARCHIVE & CREDENTIALS",
    navAnchorSp: 0.83,
    emergeStart: 0.74,
    emergeEnd: 0.805,
    dwellEnd: 0.905,
    retreatEnd: 0.938,
    flightStyle: {
      yawBias: 0.36,
      pitchBias: 0.16,
      rollBias: 0.24,
      originOffsetX: -0.12,
      originOffsetY: 0.1,
      cornerLead: 0.3,
    },
  },
  {
    index: 4,
    sheetIndex: 4,
    id: "contact",
    code: "CHAPTER 05",
    label: "NEXT CHAPTER",
    navAnchorSp: 0.992,
    emergeStart: 0.94,
    emergeEnd: 0.978,
    dwellEnd: 1.0,
    retreatEnd: 1.0,
    flightStyle: {
      yawBias: -0.2,
      pitchBias: 0.24,
      rollBias: -0.14,
      originOffsetX: 0.0,
      originOffsetY: -0.16,
      cornerLead: 0.22,
    },
  },
];

export const ACHIEVEMENTS_SUB_ANCHOR_SP = 0.875;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(0.00001, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export interface BookChoreographyState {
  coverOpen: number;
  sheetTurns: [number, number, number, number, number, number];
  sheetEmerge: [number, number, number, number, number, number];
  activeChapterIndex: number | null;
  activeStageLabel: string;
  chapterOverlayAlpha: number;
  chapterLocalProgress: number;
  bookRecede: number;
}

export function evaluateBookChoreography(spInput: number): BookChoreographyState {
  const sp = clamp01(spInput);

  // Open cover smoothly between 0.015 -> 0.055
  const coverOpen = smoothstep(0.015, 0.055, sp);

  const sheetTurns: [number, number, number, number, number, number] = [
    0, 0, 0, 0, 0, 0,
  ];
  const sheetEmerge: [number, number, number, number, number, number] = [
    0, 0, 0, 0, 0, 0,
  ];

  let activeChapterIndex: number | null = null;
  let chapterOverlayAlpha = 0;
  let chapterLocalProgress = 0;
  let activeStageLabel =
    coverOpen < 0.85
      ? "OPENING PHYSICAL CODEX"
      : "SELECTING NEXT PHYSICAL PAGE";

  let maxEmerge = 0;

  for (const ch of CHAPTER_SCHEDULES) {
    const idx = ch.sheetIndex;

    if (sp < ch.emergeStart) {
      sheetEmerge[idx] = 0;
      sheetTurns[idx] = 0;
    } else if (sp < ch.emergeEnd) {
      const e = smoothstep(ch.emergeStart, ch.emergeEnd, sp);
      sheetEmerge[idx] = e;
      sheetTurns[idx] = 0;
      if (e > 0.78) {
        activeChapterIndex = ch.index;
        chapterOverlayAlpha = smoothstep(0.84, 0.99, e);
        chapterLocalProgress = 0;
      }
      if (e > maxEmerge) maxEmerge = e;
      if (e < 0.35) {
        activeStageLabel = `${ch.code} · PAGE LIFT & CURL`;
      } else if (e < 0.76) {
        activeStageLabel = `${ch.code} · FLYING TOWARD CAMERA`;
      } else {
        activeStageLabel = `${ch.code} · EXPANDING FULL-SCREEN`;
      }
    } else if (sp <= ch.dwellEnd) {
      sheetEmerge[idx] = 1;
      sheetTurns[idx] = 0;
      activeChapterIndex = ch.index;
      chapterOverlayAlpha = 1;
      chapterLocalProgress = clamp01(
        (sp - ch.emergeEnd) / Math.max(0.0001, ch.dwellEnd - ch.emergeEnd)
      );
      maxEmerge = 1;
      activeStageLabel = `${ch.code} · ${ch.label}`;
    } else if (ch.retreatEnd > ch.dwellEnd && sp <= ch.retreatEnd) {
      const r = smoothstep(ch.dwellEnd, ch.retreatEnd, sp);
      const e = 1 - r;
      sheetEmerge[idx] = e;
      // Lands cleanly on Left side stack as it finishes folding back into book
      sheetTurns[idx] = smoothstep(0.28, 0.96, r);
      if (e > 0.78) {
        activeChapterIndex = ch.index;
        chapterOverlayAlpha = smoothstep(0.84, 0.97, e);
        chapterLocalProgress = 1;
      }
      if (e > maxEmerge) maxEmerge = e;
      activeStageLabel = `${ch.code} · RETURNING PAGE TO CODEX`;
    } else {
      sheetEmerge[idx] = 0;
      sheetTurns[idx] = 1;
    }
  }

  return {
    coverOpen,
    sheetTurns,
    sheetEmerge,
    activeChapterIndex,
    activeStageLabel,
    chapterOverlayAlpha,
    chapterLocalProgress,
    bookRecede: smoothstep(0.35, 0.92, maxEmerge),
  };
}
