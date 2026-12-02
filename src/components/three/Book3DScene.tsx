"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { ThemeMode } from "@/components/providers/ThemeProvider";
import {
  CHAPTER_SCHEDULES,
  evaluateBookChoreography,
} from "@/lib/bookChoreography";
import {
  BookPageMesh,
  PAGE_HEIGHT,
  PAGE_WIDTH,
  SharedBookWorldState,
} from "./BookPageMesh";
import {
  BookHitRegion,
  createBookTextureSet,
  PAGE_TEX_H,
  PAGE_TEX_W,
} from "./bookPageTextures";

export type BookInteractAction = BookHitRegion["action"];

interface Book3DSceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
  theme: ThemeMode;
  isMobile: boolean;
  prefersReducedMotion: boolean;
  selectedSkillId: string;
  activeExpIndex: number;
  onAction: (action: BookInteractAction) => void;
  onHoverRegionChange: (label: string | null) => void;
}

const TOTAL_SHEETS = 6;

function createPageEdgeStripesTexture(theme: ThemeMode) {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const isDark = theme === "dark";
    ctx.fillStyle = isDark ? "#0D1510" : "#E5D9C6";
    ctx.fillRect(0, 0, 64, 128);
    for (let x = 2; x < 64; x += 5) {
      ctx.fillStyle = isDark
        ? "rgba(101, 255, 79, 0.16)"
        : "rgba(196, 87, 48, 0.14)";
      ctx.fillRect(x, 0, 1, 128);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

interface BookChoreographerProps {
  scrollProgressRef: React.MutableRefObject<number>;
  isMobile: boolean;
  prefersReducedMotion: boolean;
  theme: ThemeMode;
  selectedSkillId: string;
  hoveredSkillRef: React.MutableRefObject<string | null>;
  textureSet: ReturnType<typeof createBookTextureSet>;
  bookRootRef: React.RefObject<THREE.Group | null>;
  frontCoverPivotRef: React.RefObject<THREE.Group | null>;
  rightStackRef: React.RefObject<THREE.Mesh | null>;
  leftStackRef: React.RefObject<THREE.Mesh | null>;
  sheetTurnsRef: React.MutableRefObject<number[]>;
  sheetEmergesRef: React.MutableRefObject<number[]>;
  worldStateRef: React.MutableRefObject<SharedBookWorldState>;
}

/**
 * Mounted BEFORE BookPageMesh siblings so it computes world transforms, damped
 * turn/emerge values, and camera frustum parameters first every frame.
 */
function BookChoreographer({
  scrollProgressRef,
  isMobile,
  prefersReducedMotion,
  theme,
  selectedSkillId,
  hoveredSkillRef,
  textureSet,
  bookRootRef,
  frontCoverPivotRef,
  rightStackRef,
  leftStackRef,
  sheetTurnsRef,
  sheetEmergesRef,
  worldStateRef,
}: BookChoreographerProps) {
  const pulseTimerRef = useRef(0);
  const scratchQuatRef = useRef({
    euler: new THREE.Euler(),
    forward: new THREE.Vector3(0, 0, -1),
  });

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const kCover = 1 - Math.exp(-11 * dt);
    const kTurn = 1 - Math.exp(-13 * dt);
    const kEmerge = 1 - Math.exp(-14 * dt);
    const kRoot = 1 - Math.exp(-10 * dt);
    const kCam = 1 - Math.exp(-9 * dt);

    const sp = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
    const neededStage =
      sp > 0.72 ? 5 : sp > 0.48 ? 3 : sp > 0.2 ? 2 : sp > 0.04 ? 1 : 0;
    textureSet.ensureUpToStage(neededStage);
    const choreo = evaluateBookChoreography(sp);

    let turnedCount = 0;
    for (let idx = 0; idx < TOTAL_SHEETS; idx++) {
      const targetT = choreo.sheetTurns[idx] ?? 0;
      const curT = sheetTurnsRef.current[idx] ?? 0;
      const nextT = THREE.MathUtils.lerp(curT, targetT, kTurn);
      sheetTurnsRef.current[idx] = nextT;
      turnedCount += nextT;

      const targetE = choreo.sheetEmerge[idx] ?? 0;
      const curE = sheetEmergesRef.current[idx] ?? 0;
      const nextE = THREE.MathUtils.lerp(curE, targetE, kEmerge);
      sheetEmergesRef.current[idx] = nextE;
    }

    const coverOpen = choreo.coverOpen;

    // Front cover swings open cleanly and drops beneath Sheet 0 stack before Sheet 0 lands left
    const firstTurn = sheetTurnsRef.current[0] ?? 0;
    const laterTurns = Math.max(0, turnedCount - firstTurn) / 4;
    if (frontCoverPivotRef.current) {
      frontCoverPivotRef.current.rotation.y = THREE.MathUtils.lerp(
        frontCoverPivotRef.current.rotation.y,
        -coverOpen * Math.PI * 0.995,
        kCover
      );
      const openCoverZ =
        THREE.MathUtils.lerp(
          -0.055,
          -0.16,
          THREE.MathUtils.smoothstep(firstTurn, 0, 0.52)
        ) -
        laterTurns * 0.055;
      frontCoverPivotRef.current.position.z = THREE.MathUtils.lerp(
        0.065,
        openCoverZ,
        coverOpen
      );
    }

    // Left / right paper block thickness stacks
    const leftRatio = THREE.MathUtils.clamp((turnedCount - 0.3) / 4.7, 0, 1);
    const leftThickness = Math.max(0.01, leftRatio * 0.068);
    const rightRatio = THREE.MathUtils.clamp(1 - turnedCount / 5, 0, 1);
    const rightThickness = Math.max(0.01, rightRatio * 0.075);

    if (leftStackRef.current) {
      leftStackRef.current.scale.z = leftThickness / 0.09;
      leftStackRef.current.position.z = -0.155;
      leftStackRef.current.visible = coverOpen > 0.85 && turnedCount > 0.35;
    }
    if (rightStackRef.current) {
      rightStackRef.current.scale.z = rightThickness / 0.09;
      rightStackRef.current.position.z = -0.155;
      rightStackRef.current.visible = turnedCount < 4.9;
    }

    // Aspect-responsive camera framing so the entire closed/open book never clips on mobile or desktop
    const aspect = state.size.width / Math.max(1, state.size.height);
    const perspCam = state.camera as THREE.PerspectiveCamera;
    const camFov = perspCam.fov || 42;
    const halfTan = Math.tan(THREE.MathUtils.degToRad(camFov) / 2);

    const targetW = THREE.MathUtils.lerp(3.15, 5.85, coverOpen);
    const zForWidth =
      targetW /
      (aspect < 0.85 ? 0.94 : 0.86) /
      (2 * halfTan * Math.max(0.35, aspect));
    const zForHeight = (4.05 / (aspect < 0.85 ? 0.72 : 0.76)) / (2 * halfTan);
    const targetCamZ = Math.max(zForHeight, zForWidth);
    const targetCamY = THREE.MathUtils.lerp(0.5, 0.28, coverOpen);

    state.camera.position.z = THREE.MathUtils.lerp(
      state.camera.position.z,
      targetCamZ,
      kCam
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      targetCamY,
      kCam
    );
    state.camera.lookAt(0, -0.05, 0);

    // Book root recedes smoothly into background depth while an emerged page takes over screen
    const recede = choreo.bookRecede;
    const bookRoot = bookRootRef.current;
    if (bookRoot) {
      const centerShiftX = THREE.MathUtils.lerp(-1.4, 0, coverOpen);
      const entranceY = THREE.MathUtils.lerp(
        -0.25,
        0.04,
        THREE.MathUtils.smoothstep(sp, 0, 0.03)
      );
      const targetBookY = THREE.MathUtils.lerp(entranceY, -0.45, recede);
      const targetBookZ = THREE.MathUtils.lerp(0, -1.8, recede);
      const targetScale = THREE.MathUtils.lerp(1.0, 0.84, recede);

      const baseRotY = THREE.MathUtils.lerp(-0.4, 0.0, coverOpen);
      const baseRotX = THREE.MathUtils.lerp(0.24, 0.14, coverOpen);

      const px =
        isMobile || prefersReducedMotion || recede > 0.6
          ? 0
          : state.pointer.x * 0.038;
      const py =
        isMobile || prefersReducedMotion || recede > 0.6
          ? 0
          : state.pointer.y * 0.024;

      bookRoot.position.x = THREE.MathUtils.lerp(
        bookRoot.position.x,
        centerShiftX,
        kRoot
      );
      bookRoot.position.y = THREE.MathUtils.lerp(
        bookRoot.position.y,
        targetBookY,
        kRoot
      );
      bookRoot.position.z = THREE.MathUtils.lerp(
        bookRoot.position.z,
        targetBookZ,
        kRoot
      );
      bookRoot.rotation.y = THREE.MathUtils.lerp(
        bookRoot.rotation.y,
        baseRotY + px,
        kRoot
      );
      bookRoot.rotation.x = THREE.MathUtils.lerp(
        bookRoot.rotation.x,
        baseRotX - py,
        kRoot
      );
      const nextScale = THREE.MathUtils.lerp(
        bookRoot.scale.x,
        targetScale,
        kRoot
      );
      bookRoot.scale.setScalar(nextScale);

      // Update SharedBookWorldState strictly after bookRoot & camera settle this frame
      const ws = worldStateRef.current;
      ws.bookPosition.copy(bookRoot.position);
      scratchQuatRef.current.euler.copy(bookRoot.rotation);
      ws.bookQuaternion.setFromEuler(scratchQuatRef.current.euler);
      ws.bookScale = nextScale;
      ws.coverOpen = coverOpen;

      let topRight = TOTAL_SHEETS - 1;
      for (let i = 0; i < TOTAL_SHEETS; i++) {
        if ((sheetTurnsRef.current[i] ?? 0) < 0.99) {
          topRight = i;
          break;
        }
      }
      let topLeft = -1;
      for (let i = TOTAL_SHEETS - 1; i >= 0; i--) {
        if ((sheetTurnsRef.current[i] ?? 0) > 0.01) {
          topLeft = i;
          break;
        }
      }
      ws.topRightIdx = topRight;
      ws.topLeftIdx = topLeft;
    }

    const ws = worldStateRef.current;
    ws.camPosition.copy(state.camera.position);
    ws.camQuaternion.copy(state.camera.quaternion);
    ws.camForward
      .set(0, 0, -1)
      .applyQuaternion(state.camera.quaternion)
      .normalize();
    ws.camFovRad = THREE.MathUtils.degToRad(camFov);
    ws.camAspect = aspect;

    // Animate Dependency Map pulse packets while Sheet 1 is visible or flying
    if (
      !prefersReducedMotion &&
      choreo.activeChapterIndex === null &&
      sp > 0.24 &&
      sp < 0.37
    ) {
      pulseTimerRef.current += delta;
      if (pulseTimerRef.current >= 0.1) {
        pulseTimerRef.current = 0;
        textureSet.updateTechPulse(
          theme,
          selectedSkillId,
          hoveredSkillRef.current,
          state.clock.getElapsedTime() * 0.7
        );
      }
    }
  });

  return null;
}

export function Book3DScene({
  scrollProgressRef,
  theme,
  isMobile,
  prefersReducedMotion,
  selectedSkillId,
  activeExpIndex,
  onAction,
  onHoverRegionChange,
}: Book3DSceneProps) {
  const { gl, invalidate } = useThree();
  const bookRootRef = useRef<THREE.Group>(null);
  const frontCoverPivotRef = useRef<THREE.Group>(null);
  const rightStackRef = useRef<THREE.Mesh>(null);
  const leftStackRef = useRef<THREE.Mesh>(null);
  const sheetTurnsRef = useRef<number[]>([0, 0, 0, 0, 0, 0]);
  const sheetEmergesRef = useRef<number[]>([0, 0, 0, 0, 0, 0]);
  const hoveredSkillRef = useRef<string | null>(null);
  const lastHoveredLabelRef = useRef<string | null>(null);

  const worldStateRef = useRef<SharedBookWorldState>({
    bookPosition: new THREE.Vector3(-1.4, -0.05, 0),
    bookQuaternion: new THREE.Quaternion(),
    bookScale: 1,
    camPosition: new THREE.Vector3(0, 0.52, 6.45),
    camQuaternion: new THREE.Quaternion(),
    camForward: new THREE.Vector3(0, 0, -1),
    camFovRad: THREE.MathUtils.degToRad(42),
    camAspect: 1.6,
    coverOpen: 0,
    topRightIdx: 0,
    topLeftIdx: -1,
  });

  const isDark = theme === "dark";
  const maxAniso = Math.min(isMobile ? 4 : 8, gl.capabilities.getMaxAnisotropy());

  const textureSet = useMemo(() => {
    return createBookTextureSet(
      maxAniso,
      theme,
      selectedSkillId,
      activeExpIndex
    );
    // Created per theme; interactive updates handled imperatively below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [maxAniso, theme]);

  const edgeStripesTex = useMemo(
    () => createPageEdgeStripesTexture(theme),
    [theme]
  );

  useEffect(() => {
    let rafId = 0;
    const step = () => {
      const hasMore = textureSet.prepareNextStage();
      invalidate();
      if (hasMore) {
        rafId = requestAnimationFrame(step);
      }
    };
    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      textureSet.dispose();
      edgeStripesTex.dispose();
    };
  }, [textureSet, edgeStripesTex, invalidate]);

  useEffect(() => {
    textureSet.updateTech(theme, selectedSkillId, hoveredSkillRef.current, 0.35);
    invalidate();
  }, [selectedSkillId, theme, textureSet, invalidate]);

  useEffect(() => {
    textureSet.updateExp(theme, activeExpIndex);
    invalidate();
  }, [activeExpIndex, theme, textureSet, invalidate]);

  const findHitRegion = (
    sheetIdx: number,
    face: "front" | "back",
    uv: THREE.Vector2
  ): BookHitRegion | null => {
    const key = `${sheetIdx}-${face}`;
    const list = textureSet.getHitRegions(key);
    if (!list || list.length === 0) return null;

    const cx = uv.x * PAGE_TEX_W;
    const cy = (1 - uv.y) * PAGE_TEX_H;
    for (const r of list) {
      if (cx >= r.x && cx <= r.x + r.w && cy >= r.y && cy <= r.y + r.h) {
        return r;
      }
    }
    return null;
  };

  const handleUvHover = (
    sheetIdx: number,
    face: "front" | "back",
    uv: THREE.Vector2 | null
  ) => {
    if (!uv) {
      hoveredSkillRef.current = null;
      if (lastHoveredLabelRef.current !== null) {
        lastHoveredLabelRef.current = null;
        onHoverRegionChange(null);
      }
      document.body.style.cursor = "";
      return;
    }

    const hit = findHitRegion(sheetIdx, face, uv);
    if (hit) {
      document.body.style.cursor = "pointer";
      hoveredSkillRef.current =
        hit.action.type === "skill" ? hit.action.skillId : null;
      if (lastHoveredLabelRef.current !== hit.label) {
        lastHoveredLabelRef.current = hit.label;
        onHoverRegionChange(hit.label);
      }
    } else {
      document.body.style.cursor = "";
      hoveredSkillRef.current = null;
      if (lastHoveredLabelRef.current !== null) {
        lastHoveredLabelRef.current = null;
        onHoverRegionChange(null);
      }
    }
  };

  const handleUvClick = (
    sheetIdx: number,
    face: "front" | "back",
    uv: THREE.Vector2
  ) => {
    const hit = findHitRegion(sheetIdx, face, uv);
    if (hit) {
      onAction(hit.action);
    }
  };

  const coverColor = isDark ? "#0C140F" : "#A64B2A";
  const spineColor = isDark ? "#111C16" : "#8A3C20";
  const accent = isDark ? "#65FF4F" : "#F3ECE1";
  const accentSec = isDark ? "#10B981" : "#D9A066";
  const pageEdgeColor = isDark ? "#1A2920" : "#E6DAC7";
  const pageEdgeGlow = isDark ? "#10B981" : "#C45730";
  const bgColor = isDark ? "#090D0B" : "#F3ECE1";

  return (
    <>
      <color attach="background" args={[bgColor]} />
      <fog attach="fog" args={[bgColor, 11, 26]} />

      {/* Choreographer runs FIRST in scene order */}
      <BookChoreographer
        scrollProgressRef={scrollProgressRef}
        isMobile={isMobile}
        prefersReducedMotion={prefersReducedMotion}
        theme={theme}
        selectedSkillId={selectedSkillId}
        hoveredSkillRef={hoveredSkillRef}
        textureSet={textureSet}
        bookRootRef={bookRootRef}
        frontCoverPivotRef={frontCoverPivotRef}
        rightStackRef={rightStackRef}
        leftStackRef={leftStackRef}
        sheetTurnsRef={sheetTurnsRef}
        sheetEmergesRef={sheetEmergesRef}
        worldStateRef={worldStateRef}
      />

      {/* Studio Monograph Lighting Rig — Doom Noir Emerald Studio + Green Book Focus */}
      <ambientLight intensity={isDark ? 0.42 : 0.5} />
      <hemisphereLight
        args={[
          isDark ? "#D1FAE5" : "#FFF8EE",
          isDark ? "#121D17" : "#C8B8A2",
          isDark ? 1.05 : 1.35,
        ]}
      />
      <directionalLight
        position={[3.5, 5.2, 6.2]}
        intensity={isDark ? 1.65 : 1.65}
        color={isDark ? "#ECF2EE" : "#FFF6E8"}
        castShadow={!isMobile}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0005}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
      />
      <directionalLight
        position={[-4.5, 2.2, 5.5]}
        intensity={isDark ? 0.95 : 0.95}
        color={isDark ? "#9FEFA8" : "#FDE68A"}
      />
      <pointLight
        position={[0, 0.8, 4.4]}
        intensity={isDark ? 1.15 : 0.65}
        color={isDark ? "#10B981" : "#FFE4B5"}
        distance={14}
      />

      {/* Shadow-Receiving Architectural Desk Plane */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -2.35, 0]}
        receiveShadow
      >
        <planeGeometry args={[32, 32]} />
        <meshStandardMaterial
          color={bgColor}
          roughness={isDark ? 0.65 : 0.88}
          metalness={isDark ? 0.14 : 0.02}
        />
      </mesh>

      {/* THE SOURCE 3D BOOK ASSEMBLY (Covers, Spine, Page Stacks) */}
      <group ref={bookRootRef} position={[-1.4, -0.05, 0]}>
        <group position={[0, 0, -0.17]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry
              args={[
                0.105,
                0.105,
                PAGE_HEIGHT + 0.18,
                20,
                1,
                false,
                Math.PI * 0.5,
                Math.PI,
              ]}
            />
            <meshStandardMaterial
              color={spineColor}
              roughness={0.55}
              metalness={isDark ? 0.25 : 0.06}
            />
          </mesh>
          {[-1.35, -0.68, 0, 0.68, 1.35].map((y, idx) => (
            <mesh key={idx} position={[0, y, -0.015]}>
              <cylinderGeometry
                args={[
                  0.112,
                  0.112,
                  0.025,
                  16,
                  1,
                  false,
                  Math.PI * 0.5,
                  Math.PI,
                ]}
              />
              <meshStandardMaterial
                color={accent}
                emissive={accent}
                emissiveIntensity={isDark ? 0.55 : 0.18}
              />
            </mesh>
          ))}
        </group>

        {/* Rigid Back Cover Board (Right Side) */}
        <mesh
          position={[PAGE_WIDTH / 2 + 0.07, 0, -0.235]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[PAGE_WIDTH + 0.16, PAGE_HEIGHT + 0.18, 0.07]} />
          <meshStandardMaterial
            color={coverColor}
            roughness={0.48}
            metalness={isDark ? 0.25 : 0.06}
          />
        </mesh>

        {/* Layered Page-Block Thickness Risers */}
        <mesh
          ref={rightStackRef}
          position={[PAGE_WIDTH / 2 + 0.01, 0, -0.155]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[PAGE_WIDTH - 0.02, PAGE_HEIGHT - 0.02, 0.09]} />
          <meshStandardMaterial
            map={edgeStripesTex}
            color={pageEdgeColor}
            roughness={0.68}
          />
        </mesh>

        <mesh
          ref={leftStackRef}
          position={[-(PAGE_WIDTH / 2 + 0.01), 0, -0.155]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[PAGE_WIDTH - 0.02, PAGE_HEIGHT - 0.02, 0.09]} />
          <meshStandardMaterial
            map={edgeStripesTex}
            color={pageEdgeColor}
            roughness={0.68}
          />
        </mesh>

        {/* Hinged Front Cover */}
        <group ref={frontCoverPivotRef} position={[0, 0, 0.065]}>
          <mesh
            position={[PAGE_WIDTH / 2 + 0.07, 0, 0]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[PAGE_WIDTH + 0.16, PAGE_HEIGHT + 0.18, 0.07]} />
            <meshStandardMaterial
              color={coverColor}
              roughness={0.44}
              metalness={isDark ? 0.25 : 0.06}
            />
          </mesh>
          <mesh position={[PAGE_WIDTH + 0.152, 0, 0]}>
            <boxGeometry args={[0.014, PAGE_HEIGHT + 0.16, 0.072]} />
            <meshStandardMaterial
              color={accentSec}
              emissive={accentSec}
              emissiveIntensity={isDark ? 0.5 : 0.12}
            />
          </mesh>
          <mesh position={[PAGE_WIDTH / 2 + 0.07, 0, 0.038]}>
            <planeGeometry args={[PAGE_WIDTH + 0.08, PAGE_HEIGHT + 0.1]} />
            <meshStandardMaterial
              map={textureSet.coverOuter.texture}
              roughness={0.38}
              metalness={0.18}
            />
          </mesh>
          <mesh
            position={[PAGE_WIDTH / 2 + 0.07, 0, -0.038]}
            rotation={[0, Math.PI, 0]}
          >
            <planeGeometry args={[PAGE_WIDTH, PAGE_HEIGHT]} />
            <meshStandardMaterial
              map={textureSet.coverInner.texture}
              roughness={isDark ? 0.44 : 0.78}
              metalness={isDark ? 0.12 : 0.04}
            />
          </mesh>
        </group>
      </group>

      {/* SIX WORLD-DETACHABLE 3D CHAPTER SHEETS */}
      {textureSet.sheets.map((sheet, idx) => {
        const chSchedule = CHAPTER_SCHEDULES.find((c) => c.sheetIndex === idx);
        return (
          <BookPageMesh
            key={idx}
            sheetIndex={idx}
            totalSheets={TOTAL_SHEETS}
            turnProgressRef={sheetTurnsRef}
            emergeProgressRef={sheetEmergesRef}
            worldStateRef={worldStateRef}
            flightStyle={chSchedule?.flightStyle}
            frontTexture={sheet.front.texture}
            backTexture={sheet.back.texture}
            edgeColor={pageEdgeColor}
            edgeEmissive={pageEdgeGlow}
            isDark={isDark}
            onUvHover={handleUvHover}
            onUvClick={handleUvClick}
          />
        );
      })}
    </>
  );
}
