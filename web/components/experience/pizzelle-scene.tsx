"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { EffectComposer, Noise, Vignette } from "@react-three/postprocessing";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { FlavorId, PackSize } from "@/lib/catalog";

export type ProgressRef = { current: number };
export type SceneQuality = "full" | "simple";

function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function smoothstep(value: number, edge0: number, edge1: number) {
  const t = THREE.MathUtils.clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function waferGeometry(detail: number) {
  const shape = new THREE.Shape();
  const scallops = 18;
  const steps = scallops * detail;
  for (let i = 0; i <= steps; i += 1) {
    const angle = (i / steps) * Math.PI * 2;
    const radius = 1 + Math.sin(angle * scallops) * 0.045;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.02,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.008,
    bevelSegments: 1,
    curveSegments: 2,
  });
  geometry.rotateX(-Math.PI / 2);
  geometry.center();
  return geometry;
}

function patternTexture(flavor: FlavorId) {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not draw the iron pattern.");
  const tint = flavor === "vanilla" ? "#f6e2c2" : "#f0e2cc";
  const ink = flavor === "vanilla" ? "#7a4e2c" : "#5c3b24";
  context.fillStyle = tint;
  context.fillRect(0, 0, size, size);
  context.translate(size / 2, size / 2);

  const toast = context.createRadialGradient(0, 0, size * 0.18, 0, 0, size * 0.5);
  toast.addColorStop(0, "rgba(255,248,236,0.55)");
  toast.addColorStop(0.7, "rgba(190,130,60,0)");
  toast.addColorStop(1, "rgba(90,48,18,0.45)");
  context.fillStyle = toast;
  context.beginPath();
  context.arc(0, 0, size * 0.5, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = ink;
  context.globalAlpha = 0.9;
  context.lineCap = "round";
  for (const radius of [70, 140, 220, 310, 400, 470]) {
    context.lineWidth = radius > 360 ? 3.2 : 1.8;
    context.beginPath();
    context.arc(0, 0, radius, 0, Math.PI * 2);
    context.stroke();
  }
  for (let i = 0; i < 24; i += 1) {
    const angle = (i / 24) * Math.PI * 2;
    context.lineWidth = 1.4;
    context.beginPath();
    context.moveTo(Math.cos(angle) * 28, Math.sin(angle) * 28);
    context.lineTo(Math.cos(angle) * 480, Math.sin(angle) * 480);
    context.stroke();
  }
  for (let i = 0; i < 8; i += 1) {
    context.save();
    context.rotate((i / 8) * Math.PI * 2);
    context.lineWidth = 2.2;
    context.beginPath();
    context.moveTo(0, 78);
    context.bezierCurveTo(46, 120, 28, 210, 0, 250);
    context.bezierCurveTo(-28, 210, -46, 120, 0, 78);
    context.stroke();
    context.restore();
  }
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2 + 0.2;
    context.save();
    context.translate(Math.cos(angle) * 250, Math.sin(angle) * 250);
    context.rotate(angle);
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(0, -22);
    context.quadraticCurveTo(16, -4, 0, 22);
    context.quadraticCurveTo(-16, -4, 0, -22);
    context.stroke();
    context.restore();
  }
  context.lineWidth = 2.4;
  context.beginPath();
  context.arc(0, 0, 18, 0, Math.PI * 2);
  context.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function Sugar({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const random = mulberry32(count * 997);
    const array = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      array[i * 3] = (random() - 0.5) * 2.6;
      array[i * 3 + 1] = random() * 2.4;
      array[i * 3 + 2] = (random() - 0.5) * 2.6;
    }
    return array;
  }, [count]);

  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.04;
    const attr = ref.current.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < count; i += 1) {
      const y = attr.getY(i) + Math.sin(state.clock.elapsedTime * 0.6 + i) * 0.0008;
      attr.setY(i, y > 2.5 ? 0.1 : y);
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#f7f1e6" size={0.018} transparent opacity={0.75} depthWrite={false} />
    </points>
  );
}

function IronBatch({
  progressRef,
  flavor,
  pack,
  quality,
}: {
  progressRef: ProgressRef;
  flavor: FlavorId;
  pack: PackSize;
  quality: SceneQuality;
}) {
  const group = useRef<THREE.Group>(null);
  const topIron = useRef<THREE.Group>(null);
  const glass = useRef<THREE.Mesh>(null);
  const wafers = useRef<THREE.Group>(null);
  const geometry = useMemo(() => waferGeometry(quality === "full" ? 6 : 3), [quality]);
  const texture = useMemo(() => patternTexture(flavor), [flavor]);
  const cookies = pack === "12" ? 12 : 6;
  const spacing = pack === "12" ? 0.045 : 0.058;

  useFrame((state) => {
    const progress = THREE.MathUtils.clamp(progressRef.current, 0, 1);
    const press = smoothstep(progress, 0.02, 0.22);
    const open = smoothstep(progress, 0.22, 0.38);
    const pattern = smoothstep(progress, 0.12, 0.36);
    const tube = smoothstep(progress, 0.28, 0.55);
    const ease = smoothstep(progress, 0, 1);

    const camera = state.camera;
    camera.position.set(
      Math.sin(ease * 0.7) * 0.55,
      THREE.MathUtils.lerp(1.85, 2.35, ease),
      THREE.MathUtils.lerp(3.35, 4.15, ease),
    );
    camera.lookAt(0, 0.35 + ease * 0.25, 0);

    if (group.current) group.current.rotation.y = ease * 0.35;
    if (topIron.current) {
      const closed = THREE.MathUtils.lerp(1.25, 0.08, press);
      const lifted = THREE.MathUtils.lerp(closed, 1.55, open);
      topIron.current.position.y = lifted;
      topIron.current.visible = open < 0.98;
    }
    if (wafers.current) {
        wafers.current.children.forEach((child, index) => {
        if (index >= cookies) {
          child.visible = false;
          return;
        }
        const start = 0.3 + (index / cookies) * 0.5;
        const fall =
          index === 0
            ? Math.max(0.35, smoothstep(progress, start, start + 0.1))
            : smoothstep(progress, start, start + 0.1);
        child.visible = index === 0 || fall > 0.02;
        const rest = index === 0 ? 0.42 : 1.35;
        child.position.y = THREE.MathUtils.lerp(rest, index * spacing, index === 0 ? smoothstep(progress, 0.28, 0.62) : fall);
        child.rotation.y = index * 0.22 + (1 - fall) * 0.4;
        const overlay = child.children[1] as THREE.Mesh | undefined;
        const material = overlay?.material as THREE.MeshStandardMaterial | undefined;
        if (material) material.opacity = pattern * (index === 0 ? 1 : fall);
      });
    }
    if (glass.current) {
      const material = glass.current.material as THREE.MeshPhysicalMaterial;
      material.opacity = 0.08 + tube * 0.42;
      glass.current.scale.setScalar(THREE.MathUtils.lerp(0.92, 1, tube));
    }
  });

  const tubeHeight = (cookies - 1) * spacing + 0.42;
  const tint = flavor === "vanilla" ? "#f4d7ae" : "#edd9b8";

  return (
    <group ref={group}>
      <group ref={topIron} position={[0, 1.25, 0]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[1.05, 1.05, 0.08, quality === "full" ? 64 : 32]} />
          <meshStandardMaterial color="#8a7362" metalness={0.55} roughness={0.38} />
        </mesh>
        <mesh position={[0, -0.045, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.2, 0.92, quality === "full" ? 48 : 24]} />
          <meshStandardMaterial color="#c4a36a" metalness={0.85} roughness={0.28} />
        </mesh>
      </group>
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <cylinderGeometry args={[1.08, 1.08, 0.07, quality === "full" ? 64 : 32]} />
        <meshStandardMaterial color="#6d5b4d" metalness={0.45} roughness={0.42} />
      </mesh>
      <group ref={wafers}>
        {Array.from({ length: 12 }).map((_, index) => (
          <group key={index} visible={false}>
            <mesh geometry={geometry} castShadow>
              <meshStandardMaterial color={tint} roughness={0.78} metalness={0} />
            </mesh>
            <mesh geometry={geometry} position={[0, 0.006, 0]}>
              <meshStandardMaterial map={texture} transparent opacity={0} roughness={0.55} metalness={0} />
            </mesh>
          </group>
        ))}
      </group>
      <mesh ref={glass} position={[0, tubeHeight / 2 - 0.02, 0]}>
        <cylinderGeometry args={[1.22, 1.22, tubeHeight, quality === "full" ? 64 : 28, 1, true]} />
        <meshPhysicalMaterial
          color="#f4f8fa"
          transparent
          opacity={0}
          roughness={0.04}
          metalness={0}
          clearcoat={1}
          clearcoatRoughness={0.05}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, tubeHeight - 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.22, 0.018, 12, 64]} />
        <meshStandardMaterial color="#c4a36a" metalness={0.86} roughness={0.25} />
      </mesh>
      <mesh position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.22, 0.02, 12, 64]} />
        <meshStandardMaterial color="#c4a36a" metalness={0.86} roughness={0.25} />
      </mesh>
      {quality === "full" ? <Sugar count={160} /> : null}
    </group>
  );
}

export default function PizzelleScene({
  progressRef,
  flavor,
  pack,
  quality,
}: {
  progressRef: ProgressRef;
  flavor: FlavorId;
  pack: PackSize;
  quality: SceneQuality;
}) {
  return (
    <Canvas
      dpr={quality === "full" ? [1, 1.6] : [1, 1.1]}
      shadows={quality === "full"}
      gl={{ antialias: true, alpha: false, powerPreference: quality === "full" ? "high-performance" : "low-power" }}
      camera={{ position: [0.2, 1.9, 3.4], fov: 32 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.25;
        gl.setClearColor("#241c18");
      }}
    >
      <hemisphereLight args={["#fff6ea", "#3a2c24", 1.4]} />
      <ambientLight intensity={0.9} />
      <spotLight
        position={[2.4, 4.8, 2.6]}
        angle={0.6}
        penumbra={0.7}
        intensity={160}
        color="#fff4e2"
        castShadow={quality === "full"}
      />
      <directionalLight position={[-3.2, 2.4, 1.2]} intensity={2.4} color="#ffe7c4" />
      <pointLight position={[0.2, 0.8, 2.2]} intensity={8} color="#fff1dc" distance={8} />
      <IronBatch progressRef={progressRef} flavor={flavor} pack={pack} quality={quality} />
      {quality === "full" ? (
        <ContactShadows position={[0, -0.12, 0]} opacity={0.45} scale={8} blur={2.4} far={3} color="#120e0c" />
      ) : null}
      {quality === "full" ? (
        <EffectComposer enableNormalPass={false} multisampling={0}>
          <Noise opacity={0.22} />
          <Vignette eskil={false} offset={0.18} darkness={0.72} />
        </EffectComposer>
      ) : null}
    </Canvas>
  );
}
