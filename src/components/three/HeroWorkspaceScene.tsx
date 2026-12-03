"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { ThemeMode } from "@/components/providers/ThemeProvider";
import { PORTFOLIO_CONFIG, StudioPosterConfig } from "@/data/portfolio";

interface RoomOrbitControlsProps {
  controlsRef: React.MutableRefObject<OrbitControlsImpl | null>;
  isDraggingRef: React.MutableRefObject<boolean>;
  onDragStart?: () => void;
  target: THREE.Vector3;
}

const ROOM_BOUNDS = {
  minX: -3.2,
  maxX: 3.2,
  minY: -0.3,
  maxY: 2.3,
  minZ: -2.7,
  maxZ: 3.6,
};

function clampCameraRadiallyToRoom(
  camera: THREE.Camera,
  target: THREE.Vector3,
  offsetScratch: THREE.Vector3
) {
  offsetScratch.copy(camera.position).sub(target);
  let scale = 1;

  const endX = target.x + offsetScratch.x;
  if (endX < ROOM_BOUNDS.minX && offsetScratch.x < -1e-5) {
    scale = Math.min(scale, (ROOM_BOUNDS.minX - target.x) / offsetScratch.x);
  } else if (endX > ROOM_BOUNDS.maxX && offsetScratch.x > 1e-5) {
    scale = Math.min(scale, (ROOM_BOUNDS.maxX - target.x) / offsetScratch.x);
  }

  const endY = target.y + offsetScratch.y;
  if (endY < ROOM_BOUNDS.minY && offsetScratch.y < -1e-5) {
    scale = Math.min(scale, (ROOM_BOUNDS.minY - target.y) / offsetScratch.y);
  } else if (endY > ROOM_BOUNDS.maxY && offsetScratch.y > 1e-5) {
    scale = Math.min(scale, (ROOM_BOUNDS.maxY - target.y) / offsetScratch.y);
  }

  const endZ = target.z + offsetScratch.z;
  if (endZ < ROOM_BOUNDS.minZ && offsetScratch.z < -1e-5) {
    scale = Math.min(scale, (ROOM_BOUNDS.minZ - target.z) / offsetScratch.z);
  } else if (endZ > ROOM_BOUNDS.maxZ && offsetScratch.z > 1e-5) {
    scale = Math.min(scale, (ROOM_BOUNDS.maxZ - target.z) / offsetScratch.z);
  }

  if (scale < 1) {
    offsetScratch.multiplyScalar(Math.max(0.05, scale));
    camera.position.copy(target).add(offsetScratch);
    camera.lookAt(target);
  }
}

function RoomOrbitControls({
  controlsRef,
  isDraggingRef,
  onDragStart,
  target,
}: RoomOrbitControlsProps) {
  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);
  const events = useThree((s) => s.events);
  const invalidate = useThree((s) => s.invalidate);
  const offsetScratch = useMemo(() => new THREE.Vector3(), []);

  const domElement = (events.connected as HTMLElement | undefined) || gl.domElement;

  const instanceRef = useRef<OrbitControlsImpl | null>(null);

  useEffect(() => {
    const ctrl = new OrbitControlsImpl(camera);
    ctrl.enableDamping = true;
    ctrl.dampingFactor = 0.055;
    ctrl.enablePan = false;
    ctrl.minDistance = 1.35;
    ctrl.maxDistance = 2.85;
    ctrl.minPolarAngle = Math.PI * 0.28;
    ctrl.maxPolarAngle = Math.PI * 0.54;
    ctrl.target.copy(target);
    ctrl.connect(domElement);
    ctrl.update();

    instanceRef.current = ctrl;
    controlsRef.current = ctrl;

    const onChange = () => {
      clampCameraRadiallyToRoom(camera, ctrl.target, offsetScratch);
      invalidate();
    };
    const onStart = () => {
      isDraggingRef.current = true;
      onDragStart?.();
    };
    const onEnd = () => {
      isDraggingRef.current = false;
    };

    ctrl.addEventListener("change", onChange);
    ctrl.addEventListener("start", onStart);
    ctrl.addEventListener("end", onEnd);

    return () => {
      isDraggingRef.current = false;
      ctrl.removeEventListener("change", onChange);
      ctrl.removeEventListener("start", onStart);
      ctrl.removeEventListener("end", onEnd);
      if (instanceRef.current === ctrl) {
        instanceRef.current = null;
      }
      if (controlsRef.current === ctrl) {
        controlsRef.current = null;
      }
      ctrl.dispose();
      domElement.style.touchAction = "";
    };
  }, [
    camera,
    controlsRef,
    domElement,
    invalidate,
    isDraggingRef,
    offsetScratch,
    onDragStart,
    target,
  ]);

  useFrame((_, delta) => {
    const ctrl = instanceRef.current;
    if (!ctrl || !ctrl.enabled) return;
    // Normalize exponential damping to 60Hz reference so 120Hz ProMotion & 60Hz screens feel identical
    const step = Math.min(Math.max(delta, 0.001), 0.05) * 60;
    ctrl.dampingFactor = 1 - Math.pow(1 - 0.055, step);
    ctrl.update();
    clampCameraRadiallyToRoom(camera, ctrl.target, offsetScratch);
  }, -1);

  return null;
}

export interface HeroRoomInteraction {
  id: string;
  title: string;
  detail: string;
}

function InteractiveRoomGroup({
  id,
  title,
  detail,
  position,
  rotation,
  isDraggingRef,
  hoveredObjRef,
  onApplyHover,
  onObjectInteract,
  onClickExtra,
  children,
}: {
  id: string;
  title: string;
  detail: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  isDraggingRef: React.MutableRefObject<boolean>;
  hoveredObjRef: React.MutableRefObject<string | null>;
  onApplyHover: (id: string | null) => void;
  onObjectInteract: (info: HeroRoomInteraction) => void;
  onClickExtra?: () => void;
  children: React.ReactNode;
}) {
  return (
    <group
      position={position}
      rotation={rotation}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (isDraggingRef.current) return;
        onApplyHover(id);
      }}
      onPointerOut={() => {
        if (hoveredObjRef.current === id) {
          onApplyHover(null);
        }
      }}
      onClick={(e) => {
        e.stopPropagation();
        onClickExtra?.();
        onObjectInteract({ id, title, detail });
      }}
    >
      {children}
    </group>
  );
}

interface HeroWorkspaceSceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
  isMobile: boolean;
  prefersReducedMotion: boolean;
  theme: ThemeMode;
  exploreMode: boolean;
  resetSignal: number;
  onObjectInteract: (info: HeroRoomInteraction) => void;
}

const DEFAULT_CAM_POS = new THREE.Vector3(0.55, 0.88, 2.75);
// Room interior center for 360° OrbitControls (keeps camera strictly inside [-4.2..4.2, -1..2.95, -3.6..4.6])
const EXPLORE_CENTER = new THREE.Vector3(0, 0.34, 0.15);

const seeded = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

function createPosterTexture(
  poster: StudioPosterConfig,
  theme: ThemeMode
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  if (ctx) {
    const isDark = theme === "dark";
    ctx.fillStyle = isDark ? "#0D1310" : "#F5EFE4";
    ctx.fillRect(0, 0, 384, 512);

    ctx.strokeStyle = isDark
      ? "rgba(101, 255, 79, 0.35)"
      : "rgba(196, 87, 48, 0.35)";
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, 348, 476);

    if (poster.style === "silhouette") {
      const grad = ctx.createRadialGradient(192, 168, 18, 192, 168, 140);
      grad.addColorStop(
        0,
        isDark ? "rgba(101, 255, 79, 0.35)" : "rgba(77, 107, 83, 0.18)"
      );
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.fillRect(24, 24, 336, 300);

      ctx.fillStyle = isDark ? "#17231C" : "#D6CBB9";
      ctx.beginPath();
      ctx.moveTo(106, 308);
      ctx.quadraticCurveTo(192, 134, 278, 308);
      ctx.fill();
    } else if (poster.style === "photo-slot") {
      ctx.strokeStyle = isDark ? "#65FF4F" : "#C45730";
      ctx.lineWidth = 2;
      ctx.strokeRect(108, 72, 168, 120);
      ctx.beginPath();
      ctx.arc(192, 132, 34, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.strokeStyle = isDark ? "#65FF4F" : "#C45730";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(156, 86);
      ctx.lineTo(168, 56);
      ctx.lineTo(192, 76);
      ctx.lineTo(216, 56);
      ctx.lineTo(228, 86);
      ctx.closePath();
      ctx.stroke();
    }

    ctx.textAlign = "center";
    const startY = poster.style === "typography" ? 168 : 275;
    poster.lines.forEach((line, idx) => {
      const isHighlight = idx === poster.lines.length - 1 || idx === 1;
      ctx.fillStyle = isHighlight
        ? isDark
          ? "#65FF4F"
          : "#C45730"
        : isDark
          ? "#ECF2EE"
          : "#1F1916";
      ctx.font =
        poster.style === "typography"
          ? "bold 52px sans-serif"
          : "bold 36px sans-serif";
      ctx.fillText(line, 192, startY + idx * 66);
    });

    ctx.fillStyle = isDark ? "#6C7D74" : "#7C6E63";
    ctx.font = "12px monospace";
    ctx.fillText("AMAAN KHAN // ARCHIVE", 192, 470);
  }

  tex.needsUpdate = true;
  return tex;
}

function createGalleryArtworkTexture(
  variant: "center-scifi" | "side-left" | "side-right" | "right-showcase",
  theme: ThemeMode
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = variant === "right-showcase" ? 768 : 512;
  canvas.height = variant === "center-scifi" ? 360 : 512;
  const ctx = canvas.getContext("2d");
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  if (ctx) {
    const isDark = theme === "dark";
    const W = canvas.width;
    const H = canvas.height;

    // Deep Doom-noir emerald atmospheric art or warm architectural desert twilight
    const bg = ctx.createLinearGradient(0, 0, W * 0.4, H);
    if (isDark) {
      bg.addColorStop(0, "#07100B");
      bg.addColorStop(0.5, "#11281B");
      bg.addColorStop(1, "#0A1710");
    } else {
      bg.addColorStop(0, "#E5D8C5");
      bg.addColorStop(0.5, "#C99679");
      bg.addColorStop(1, "#9E7458");
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Nebula glow core
    const glow = ctx.createRadialGradient(
      W * 0.56,
      H * 0.42,
      10,
      W * 0.56,
      H * 0.42,
      W * 0.55
    );
    glow.addColorStop(
      0,
      isDark ? "rgba(101, 255, 79, 0.58)" : "rgba(255, 240, 215, 0.55)"
    );
    glow.addColorStop(
      0.45,
      isDark ? "rgba(16, 185, 129, 0.28)" : "rgba(196, 87, 48, 0.22)"
    );
    glow.addColorStop(1, "transparent");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Starlight / dust grains
    for (let i = 0; i < 65; i++) {
      const sx = seeded(i * 11 + 3) * W;
      const sy = seeded(i * 17 + 7) * H * 0.72;
      ctx.fillStyle = isDark
        ? `rgba(210, 255, 224, ${0.25 + seeded(i) * 0.55})`
        : `rgba(255, 248, 238, ${0.25 + seeded(i) * 0.4})`;
      ctx.fillRect(sx, sy, 2, 2);
    }

    // Silhouette horizon / monolith towers
    ctx.fillStyle = isDark ? "#060B08" : "#4A3A31";
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H * 0.78);
    ctx.lineTo(W * 0.22, H * 0.62);
    ctx.lineTo(W * 0.42, H * 0.73);
    ctx.lineTo(W * 0.66, H * 0.54);
    ctx.lineTo(W * 0.85, H * 0.69);
    ctx.lineTo(W, H * 0.64);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Subtle crisp architectural HUD grid & border frame
    ctx.strokeStyle = isDark
      ? "rgba(101, 255, 79, 0.28)"
      : "rgba(196, 87, 48, 0.28)";
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, W - 28, H - 28);

    if (variant === "right-showcase") {
      // Gallery bottom thumbnail showcase cards matching right wall poster in ref image
      for (let i = 0; i < 5; i++) {
        const bx = 42 + i * 140;
        ctx.fillStyle = isDark
          ? "rgba(14, 28, 20, 0.85)"
          : "rgba(248, 243, 234, 0.72)";
        ctx.fillRect(bx, H - 108, 120, 74);
        ctx.strokeStyle = isDark ? "#65FF4F" : "#C45730";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(bx, H - 108, 120, 74);
      }
      ctx.fillStyle = isDark ? "#ECF2EE" : "#1F1916";
      ctx.font = "bold 22px monospace";
      ctx.textAlign = "left";
      ctx.fillText("SYSTEMS // ODYSSEY FOLIO", 42, 64);
    }
  }

  tex.needsUpdate = true;
  return tex;
}

function createChecklistTexture(
  items: readonly string[],
  theme: ThemeMode
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 360;
  const ctx = canvas.getContext("2d");
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  if (ctx) {
    const isDark = theme === "dark";
    ctx.fillStyle = isDark ? "#0D1310" : "#FAF5EC";
    ctx.fillRect(0, 0, 320, 360);
    ctx.strokeStyle = isDark ? "#65FF4F" : "#C45730";
    ctx.lineWidth = 3;
    ctx.strokeRect(12, 12, 296, 336);

    ctx.textAlign = "left";
    ctx.font = "italic bold 34px sans-serif";
    items.forEach((item, idx) => {
      const y = 84 + idx * 62;
      ctx.fillStyle = isDark ? "#65FF4F" : "#C45730";
      ctx.fillText("✓", 40, y);
      ctx.fillStyle = isDark ? "#ECF2EE" : "#1F1916";
      ctx.fillText(item, 82, y);
    });
  }
  tex.needsUpdate = true;
  return tex;
}

function InstancedRibs({
  color,
  roughness = 0.7,
}: {
  color: string;
  roughness?: number;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => new THREE.BoxGeometry(0.02, 4.0, 0.06), []);
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ color, roughness }),
    [color, roughness]
  );

  useEffect(() => {
    const inst = meshRef.current;
    if (!inst) return;
    const dummy = new THREE.Object3D();
    for (let idx = 0; idx < 16; idx++) {
      dummy.position.set(0.015, 0, -2.6 + idx * 0.24);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, 16]}
      frustumCulled={false}
    />
  );
}

function createStudioScreenTexture(
  mode: "primary" | "secondary",
  theme: ThemeMode
) {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 384;
  const ctx = canvas.getContext("2d");
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;

  const bgCanvas = document.createElement("canvas");
  bgCanvas.width = 768;
  bgCanvas.height = 384;
  const bgCtx = bgCanvas.getContext("2d");
  let cachedTheme: ThemeMode | null = null;

  const ensureBgCache = (currentTheme: ThemeMode) => {
    if (!bgCtx || cachedTheme === currentTheme) return;
    cachedTheme = currentTheme;
    const isDark = currentTheme === "dark";

    bgCtx.fillStyle = isDark ? "#080E0B" : "#F8F3EA";
    bgCtx.fillRect(0, 0, bgCanvas.width, bgCanvas.height);

    bgCtx.fillStyle = isDark ? "#111C16" : "#E8DEC9";
    bgCtx.fillRect(0, 0, bgCanvas.width, 30);

    bgCtx.fillStyle = isDark ? "#65FF4F" : "#C45730";
    bgCtx.fillRect(0, 29, bgCanvas.width, 2);

    bgCtx.font = "12px monospace";
    bgCtx.fillStyle = isDark ? "#B6C5BC" : "#4E433B";
    bgCtx.fillText(
      mode === "primary"
        ? "AMAAN_KHAN // ARCHITECTURAL_CORE.TSX"
        : "DISTRIBUTED_SYSTEMS // TELEMETRY_NODE",
      14,
      20
    );

    if (mode === "primary") {
      const screenGlow = bgCtx.createRadialGradient(540, 210, 20, 540, 210, 240);
      screenGlow.addColorStop(
        0,
        isDark ? "rgba(101, 255, 79, 0.22)" : "rgba(196, 87, 48, 0.14)"
      );
      screenGlow.addColorStop(1, "transparent");
      bgCtx.fillStyle = screenGlow;
      bgCtx.fillRect(150, 31, bgCanvas.width - 150, bgCanvas.height - 31);

      bgCtx.fillStyle = isDark
        ? "rgba(101, 255, 79, 0.06)"
        : "rgba(196, 87, 48, 0.05)";
      bgCtx.fillRect(0, 31, 152, bgCanvas.height - 31);

      const files = [
        "src/core/neural.ts",
        "src/studio/RoomScene.tsx",
        "src/shaders/water.glsl",
        "src/motion/scroll.ts",
        "src/data/portfolio.ts",
      ];
      files.forEach((f, idx) => {
        bgCtx.fillStyle =
          idx === 0
            ? isDark
              ? "#65FF4F"
              : "#C45730"
            : isDark
              ? "#6C7D74"
              : "#7C6E63";
        bgCtx.fillText(f, 12, 58 + idx * 26);
      });

      bgCtx.strokeStyle = isDark
        ? "rgba(101, 255, 79, 0.45)"
        : "rgba(196, 87, 48, 0.4)";
      bgCtx.lineWidth = 1.4;
      bgCtx.strokeRect(552, 50, 192, 176);

      const pts = [
        [586, 98],
        [586, 178],
        [648, 84],
        [648, 138],
        [648, 194],
        [710, 138],
      ];
      bgCtx.strokeStyle = isDark
        ? "rgba(16, 185, 129, 0.55)"
        : "rgba(77, 107, 83, 0.45)";
      [
        [0, 2],
        [0, 3],
        [1, 3],
        [1, 4],
        [2, 5],
        [3, 5],
        [4, 5],
      ].forEach(([a, b]) => {
        bgCtx.beginPath();
        bgCtx.moveTo(pts[a][0], pts[a][1]);
        bgCtx.lineTo(pts[b][0], pts[b][1]);
        bgCtx.stroke();
      });
    } else {
      const grad = bgCtx.createRadialGradient(384, 192, 24, 384, 192, 320);
      grad.addColorStop(
        0,
        isDark ? "rgba(101, 255, 79, 0.32)" : "rgba(196, 87, 48, 0.16)"
      );
      grad.addColorStop(
        0.55,
        isDark ? "rgba(16, 185, 129, 0.22)" : "rgba(77, 107, 83, 0.1)"
      );
      grad.addColorStop(1, "transparent");
      bgCtx.fillStyle = grad;
      bgCtx.fillRect(0, 31, bgCanvas.width, bgCanvas.height - 31);

      for (let i = 0; i < 12; i++) {
        const bh = 24 + ((i * 29) % 48);
        bgCtx.fillStyle = isDark
          ? i % 2 === 0
            ? "rgba(101, 255, 79, 0.55)"
            : "rgba(16, 185, 129, 0.65)"
          : "rgba(196, 87, 48, 0.45)";
        bgCtx.fillRect(46 + i * 56, 354 - bh, 32, bh);
      }
    }
  };

  const draw = (time: number, currentTheme: ThemeMode) => {
    if (!ctx) return;
    ensureBgCache(currentTheme);
    ctx.drawImage(bgCanvas, 0, 0);
    const isDark = currentTheme === "dark";

    if (mode === "primary") {
      const offset = (time * 16) % 180;
      const palette = isDark
        ? ["#65FF4F", "#10B981", "#A3E635", "#ECF2EE"]
        : ["#C45730", "#4D6B53", "#B87333", "#1F1916"];

      for (let i = 0; i < 16; i++) {
        const y = 52 + ((i * 21 - offset + 330) % 300);
        if (y < 42 || y > 362) continue;
        const indent = ((i * 2) % 3) * 18;
        const w1 = 44 + ((i * 23) % 72);
        const w2 = 34 + ((i * 31) % 98);
        const w3 = 20 + ((i * 19) % 58);

        ctx.fillStyle = palette[i % palette.length];
        ctx.fillRect(168 + indent, y, w1, 6);
        ctx.fillStyle = palette[(i + 1) % palette.length];
        ctx.fillRect(178 + indent + w1, y, w2, 6);
        ctx.fillStyle = isDark
          ? "rgba(236, 242, 238, 0.3)"
          : "rgba(31, 25, 22, 0.22)";
        ctx.fillRect(188 + indent + w1 + w2, y, w3, 6);
      }

      const pts = [
        [586, 98],
        [586, 178],
        [648, 84],
        [648, 138],
        [648, 194],
        [710, 138],
      ];
      pts.forEach(([px, py], i) => {
        ctx.fillStyle =
          Math.floor(time * 2) % pts.length === i
            ? isDark
              ? "#65FF4F"
              : "#C45730"
            : isDark
              ? "#10B981"
              : "#4D6B53";
        ctx.beginPath();
        ctx.arc(px, py, 5.5, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      ctx.strokeStyle = isDark ? "#65FF4F" : "#C45730";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let x = 28; x <= 740; x += 14) {
        const y =
          210 + Math.sin(x * 0.02 + time * 1.6) * 48 + Math.cos(x * 0.045) * 18;
        if (x === 28) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    texture.needsUpdate = true;
  };

  draw(0, theme);
  return { texture, draw };
}

function createBackPlateTexture(theme: ThemeMode) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext("2d");
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const draw = (currentTheme: ThemeMode) => {
    if (!ctx) return;
    const isDark = currentTheme === "dark";
    ctx.fillStyle = isDark ? "#0E1411" : "#E5D8C5";
    ctx.fillRect(0, 0, 512, 192);
    ctx.strokeStyle = isDark
      ? "rgba(101, 255, 79, 0.45)"
      : "rgba(196, 87, 48, 0.45)";
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, 492, 172);
    ctx.fillStyle = isDark ? "#ECF2EE" : "#1F1916";
    ctx.font = "bold 36px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("AMAAN KHAN", 256, 96);
    ctx.fillStyle = isDark ? "#65FF4F" : "#C45730";
    ctx.font = "14px monospace";
    ctx.fillText("SOFTWARE ENGINEER // 01", 256, 134);
    tex.needsUpdate = true;
  };

  draw(theme);
  return { texture: tex, draw };
}

function TrailingIvyPlant({
  position,
  leafColor,
}: {
  position: [number, number, number];
  leafColor: string;
}) {
  const leaves = useMemo(
    () => [
      { pos: [0.04, 0.05, 0.03], rot: [0.2, 0.3, 0.1] },
      { pos: [0.06, 0.01, -0.04], rot: [-0.2, 0.6, 0.3] },
      { pos: [0.08, -0.04, 0.06], rot: [0.4, 0.2, -0.2] },
      { pos: [0.09, -0.1, 0.02], rot: [0.6, 0.5, 0.2] },
    ],
    []
  );

  return (
    <group position={position}>
      <mesh position={[0, 0.045, 0]}>
        <cylinderGeometry args={[0.075, 0.058, 0.09, 14]} />
        <meshStandardMaterial color="#1A241E" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.11, 0]}>
        <dodecahedronGeometry args={[0.085, 0]} />
        <meshStandardMaterial color={leafColor} roughness={0.72} />
      </mesh>
      {leaves.map((leaf, i) => (
        <mesh
          key={i}
          position={leaf.pos as [number, number, number]}
          rotation={leaf.rot as [number, number, number]}
        >
          <boxGeometry args={[0.055, 0.01, 0.075]} />
          <meshStandardMaterial color={leafColor} roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

export function HeroWorkspaceScene({
  scrollProgressRef,
  isMobile,
  prefersReducedMotion,
  theme,
  exploreMode,
  resetSignal,
  onObjectInteract,
}: HeroWorkspaceSceneProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const isDraggingRef = useRef(false);
  const lampSpotRef = useRef<THREE.SpotLight>(null);
  const [lampOn, setLampOn] = useState(true);
  const hoveredObjRef = useRef<string | null>(null);
  const poster0MatRef = useRef<THREE.MeshStandardMaterial>(null);
  const poster1MatRef = useRef<THREE.MeshStandardMaterial>(null);
  const displayLeftMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const displayRightMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const lampMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const isDark = theme === "dark";
  const accentColor = isDark ? "#65FF4F" : "#C45730";

  const textures = useMemo(() => {
    const posterMap: Record<string, THREE.CanvasTexture> = {};
    PORTFOLIO_CONFIG.studioWall.posters.forEach((p) => {
      posterMap[p.id] = createPosterTexture(p, theme);
    });
    return {
      posters: posterMap,
      checklist: createChecklistTexture(
        PORTFOLIO_CONFIG.studioWall.checklist,
        theme
      ),
      primaryScreen: createStudioScreenTexture("primary", theme),
      secondaryScreen: createStudioScreenTexture("secondary", theme),
      backPlate: createBackPlateTexture(theme),
      artCenter: createGalleryArtworkTexture("center-scifi", theme),
      artLeft: createGalleryArtworkTexture("side-left", theme),
      artRight: createGalleryArtworkTexture("side-right", theme),
      rightShowcase: createGalleryArtworkTexture("right-showcase", theme),
    };
  }, [theme]);

  useEffect(() => {
    return () => {
      Object.values(textures.posters).forEach((t) => t.dispose());
      textures.checklist.dispose();
      textures.primaryScreen.texture.dispose();
      textures.secondaryScreen.texture.dispose();
      textures.backPlate.texture.dispose();
      textures.artCenter.dispose();
      textures.artLeft.dispose();
      textures.artRight.dispose();
      textures.rightShowcase.dispose();
    };
  }, [textures]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    if (exploreMode) {
      const prevDamping = controls.enableDamping;
      controls.enableDamping = false;
      controls.object.position.copy(DEFAULT_CAM_POS);
      controls.target.copy(EXPLORE_CENTER);
      controls.update();
      controls.enableDamping = prevDamping;
    }
  }, [exploreMode, resetSignal]);

  const { invalidate } = useThree();
  const frameAcc = useRef(0);
  const screenToggleRef = useRef(false);
  const targetCam = useMemo(() => new THREE.Vector3(), []);
  const targetLook = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    invalidate();
  }, [theme, lampOn, exploreMode, invalidate]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    if (!prefersReducedMotion) {
      frameAcc.current += delta;
      if (frameAcc.current >= 0.11) {
        frameAcc.current = 0;
        screenToggleRef.current = !screenToggleRef.current;
        if (screenToggleRef.current) {
          textures.primaryScreen.draw(t, theme);
        } else {
          textures.secondaryScreen.draw(t, theme);
        }
      }
    }

    if (!exploreMode) {
      const scroll = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);

      const px = isMobile ? 0 : state.pointer.x * 0.22;
      const py = isMobile ? 0 : state.pointer.y * 0.1;

      targetCam.set(
        THREE.MathUtils.lerp(0.55, -0.06, scroll) + px,
        THREE.MathUtils.lerp(0.88, 0.56, scroll) + py,
        THREE.MathUtils.lerp(isMobile ? 3.45 : 2.75, 0.15, scroll)
      );

      targetLook.set(
        THREE.MathUtils.lerp(-0.04, 0.02, scroll),
        THREE.MathUtils.lerp(0.34, 0.24, scroll),
        THREE.MathUtils.lerp(-2.0, -2.55, scroll)
      );

      state.camera.position.lerp(targetCam, 0.06);
      state.camera.lookAt(targetLook);
    }

    if (lampSpotRef.current) {
      lampSpotRef.current.intensity = THREE.MathUtils.lerp(
        lampSpotRef.current.intensity,
        lampOn ? (isDark ? 4.8 : 2.6) : 0,
        0.12
      );
    }
  });

  // Architectural Palette: Doom-Noir Green & Graphite Dark vs Warm Plaster & Terracotta Light
  const wallBackColor = isDark ? "#0F1612" : "#DCCFBE";
  const wallSideColor = isDark ? "#0D1410" : "#C97856";
  const wallRightColor = isDark ? "#111A15" : "#D49B7E";
  const ceilingColor = isDark ? "#0D1410" : "#F3ECE1";
  const floorColor = isDark ? "#0B110E" : "#DDD0BC";
  const rugColor = isDark ? "#14221A" : "#5B6A58";
  const rugAccentColor = isDark ? "#1D3326" : "#7C8C78";
  const deskSurface = isDark ? "#101813" : "#9E7452";
  const metalColor = isDark ? "#1A231E" : "#322A25";
  const chromeColor = isDark ? "#849A8E" : "#5C544E";
  const chairLeather = isDark ? "#0E1511" : "#B58D6B";
  const consoleColor = isDark ? "#121C16" : "#C9B9A4";
  const leafColor = isDark ? "#1E5631" : "#3E6B48";
  const ledCyan = isDark ? "#65FF4F" : "#FFE4B5";
  const ledBlue = isDark ? "#10B981" : "#C45730";
  const beanbagColor = isDark ? "#183B28" : "#B56A48";
  const roomBg = isDark ? "#090D0B" : "#E7DCCB";

  const sharedMats = useMemo(
    () => ({
      ledCyanMat: new THREE.MeshBasicMaterial({ color: ledCyan }),
      accentBasicMat: new THREE.MeshBasicMaterial({ color: accentColor }),
      seamMat: new THREE.MeshStandardMaterial({
        color: metalColor,
        roughness: 0.6,
      }),
      chairMat: new THREE.MeshStandardMaterial({
        color: chairLeather,
        roughness: 0.62,
      }),
      chromeMat: new THREE.MeshStandardMaterial({
        color: chromeColor,
        metalness: 0.8,
        roughness: 0.24,
      }),
      darkMetalMat: new THREE.MeshStandardMaterial({
        color: metalColor,
        metalness: 0.72,
        roughness: 0.3,
      }),
    }),
    [ledCyan, accentColor, metalColor, chairLeather, chromeColor]
  );

  useEffect(() => {
    return () => {
      Object.values(sharedMats).forEach((m) => m.dispose());
    };
  }, [sharedMats]);

  const applyHover = useCallback(
    (nextId: string | null) => {
      if (hoveredObjRef.current === nextId) return;
      hoveredObjRef.current = nextId;

      const poster0Id = PORTFOLIO_CONFIG.studioWall.posters[0]?.id;
      const poster1Id = PORTFOLIO_CONFIG.studioWall.posters[1]?.id;

      const setMat = (
        mat: THREE.MeshStandardMaterial | null,
        active: boolean,
        intensity: number
      ) => {
        if (!mat) return;
        mat.emissive.set(active ? accentColor : "#000000");
        mat.emissiveIntensity = active ? intensity : 0;
      };

      setMat(poster0MatRef.current, Boolean(poster0Id && nextId === poster0Id), 0.25);
      setMat(poster1MatRef.current, Boolean(poster1Id && nextId === poster1Id), 0.25);
      setMat(displayLeftMatRef.current, nextId === "display", 0.25);
      setMat(displayRightMatRef.current, nextId === "display", 0.25);
      setMat(lampMatRef.current, nextId === "lamp", 0.35);

      document.body.style.cursor = nextId ? "pointer" : "";
      invalidate();
    },
    [accentColor, invalidate]
  );

  const handleOrbitDragStart = useCallback(() => {
    applyHover(null);
  }, [applyHover]);

  useEffect(() => {
    return () => {
      document.body.style.cursor = "";
    };
  }, []);

  return (
    <>
      <color attach="background" args={[roomBg]} />
      <fog attach="fog" args={[roomBg, 8.5, 22]} />

      {/* Realistic Architectural Lighting Rig: Cove Spill + Screen Bounce + Warm Lamp */}
      <hemisphereLight
        args={[
          isDark ? "#D1FAE5" : "#FFF8EE",
          isDark ? "#0D1510" : "#C7B299",
          isDark ? 1.05 : 1.35,
        ]}
      />

      {/* Overhead Cove Ambient Fill */}
      <pointLight
        position={[0, 2.55, -0.5]}
        intensity={isDark ? 2.6 : 1.65}
        distance={13}
        color={isDark ? "#D9F99D" : "#FFF6E8"}
      />

      {/* Directional Key From Upper Cove */}
      <directionalLight
        position={[2.2, 3.6, 2.2]}
        intensity={isDark ? 1.35 : 1.9}
        color={isDark ? "#ECF2EE" : "#FFF3DE"}
        castShadow={!isMobile}
      />

      {/* Soft Left Wall Console Emerald Wash */}
      <pointLight
        position={[-3.15, 1.35, -1.0]}
        intensity={isDark ? 3.1 : 1.4}
        distance={5.5}
        color={isDark ? "#10B981" : "#FFC278"}
      />

      {/* Back Shelving Rack Mint Display Light */}
      <pointLight
        position={[2.0, 1.25, -2.55]}
        intensity={isDark ? 2.3 : 1.1}
        distance={4.2}
        color={isDark ? "#A7F3D0" : "#FFF0D8"}
      />

      {/* Monitor Soft Lime-Emerald Spill Over Desk & Chair */}
      <pointLight
        position={[0, 0.32, -2.0]}
        intensity={isDark ? 2.0 : 0.6}
        distance={4.5}
        color={isDark ? "#34D399" : "#FCD34D"}
      />

      {/* Toggleable Practical Task Lamp Pool */}
      <spotLight
        ref={lampSpotRef}
        position={[-1.25, 0.85, -2.0]}
        angle={0.68}
        penumbra={0.85}
        intensity={lampOn ? (isDark ? 4.8 : 2.6) : 0}
        color="#FFE4B5"
        castShadow={!isMobile}
      />

      {exploreMode && (
        <RoomOrbitControls
          controlsRef={controlsRef}
          isDraggingRef={isDraggingRef}
          onDragStart={handleOrbitDragStart}
          target={EXPLORE_CENTER}
        />
      )}

      <group>
        {/* Floor + Geometric Patterned Rug */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -1.0, 0.4]}
          receiveShadow
        >
          <planeGeometry args={[12, 12]} />
          <meshStandardMaterial
            color={floorColor}
            roughness={isDark ? 0.38 : 0.7}
            metalness={isDark ? 0.28 : 0.05}
          />
        </mesh>

        {/* Woven Studio Rug with Diagonal Architectural Accent Strip */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0.05, -0.992, -0.65]}
          receiveShadow
        >
          <planeGeometry args={[4.4, 3.3]} />
          <meshStandardMaterial color={rugColor} roughness={0.94} />
        </mesh>
        <mesh
          rotation={[-Math.PI / 2, 0, 0.42]}
          position={[-0.25, -0.989, -0.5]}
          receiveShadow
        >
          <planeGeometry args={[1.45, 3.2]} />
          <meshStandardMaterial color={rugAccentColor} roughness={0.95} />
        </mesh>

        {/* Architectural Drop-Ceiling & Perimeter Recessed LED Coves (All 4 Edges) */}
        <group position={[0, 2.95, 0.5]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[12, 12]} />
            <meshStandardMaterial color={ceilingColor} roughness={0.85} />
          </mesh>
          {/* Floating Central Tray Creating Recessed Cove Reveal */}
          <mesh position={[0, -0.06, 0]}>
            <boxGeometry args={[7.4, 0.08, 7.2]} />
            <meshStandardMaterial color={ceilingColor} roughness={0.8} />
          </mesh>
          {/* Continuous Perimeter LED Light Strips */}
          <mesh position={[0, -0.02, -3.72]} material={sharedMats.ledCyanMat}>
            <boxGeometry args={[7.8, 0.025, 0.04]} />
          </mesh>
          <mesh position={[0, -0.02, 3.72]} material={sharedMats.ledCyanMat}>
            <boxGeometry args={[7.8, 0.025, 0.04]} />
          </mesh>
          <mesh position={[-3.82, -0.02, 0]} material={sharedMats.ledCyanMat}>
            <boxGeometry args={[0.04, 0.025, 7.5]} />
          </mesh>
          <mesh position={[3.82, -0.02, 0]} material={sharedMats.ledCyanMat}>
            <boxGeometry args={[0.04, 0.025, 7.5]} />
          </mesh>
        </group>

        {/* BACK ARCHITECTURAL STUDIO WALL (z = -3.6) */}
        <group position={[0, 1.0, -3.6]}>
          <mesh receiveShadow>
            <planeGeometry args={[9.2, 4.2]} />
            <meshStandardMaterial color={wallBackColor} roughness={0.84} />
          </mesh>

          {/* Subtle Vertical Architectural Acoustic Panel Seams */}
          {[-3.0, -1.6, 0, 1.6, 3.0].map((sx, idx) => (
            <mesh key={`seam-${idx}`} position={[sx, 0, 0.012]} material={sharedMats.seamMat}>
              <boxGeometry args={[0.018, 4.0, 0.015]} />
            </mesh>
          ))}

          {/* Centered Wall Art Triptych Above Monitors (Matching Reference Gallery Wall) */}
          <group position={[-0.25, 0.38, 0.03]}>
            {/* Main Center Wide Sci-Fi Piece */}
            <mesh position={[0, 0.06, 0]}>
              <boxGeometry args={[1.28, 0.86, 0.035]} />
              <meshStandardMaterial color={metalColor} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.06, 0.022]}>
              <planeGeometry args={[1.2, 0.78]} />
              <meshBasicMaterial map={textures.artCenter} />
            </mesh>

            {/* Left Flanking Print */}
            <mesh position={[-0.98, 0.0, 0]}>
              <boxGeometry args={[0.5, 0.7, 0.035]} />
              <meshStandardMaterial color={metalColor} roughness={0.4} />
            </mesh>
            <mesh position={[-0.98, 0.0, 0.022]}>
              <planeGeometry args={[0.44, 0.64]} />
              <meshBasicMaterial map={textures.artLeft} />
            </mesh>

            {/* Right Flanking Print */}
            <mesh position={[0.98, 0.0, 0]}>
              <boxGeometry args={[0.5, 0.7, 0.035]} />
              <meshStandardMaterial color={metalColor} roughness={0.4} />
            </mesh>
            <mesh position={[0.98, 0.0, 0.022]}>
              <planeGeometry args={[0.44, 0.64]} />
              <meshBasicMaterial map={textures.artRight} />
            </mesh>
          </group>

          {/* Architectural Backlit Glass & Steel Display Shelf Tower (Right Back Corner) */}
          <group position={[2.2, -0.05, 0.28]}>
            {/* Brushed Steel Vertical Frame Uprights */}
            {[-0.56, 0.56].map((fx, fi) =>
              [-0.2, 0.2].map((fz, fzi) => (
                <mesh key={`sf-${fi}-${fzi}`} position={[fx, 0.25, fz]}>
                  <boxGeometry args={[0.03, 2.05, 0.03]} />
                  <meshStandardMaterial
                    color={metalColor}
                    metalness={0.7}
                    roughness={0.3}
                  />
                </mesh>
              ))
            )}

            {/* 3 Smoked Glass Shelves with Concealed Green LED Trim */}
            {[-0.25, 0.36, 0.96].map((sy, idx) => (
              <group key={`shelf-tier-${idx}`} position={[0, sy, 0]}>
                <mesh>
                  <boxGeometry args={[1.14, 0.026, 0.42]} />
                  <meshStandardMaterial
                    color={isDark ? "#132219" : "#D6CBB9"}
                    metalness={0.35}
                    roughness={0.25}
                  />
                </mesh>
                <mesh position={[0, -0.016, -0.18]}>
                  <boxGeometry args={[1.08, 0.012, 0.02]} />
                  <meshBasicMaterial color={ledCyan} />
                </mesh>
              </group>
            ))}

            {/* Hardware Objects / Tech Collectibles / Volumes on Illuminated Shelves */}
            <mesh position={[-0.28, 1.04, 0.02]}>
              <boxGeometry args={[0.32, 0.12, 0.2]} />
              <meshStandardMaterial color={metalColor} metalness={0.65} roughness={0.3} />
            </mesh>
            <mesh position={[0.26, 1.06, 0]}>
              <octahedronGeometry args={[0.095, 0]} />
              <meshStandardMaterial color={chromeColor} metalness={0.8} roughness={0.2} />
            </mesh>
            <mesh position={[-0.18, 0.44, 0]}>
              <boxGeometry args={[0.36, 0.12, 0.22]} />
              <meshStandardMaterial color={metalColor} metalness={0.6} roughness={0.35} />
            </mesh>
            <mesh position={[0.25, 0.43, 0]}>
              <cylinderGeometry args={[0.07, 0.08, 0.12, 16]} />
              <meshStandardMaterial color={accentColor} metalness={0.5} roughness={0.35} />
            </mesh>

            {/* Interactive Shelf Books (Middle Tier) */}
            <InteractiveRoomGroup
              id="books"
              title="DESK & STUDIO LIBRARY"
              detail={PORTFOLIO_CONFIG.studioWall.deskBooks.join(" · ")}
              position={[0.22, -0.2, 0.04]}
              isDraggingRef={isDraggingRef}
              hoveredObjRef={hoveredObjRef}
              onApplyHover={applyHover}
              onObjectInteract={onObjectInteract}
            >
              {PORTFOLIO_CONFIG.studioWall.deskBooks.map((book, idx) => (
                <mesh
                  key={book}
                  position={[0, idx * 0.04, 0]}
                  rotation={[0, (idx % 2 === 0 ? 1 : -1) * 0.05, 0]}
                >
                  <boxGeometry args={[0.32, 0.036, 0.22]} />
                  <meshStandardMaterial
                    color={
                      idx % 2 === 0
                        ? isDark
                          ? "#16291E"
                          : "#546B56"
                        : isDark
                          ? "#20392A"
                          : "#8C6D56"
                    }
                    roughness={0.62}
                  />
                </mesh>
              ))}
            </InteractiveRoomGroup>

            {/* Lower Matte Graphite Cabinet */}
            <mesh position={[0, -1.3, 0]}>
              <boxGeometry args={[1.08, 0.64, 0.44]} />
              <meshStandardMaterial color={consoleColor} roughness={0.68} />
            </mesh>
          </group>
        </group>

        {/* LEFT STUDIO WALL (x = -4.2) — Floating Console Credenza + Illuminated Posters */}
        <group position={[-4.2, 1.0, 0.4]}>
          <mesh rotation={[0, Math.PI / 2, 0]} receiveShadow>
            <planeGeometry args={[9.2, 4.2]} />
            <meshStandardMaterial color={wallSideColor} roughness={0.86} />
          </mesh>

          {/* Fluted Acoustic Rib Trim (Instanced 16 -> 1 draw call) */}
          <InstancedRibs color={metalColor} roughness={0.7} />

          {/* Sleek Edge-Lit Floating Media Console Credenza */}
          <group position={[0.32, -1.52, -1.25]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.56, 0.48, 2.75]} />
              <meshStandardMaterial color={consoleColor} roughness={0.48} />
            </mesh>
            {/* Signature LED Accent Strip Under Console Lip */}
            <mesh position={[0.285, 0.22, 0]}>
              <boxGeometry args={[0.015, 0.022, 2.72]} />
              <meshBasicMaterial color={ledCyan} />
            </mesh>
            {/* Studio Amplifier Deck + Controller Prop on Credenza */}
            <mesh position={[0.04, 0.29, -0.45]}>
              <boxGeometry args={[0.34, 0.09, 0.52]} />
              <meshStandardMaterial color={metalColor} metalness={0.65} roughness={0.32} />
            </mesh>
            <mesh position={[0.08, 0.3, 0.45]} rotation={[0, 0.3, 0]}>
              <torusGeometry args={[0.085, 0.03, 10, 20]} />
              <meshStandardMaterial color={metalColor} roughness={0.4} />
            </mesh>
          </group>

          {/* Configurable Framed Wall Posters */}
          {PORTFOLIO_CONFIG.studioWall.posters[0] && (
            <InteractiveRoomGroup
              id={PORTFOLIO_CONFIG.studioWall.posters[0].id}
              title={PORTFOLIO_CONFIG.studioWall.posters[0].title}
              detail={PORTFOLIO_CONFIG.studioWall.posters[0].subtitle}
              position={[0.05, 0.25, -2.1]}
              rotation={[0, Math.PI / 2, 0]}
              isDraggingRef={isDraggingRef}
              hoveredObjRef={hoveredObjRef}
              onApplyHover={applyHover}
              onObjectInteract={onObjectInteract}
            >
              <mesh>
                <boxGeometry args={[0.96, 1.24, 0.04]} />
                <meshStandardMaterial
                  ref={poster0MatRef}
                  color={metalColor}
                />
              </mesh>
              <mesh position={[0, 0, 0.025]}>
                <planeGeometry args={[0.88, 1.16]} />
                <meshBasicMaterial
                  map={textures.posters[PORTFOLIO_CONFIG.studioWall.posters[0].id]}
                />
              </mesh>
            </InteractiveRoomGroup>
          )}

          {PORTFOLIO_CONFIG.studioWall.posters[1] && (
            <InteractiveRoomGroup
              id={PORTFOLIO_CONFIG.studioWall.posters[1].id}
              title={PORTFOLIO_CONFIG.studioWall.posters[1].title}
              detail={PORTFOLIO_CONFIG.studioWall.posters[1].subtitle}
              position={[0.05, 0.18, -0.95]}
              rotation={[0, Math.PI / 2, 0]}
              isDraggingRef={isDraggingRef}
              hoveredObjRef={hoveredObjRef}
              onApplyHover={applyHover}
              onObjectInteract={onObjectInteract}
            >
              <mesh>
                <boxGeometry args={[0.84, 1.1, 0.04]} />
                <meshStandardMaterial
                  ref={poster1MatRef}
                  color={metalColor}
                />
              </mesh>
              <mesh position={[0, 0, 0.025]}>
                <planeGeometry args={[0.76, 1.02]} />
                <meshBasicMaterial
                  map={textures.posters[PORTFOLIO_CONFIG.studioWall.posters[1].id]}
                />
              </mesh>
            </InteractiveRoomGroup>
          )}

          {/* Daily Checklist Board on Left Front Wall */}
          <InteractiveRoomGroup
            id="memo-board"
            title="DAILY COMPILER CHECKLIST"
            detail="Learn · Build · Grow · Freedom — editable in portfolio.ts"
            position={[0.05, -0.58, -0.1]}
            rotation={[0, Math.PI / 2, 0]}
            isDraggingRef={isDraggingRef}
            hoveredObjRef={hoveredObjRef}
            onApplyHover={applyHover}
            onObjectInteract={onObjectInteract}
          >
            <mesh>
              <boxGeometry args={[0.76, 0.68, 0.02]} />
              <meshStandardMaterial color={metalColor} roughness={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.015]}>
              <planeGeometry args={[0.68, 0.6]} />
              <meshBasicMaterial map={textures.checklist} />
            </mesh>
          </InteractiveRoomGroup>
        </group>

        {/* RIGHT ARCHITECTURAL WALL (x = +4.2) — Panoramic Backlit Studio Showcase Frame */}
        <group position={[4.2, 1.0, 0.4]}>
          <mesh rotation={[0, -Math.PI / 2, 0]} receiveShadow>
            <planeGeometry args={[9.2, 4.2]} />
            <meshStandardMaterial color={wallRightColor} roughness={0.84} />
          </mesh>

          <group position={[-0.06, 0.05, -0.65]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh>
              <boxGeometry args={[2.55, 1.56, 0.05]} />
              <meshStandardMaterial color={metalColor} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0, 0.03]}>
              <planeGeometry args={[2.42, 1.44]} />
              <meshBasicMaterial map={textures.rightShowcase} />
            </mesh>
            <mesh position={[0, 0.8, -0.02]}>
              <boxGeometry args={[2.58, 0.018, 0.025]} />
              <meshBasicMaterial color={ledCyan} />
            </mesh>
          </group>
        </group>

        {/* Foreground Deep Forest-Green Lounge Beanbag */}
        <group position={[2.25, -0.74, 0.35]}>
          <mesh scale={[1.1, 0.72, 1.05]} castShadow receiveShadow>
            <dodecahedronGeometry args={[0.52, 2]} />
            <meshStandardMaterial color={beanbagColor} roughness={0.88} />
          </mesh>
          <mesh position={[0.04, 0.25, 0.14]} scale={[0.75, 0.45, 0.72]}>
            <sphereGeometry args={[0.38, 16, 12]} />
            <meshStandardMaterial color={beanbagColor} roughness={0.86} />
          </mesh>
        </group>

        {/* REAR GALLERY WALL (z = +4.6) for clean 360° Explore Mode */}
        <group position={[0, 1.0, 4.6]}>
          <mesh rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[9.2, 4.2]} />
            <meshStandardMaterial color={wallSideColor} roughness={0.82} />
          </mesh>
          {/* Acoustic Seams on Rear Wall */}
          {[-2.8, -1.4, 1.4, 2.8].map((rx, ri) => (
            <mesh key={`rear-seam-${ri}`} position={[rx, 0, -0.012]}>
              <boxGeometry args={[0.018, 4.0, 0.015]} />
              <meshStandardMaterial color={metalColor} roughness={0.6} />
            </mesh>
          ))}
          <mesh position={[0, 0.2, -0.04]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[2.2, 0.82]} />
            <meshBasicMaterial map={textures.backPlate.texture} />
          </mesh>
        </group>

        {/* CENTERPIECE DEVELOPER WORKSTATION DESK (z = -2.25) */}
        <group position={[-0.18, -0.26, -2.25]}>
          {/* Satin Desk Surface + Crisp Green Edge-Lit Trim Contour */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[3.05, 0.06, 0.98]} />
            <meshStandardMaterial
              color={deskSurface}
              roughness={0.44}
              metalness={0.14}
            />
          </mesh>
          {/* Thin Edge LED Trim Strip Along Desk Front & Sides */}
          <mesh position={[0, 0.0, 0.495]}>
            <boxGeometry args={[3.04, 0.018, 0.012]} />
            <meshBasicMaterial color={ledCyan} />
          </mesh>
          <mesh position={[-1.53, -0.37, 0]}>
            <boxGeometry args={[0.06, 0.72, 0.86]} />
            <meshStandardMaterial
              color={metalColor}
              metalness={0.68}
              roughness={0.3}
            />
          </mesh>
          <mesh position={[1.53, -0.37, 0]}>
            <boxGeometry args={[0.06, 0.72, 0.86]} />
            <meshStandardMaterial
              color={metalColor}
              metalness={0.68}
              roughness={0.3}
            />
          </mesh>

          {/* Under-Desk Mini-ITX PC Workstation Chassis */}
          <mesh position={[-1.12, -0.5, 0.05]} castShadow>
            <boxGeometry args={[0.42, 0.46, 0.56]} />
            <meshStandardMaterial color={metalColor} metalness={0.6} roughness={0.38} />
          </mesh>
          <mesh position={[-1.12, -0.35, 0.335]}>
            <boxGeometry args={[0.16, 0.014, 0.01]} />
            <meshBasicMaterial color={ledBlue} />
          </mesh>

          {/* Extended Desk Mat, Mechanical Keyboard & Mouse */}
          <mesh position={[0, 0.034, 0.16]}>
            <boxGeometry args={[1.4, 0.008, 0.42]} />
            <meshStandardMaterial
              color={isDark ? "#14221A" : "#546B56"}
              roughness={0.92}
            />
          </mesh>
          <mesh position={[-0.14, 0.048, 0.18]}>
            <boxGeometry args={[0.52, 0.02, 0.16]} />
            <meshStandardMaterial color={metalColor} roughness={0.35} metalness={0.55} />
          </mesh>
          <mesh position={[-0.14, 0.06, 0.18]}>
            <boxGeometry args={[0.48, 0.008, 0.12]} />
            <meshStandardMaterial
              color={isDark ? "#172A1F" : "#F5EFE4"}
              emissive={accentColor}
              emissiveIntensity={isDark ? 0.38 : 0.05}
            />
          </mesh>
          <mesh position={[0.28, 0.048, 0.18]}>
            <capsuleGeometry args={[0.026, 0.044, 6, 12]} />
            <meshStandardMaterial color={isDark ? "#8AA896" : "#F5EFE4"} roughness={0.35} />
          </mesh>

          {/* Dual Widescreen Angled Displays (Matching Reference Workstation) */}
          <InteractiveRoomGroup
            id="display"
            title="DUAL WORKSTATION DISPLAYS"
            detail="Live TypeScript AST, shader pipelines, and distributed system telemetry."
            isDraggingRef={isDraggingRef}
            hoveredObjRef={hoveredObjRef}
            onApplyHover={applyHover}
            onObjectInteract={onObjectInteract}
          >
            {/* Left Primary Display */}
            <group position={[-0.64, 0.46, -0.22]} rotation={[0, 0.08, 0]}>
              <mesh position={[0, -0.26, -0.04]}>
                <cylinderGeometry args={[0.025, 0.042, 0.4, 12]} />
                <meshStandardMaterial color={metalColor} metalness={0.75} roughness={0.28} />
              </mesh>
              <mesh castShadow>
                <boxGeometry args={[1.22, 0.62, 0.036]} />
                <meshStandardMaterial
                  ref={displayLeftMatRef}
                  color={metalColor}
                  metalness={0.65}
                  roughness={0.28}
                />
              </mesh>
              <mesh position={[0, 0, 0.022]}>
                <planeGeometry args={[1.16, 0.56]} />
                <meshBasicMaterial map={textures.primaryScreen.texture} />
              </mesh>
            </group>

            {/* Right Secondary Display */}
            <group position={[0.64, 0.46, -0.22]} rotation={[0, -0.08, 0]}>
              <mesh position={[0, -0.26, -0.04]}>
                <cylinderGeometry args={[0.025, 0.042, 0.4, 12]} />
                <meshStandardMaterial color={metalColor} metalness={0.75} roughness={0.28} />
              </mesh>
              <mesh castShadow>
                <boxGeometry args={[1.22, 0.62, 0.036]} />
                <meshStandardMaterial
                  ref={displayRightMatRef}
                  color={metalColor}
                  metalness={0.65}
                  roughness={0.28}
                />
              </mesh>
              <mesh position={[0, 0, 0.022]}>
                <planeGeometry args={[1.16, 0.56]} />
                <meshBasicMaterial map={textures.secondaryScreen.texture} />
              </mesh>
            </group>
          </InteractiveRoomGroup>

          {/* Toggleable Architect's Task Lamp */}
          <InteractiveRoomGroup
            id="lamp"
            title={lampOn ? "TASK LAMP — ON" : "TASK LAMP — OFF"}
            detail="Click anytime to toggle practical desk lighting."
            position={[-1.32, 0.032, 0.02]}
            isDraggingRef={isDraggingRef}
            hoveredObjRef={hoveredObjRef}
            onApplyHover={applyHover}
            onObjectInteract={onObjectInteract}
            onClickExtra={() => setLampOn((prev) => !prev)}
          >
            <mesh>
              <cylinderGeometry args={[0.075, 0.085, 0.024, 16]} />
              <meshStandardMaterial color={metalColor} metalness={0.78} roughness={0.26} />
            </mesh>
            <mesh position={[0, 0.24, 0]} rotation={[0, 0, -0.2]}>
              <cylinderGeometry args={[0.012, 0.012, 0.48, 8]} />
              <meshStandardMaterial color={metalColor} metalness={0.78} />
            </mesh>
            <mesh position={[0.13, 0.48, 0]} rotation={[0, 0, 0.72]}>
              <cylinderGeometry args={[0.011, 0.011, 0.32, 8]} />
              <meshStandardMaterial color={metalColor} metalness={0.78} />
            </mesh>
            <mesh position={[0.23, 0.5, 0]} rotation={[0, 0, -0.6]}>
              <coneGeometry args={[0.08, 0.13, 16, 1, true]} />
              <meshStandardMaterial
                ref={lampMatRef}
                color={metalColor}
                metalness={0.65}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh position={[0.23, 0.46, 0]}>
              <sphereGeometry args={[0.028, 12, 12]} />
              <meshBasicMaterial color={lampOn ? "#FFE4B5" : "#3D4C43"} />
            </mesh>
          </InteractiveRoomGroup>

          {/* Compact Desk Mug & Botanical Planter */}
          <mesh position={[0.68, 0.08, 0.22]}>
            <cylinderGeometry args={[0.044, 0.04, 0.1, 16]} />
            <meshStandardMaterial color={metalColor} roughness={0.35} />
          </mesh>
          <TrailingIvyPlant position={[1.34, 0.03, -0.06]} leafColor={leafColor} />
        </group>

        {/* SCULPTED FUTURISTIC ERGONOMIC DEVELOPER CHAIR */}
        <group position={[0.14, -0.58, -1.2]} rotation={[0, 0.36, 0]}>
          {/* Hydraulic Column */}
          <mesh position={[0, -0.22, 0]} material={sharedMats.chromeMat}>
            <cylinderGeometry args={[0.03, 0.036, 0.34, 12]} />
          </mesh>
          {/* 5-Spoke Brushed Metallic Star Base */}
          {[0, 1, 2, 3, 4].map((spoke) => (
            <group key={`spoke-${spoke}`} rotation={[0, (spoke * Math.PI * 2) / 5, 0]}>
              <mesh position={[0.17, -0.38, 0]} material={sharedMats.chromeMat}>
                <boxGeometry args={[0.34, 0.026, 0.04]} />
              </mesh>
              <mesh position={[0.32, -0.41, 0]} material={sharedMats.seamMat}>
                <cylinderGeometry args={[0.024, 0.024, 0.024, 10]} />
              </mesh>
            </group>
          ))}

          {/* Contoured Bolster Seat Pan */}
          <mesh position={[0, -0.02, -0.06]} castShadow material={sharedMats.chairMat}>
            <boxGeometry args={[0.54, 0.075, 0.5]} />
          </mesh>
          {/* Side Seat Bolsters */}
          {[-0.25, 0.25].map((sx, si) => (
            <mesh key={`sb-${si}`} position={[sx, 0.015, -0.06]} rotation={[0, 0, sx < 0 ? 0.25 : -0.25]} material={sharedMats.chairMat}>
              <boxGeometry args={[0.07, 0.06, 0.46]} />
            </mesh>
          ))}

          {/* Tall Ergonomic Backrest Spine + Bolstered Wings */}
          <group position={[0, 0.4, 0.16]} rotation={[-0.12, 0, 0]}>
            <mesh castShadow material={sharedMats.chairMat}>
              <boxGeometry args={[0.42, 0.68, 0.055]} />
            </mesh>
            {/* Left & Right Contoured Side Wings */}
            <mesh position={[-0.23, 0, -0.03]} rotation={[0, 0.34, 0]} castShadow material={sharedMats.chairMat}>
              <boxGeometry args={[0.11, 0.64, 0.048]} />
            </mesh>
            <mesh position={[0.23, 0, -0.03]} rotation={[0, -0.34, 0]} castShadow material={sharedMats.chairMat}>
              <boxGeometry args={[0.11, 0.64, 0.048]} />
            </mesh>
            {/* Subtle Lime-Green Illuminated Rear Spine Pip */}
            <mesh position={[0, -0.1, 0.032]} material={sharedMats.accentBasicMat}>
              <boxGeometry args={[0.016, 0.38, 0.008]} />
            </mesh>
            {/* Contoured Headrest + Green Chevron */}
            <mesh position={[0, 0.4, -0.02]} rotation={[0.14, 0, 0]} material={sharedMats.chairMat}>
              <boxGeometry args={[0.24, 0.16, 0.055]} />
            </mesh>
            <mesh position={[0, 0.41, 0.012]} rotation={[0.14, 0, 0]} material={sharedMats.accentBasicMat}>
              <boxGeometry args={[0.09, 0.02, 0.008]} />
            </mesh>
          </group>

          {/* Ergonomic T-Armrests */}
          {[-0.31, 0.31].map((ax, ai) => (
            <group key={`arm-${ai}`} position={[ax, 0.12, -0.04]}>
              <mesh position={[0, -0.08, 0]} material={sharedMats.darkMetalMat}>
                <boxGeometry args={[0.035, 0.16, 0.04]} />
              </mesh>
              <mesh position={[0, 0.02, 0]} material={sharedMats.seamMat}>
                <boxGeometry args={[0.065, 0.026, 0.28]} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </>
  );
}
