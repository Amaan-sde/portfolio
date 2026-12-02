"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { ThreeEvent, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ChapterSchedule } from "@/lib/bookChoreography";

export const PAGE_WIDTH = 2.65;
export const PAGE_HEIGHT = 3.55;
export const PAGE_THICKNESS = 0.015;
const SEG_W = 28;
const SEG_H = 14;

export interface SharedBookWorldState {
  bookPosition: THREE.Vector3;
  bookQuaternion: THREE.Quaternion;
  bookScale: number;
  camPosition: THREE.Vector3;
  camQuaternion: THREE.Quaternion;
  camForward: THREE.Vector3;
  camFovRad: number;
  camAspect: number;
  coverOpen: number;
  topRightIdx: number;
  topLeftIdx: number;
}

interface BookPageMeshProps {
  sheetIndex: number;
  totalSheets: number;
  turnProgressRef: React.MutableRefObject<number[]>;
  emergeProgressRef: React.MutableRefObject<number[]>;
  worldStateRef: React.MutableRefObject<SharedBookWorldState>;
  flightStyle?: ChapterSchedule["flightStyle"];
  frontTexture: THREE.Texture;
  backTexture: THREE.Texture;
  edgeColor: string;
  edgeEmissive: string;
  isDark: boolean;
  onUvHover?: (
    sheetIndex: number,
    face: "front" | "back",
    uv: THREE.Vector2 | null
  ) => void;
  onUvClick?: (
    sheetIndex: number,
    face: "front" | "back",
    uv: THREE.Vector2
  ) => void;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / Math.max(0.0001, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function BookPageMesh({
  sheetIndex,
  totalSheets,
  turnProgressRef,
  emergeProgressRef,
  worldStateRef,
  flightStyle,
  frontTexture,
  backTexture,
  edgeColor,
  edgeEmissive,
  isDark,
  onUvHover,
  onUvClick,
}: BookPageMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const prevStateRef = useRef({ t: -1, e: -1 });
  const prevWashRef = useRef(-1);
  const lastNormalUpdateRef = useRef({ t: -1, e: -1 });

  // Reusable scratch math objects kept inside a ref so React Compiler stays clean
  const scratchRef = useRef({
    pivotShiftVec: new THREE.Vector3(),
    anchorBookWorld: new THREE.Vector3(),
    camPlaneTarget: new THREE.Vector3(),
    arcOffset: new THREE.Vector3(),
    targetPos: new THREE.Vector3(),
    baseQuat: new THREE.Quaternion(),
    twistEuler: new THREE.Euler(),
    twistQuat: new THREE.Quaternion(),
    camRight: new THREE.Vector3(),
    camUp: new THREE.Vector3(),
  });

  const { geometry, basePositions } = useMemo(() => {
    const geo = new THREE.BoxGeometry(
      PAGE_WIDTH,
      PAGE_HEIGHT,
      PAGE_THICKNESS,
      SEG_W,
      SEG_H,
      1
    );
    // Hinge left edge strictly at spine x = 0 in rest book coordinates
    geo.translate(PAGE_WIDTH / 2, 0, 0);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const base = new Float32Array(pos.array.length);
    base.set(pos.array as Float32Array);
    return { geometry: geo, basePositions: base };
  }, []);

  const materials = useMemo(() => {
    const edgeMat = new THREE.MeshStandardMaterial({
      color: edgeColor,
      emissive: edgeEmissive,
      emissiveIntensity: isDark ? 0.16 : 0.02,
      roughness: 0.56,
      metalness: isDark ? 0.14 : 0.02,
    });
    const frontMat = new THREE.MeshStandardMaterial({
      map: frontTexture,
      emissive: new THREE.Color(isDark ? "#090D0B" : "#F3ECE1"),
      emissiveIntensity: 0,
      roughness: isDark ? 0.44 : 0.8,
      metalness: isDark ? 0.12 : 0.03,
    });
    const backMat = new THREE.MeshStandardMaterial({
      map: backTexture,
      emissiveMap: backTexture,
      emissive: new THREE.Color("#ffffff"),
      emissiveIntensity: isDark ? 0.1 : 0.04,
      roughness: isDark ? 0.44 : 0.8,
      metalness: isDark ? 0.12 : 0.03,
    });
    return [edgeMat, edgeMat, edgeMat, edgeMat, frontMat, backMat];
  }, [frontTexture, backTexture, edgeColor, edgeEmissive, isDark]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      materials.forEach((m) => m.dispose());
    };
  }, [geometry, materials]);

  useFrame(() => {
    const group = groupRef.current;
    const mesh = meshRef.current;
    if (!group || !mesh) return;

    const t = THREE.MathUtils.clamp(turnProgressRef.current[sheetIndex] ?? 0, 0, 1);
    const e = THREE.MathUtils.clamp(
      emergeProgressRef.current[sheetIndex] ?? 0,
      0,
      1
    );

    const ws = worldStateRef.current;
    const isSheetVisible =
      ws.coverOpen > 0.005 &&
      (e > 0.001 ||
        (t > 0.001 && t < 0.999) ||
        sheetIndex === ws.topRightIdx ||
        sheetIndex === ws.topRightIdx + 1 ||
        sheetIndex === ws.topLeftIdx);
    group.visible = isSheetVisible;
    if (!isSheetVisible) return;

    mesh.castShadow =
      e > 0.01 ||
      (t > 0.01 && t < 0.99) ||
      sheetIndex === ws.topRightIdx ||
      sheetIndex === ws.topLeftIdx;

    const sc = scratchRef.current;

    const style = flightStyle ?? {
      yawBias: 0.25,
      pitchBias: -0.15,
      rollBias: 0.15,
      originOffsetX: 0,
      originOffsetY: 0,
      cornerLead: 0.24,
    };

    const peel = smoothstep(0.0, 0.32, e);
    const flight = smoothstep(0.18, 0.82, e);
    const land = smoothstep(0.7, 1.0, e);
    const midFlight = Math.sin(flight * Math.PI);

    // 1. World-space continuous position, orientation & frustum expansion
    const zRight = -sheetIndex * 0.018;
    const zLeft = -(totalSheets - 1 - sheetIndex) * 0.018;
    const zStack = THREE.MathUtils.lerp(zRight, zLeft, t);

    // As flight increases 0->1, internal origin shifts -W/2 so center lands cleanly at camera center
    const originShiftX = (PAGE_WIDTH / 2) * flight;
    sc.pivotShiftVec
      .set(originShiftX, 0, flight * zStack)
      .applyQuaternion(ws.bookQuaternion)
      .multiplyScalar(ws.bookScale);

    sc.anchorBookWorld.copy(ws.bookPosition).add(sc.pivotShiftVec);

    // Destination: 1.45 units directly along camera forward optical axis
    const frustumDist = 1.45;
    sc.camPlaneTarget
      .copy(ws.camPosition)
      .addScaledVector(ws.camForward, frustumDist);

    // Dynamic 3D banking arc through viewport space while approaching camera
    sc.camRight.set(1, 0, 0).applyQuaternion(ws.camQuaternion);
    sc.camUp.set(0, 1, 0).applyQuaternion(ws.camQuaternion);
    sc.arcOffset
      .set(0, 0, 0)
      .addScaledVector(sc.camRight, style.originOffsetX * midFlight * 1.15)
      .addScaledVector(sc.camUp, style.originOffsetY * midFlight * 0.85);

    sc.targetPos
      .lerpVectors(sc.anchorBookWorld, sc.camPlaneTarget, flight)
      .add(sc.arcOffset);

    group.position.copy(sc.targetPos);

    // Orientation smoothly transitions from Book pose -> per-chapter 3D mid-air banking -> Camera-flush plane
    sc.baseQuat.slerpQuaternions(ws.bookQuaternion, ws.camQuaternion, flight);
    const twistFade = midFlight * (1 - land);
    sc.twistEuler.set(
      style.pitchBias * twistFade,
      style.yawBias * twistFade,
      style.rollBias * twistFade
    );
    sc.twistQuat.setFromEuler(sc.twistEuler);
    group.quaternion.copy(sc.baseQuat).multiply(sc.twistQuat);

    // Scale grows dramatically on approach and expands corners beyond viewport bounds at land -> 1
    const frustumH = 2 * frustumDist * Math.tan(ws.camFovRad / 2);
    const frustumW = frustumH * ws.camAspect;
    const fullScaleX = (frustumW * 1.18) / PAGE_WIDTH;
    const fullScaleY = (frustumH * 1.18) / PAGE_HEIGHT;
    const approachScale = THREE.MathUtils.lerp(
      ws.bookScale,
      ws.bookScale * 1.24,
      midFlight
    );

    group.scale.set(
      THREE.MathUtils.lerp(approachScale, fullScaleX, land),
      THREE.MathUtils.lerp(approachScale, fullScaleY, land),
      THREE.MathUtils.lerp(ws.bookScale, 1, flight)
    );

    // Cleanly dissolve printed 3D texture into exact chapter paper tone once edges expand past viewport
    const wash = smoothstep(0.56, 0.88, e);
    if (Math.abs(wash - prevWashRef.current) > 0.0005) {
      prevWashRef.current = wash;
      const meshMats = mesh.material as THREE.MeshStandardMaterial[];
      const frontMat = meshMats[4];
      if (frontMat) {
        frontMat.color.setScalar(1 - wash);
        frontMat.emissiveIntensity = wash;
      }
    }

    // 2. Vertex Geometry Deformation (Turning bend + Emergence curl & corner peel)
    const deformChanged =
      Math.abs(t - prevStateRef.current.t) > 0.00025 ||
      Math.abs(e - prevStateRef.current.e) > 0.00025;

    if (!deformChanged) return;
    prevStateRef.current.t = t;
    prevStateRef.current.e = e;

    const geo = mesh.geometry as THREE.BoxGeometry;
    const posAttr = geo.attributes.position as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const count = posAttr.count;

    const midTurn = Math.sin(t * Math.PI);
    const localZStack = zStack * (1 - flight);
    const flattenScale = 1 - land;

    // Peel raises fore-edge & bends spine hinge upward before detachment
    const peelLiftCurve = Math.sin(peel * Math.PI * 0.5) * (1 - flight * 0.85);
    const flightCurl = Math.sin(e * Math.PI) * (1 - land * 0.96);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const rawBx = basePositions[i3];
      const by = basePositions[i3 + 1];
      const bz = basePositions[i3 + 2];

      const u = THREE.MathUtils.clamp(rawBx / PAGE_WIDTH, 0, 1);
      const v = THREE.MathUtils.clamp(by / (PAGE_HEIGHT / 2), -1, 1);

      const cornerWave = (0.5 - v * 0.5) * style.cornerLead;
      const archFactor = Math.sin(u * Math.PI);

      // Bound-book gutter arch (fades smoothly as page flattens full-screen)
      const restArch = archFactor * 0.075 * (1 - flight * 0.7) * flattenScale;

      // Page-turn S-curve rotation around left spine
      const turnLag = midTurn * (Math.pow(u, 1.32) * 0.65 + cornerWave * 0.6 * u);
      const turnAngle = THREE.MathUtils.clamp(t * Math.PI - turnLag, 0, Math.PI);

      // Emergence peel curls outer fore-edge cleanly UPWARD (+Z toward camera) while anchored
      const peelAngle =
        peelLiftCurve *
        (0.56 * Math.pow(u, 1.15) + cornerWave * 0.54 * u) *
        (1 - flight * 0.72);

      const angle = THREE.MathUtils.clamp(turnAngle + peelAngle, 0, Math.PI);
      const radialBase = Math.max(0, rawBx) - originShiftX;
      const foreshorten = 1 - 0.02 * archFactor * flattenScale;
      const r = radialBase * foreshorten;

      // Mid-air S-wave billowing across X & Y during 3D flight
      const flightWaveZ =
        flightCurl *
        (Math.sin(u * Math.PI * 1.15) * 0.36 +
          Math.sin(v * Math.PI * 0.85) * 0.14 * (0.3 + u * 0.7)) *
        flattenScale;

      const x = r * Math.cos(angle) - bz * Math.sin(angle);
      const y =
        by +
        (midTurn * archFactor * 0.035 * v + flightCurl * archFactor * 0.045 * v) *
          flattenScale;
      const turnBowZ = midTurn * archFactor * 0.24;

      const z =
        r * Math.sin(angle) +
        bz * Math.cos(angle) +
        restArch +
        turnBowZ +
        flightWaveZ +
        localZStack;

      arr[i3] = x;
      arr[i3 + 1] = y;
      arr[i3 + 2] = z;
    }

    posAttr.needsUpdate = true;

    const lastNorm = lastNormalUpdateRef.current;
    const reachedBoundary =
      (t === 0 && lastNorm.t !== 0) ||
      (t === 1 && lastNorm.t !== 1) ||
      (e === 0 && lastNorm.e !== 0) ||
      (e === 1 && lastNorm.e !== 1);
    if (
      reachedBoundary ||
      Math.abs(t - lastNorm.t) > 0.015 ||
      Math.abs(e - lastNorm.e) > 0.015
    ) {
      geo.computeVertexNormals();
      lastNorm.t = t;
      lastNorm.e = e;
    }
  });

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!onUvHover || !e.uv || !e.face) return;
    const matIdx = e.face.materialIndex;
    if (matIdx !== 4 && matIdx !== 5) {
      onUvHover(sheetIndex, "front", null);
      return;
    }
    e.stopPropagation();
    onUvHover(sheetIndex, matIdx === 4 ? "front" : "back", e.uv);
  };

  const handlePointerOut = () => {
    onUvHover?.(sheetIndex, "front", null);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!onUvClick || !e.uv || !e.face) return;
    const matIdx = e.face.materialIndex;
    if (matIdx !== 4 && matIdx !== 5) return;
    e.stopPropagation();
    onUvClick(sheetIndex, matIdx === 4 ? "front" : "back", e.uv);
  };

  return (
    <group ref={groupRef}>
      <mesh
        ref={meshRef}
        geometry={geometry}
        material={materials}
        castShadow
        receiveShadow
        onPointerMove={handlePointerMove}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      />
    </group>
  );
}
