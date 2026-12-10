"use client";

import React, { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import * as THREE from "three";

/**
 * Three stacked hexagonal "vault" shards — the pricing page's own 3D object.
 * Pointer position drives the whole group; each shard also rotates on its own
 * clock so the stack never reads as one rigid block.
 */
function VaultStack({ pointer }: { pointer: React.MutableRefObject<{ x: number; y: number }> }) {
  const groupRef = useRef<THREE.Group>(null);
  const shardA = useRef<THREE.Group>(null);
  const shardB = useRef<THREE.Group>(null);
  const shardC = useRef<THREE.Group>(null);
  const orbitRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const k = Math.min(1, delta * 3);

    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        pointer.current.x * 0.55 + t * 0.08,
        k
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        pointer.current.y * 0.3,
        k
      );
    }

    if (shardA.current) {
      shardA.current.rotation.y += delta * 0.42;
      shardA.current.position.y = 1.02 + Math.sin(t * 0.9) * 0.06;
    }
    if (shardB.current) {
      shardB.current.rotation.y -= delta * 0.3;
      shardB.current.position.y = Math.cos(t * 0.8) * 0.05;
    }
    if (shardC.current) {
      shardC.current.rotation.y += delta * 0.24;
      shardC.current.position.y = -1.0 + Math.sin(t * 1.1 + 1.2) * 0.06;
    }
    if (orbitRef.current) {
      orbitRef.current.rotation.z = t * 0.3;
      orbitRef.current.rotation.x = Math.PI / 2.6 + Math.sin(t * 0.6) * 0.1;
    }
  });

  return (
    <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.5}>
      <group ref={groupRef}>
        {/* Upper shard — gold trimmed */}
        <group ref={shardA} position={[0, 1.02, 0]}>
          <mesh>
            <cylinderGeometry args={[0.62, 0.62, 0.3, 6]} />
            <meshStandardMaterial
              color="#0B192C"
              emissive="#1E3A5F"
              emissiveIntensity={0.5}
              metalness={0.95}
              roughness={0.22}
              flatShading
            />
          </mesh>
          <mesh scale={[1.06, 1.04, 1.06]}>
            <cylinderGeometry args={[0.62, 0.62, 0.3, 6]} />
            <meshBasicMaterial color="#F2A900" wireframe transparent opacity={0.55} />
          </mesh>
        </group>

        {/* Middle shard — the wide one */}
        <group ref={shardB} position={[0, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.92, 0.92, 0.34, 6]} />
            <meshStandardMaterial
              color="#0E2438"
              emissive="#082F49"
              emissiveIntensity={0.7}
              metalness={0.92}
              roughness={0.18}
              flatShading
            />
          </mesh>
          <mesh scale={[1.05, 1.04, 1.05]}>
            <cylinderGeometry args={[0.92, 0.92, 0.34, 6]} />
            <meshBasicMaterial color="#22D3EE" wireframe transparent opacity={0.6} />
          </mesh>
        </group>

        {/* Lower shard — cold ice edge */}
        <group ref={shardC} position={[0, -1.0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.7, 0.58, 0.26, 6]} />
            <meshStandardMaterial
              color="#0B192C"
              emissive="#0C4A6E"
              emissiveIntensity={0.55}
              metalness={0.9}
              roughness={0.25}
              flatShading
            />
          </mesh>
          <mesh scale={[1.06, 1.05, 1.06]}>
            <cylinderGeometry args={[0.7, 0.58, 0.26, 6]} />
            <meshBasicMaterial color="#7DD3FC" wireframe transparent opacity={0.45} />
          </mesh>
        </group>

        {/* Shared orbital ring, tying the stack together */}
        <mesh ref={orbitRef}>
          <torusGeometry args={[1.72, 0.012, 10, 80]} />
          <meshBasicMaterial color="#38BDF8" transparent opacity={0.5} />
        </mesh>
      </group>
    </Float>
  );
}

function StaticVaultStack() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="absolute h-48 w-48 rounded-full bg-cyan-400/15 blur-3xl" />
      <svg viewBox="0 0 240 240" className="h-56 w-56" fill="none" aria-hidden="true">
        <ellipse
          cx="120"
          cy="120"
          rx="96"
          ry="34"
          stroke="#38BDF8"
          strokeOpacity="0.35"
          strokeDasharray="5 6"
        />
        <polygon points="120,26 168,52 168,104 120,130 72,104 72,52" fill="#0B192C" stroke="#F2A900" strokeOpacity="0.7" />
        <polygon points="120,66 186,98 186,150 120,182 54,150 54,98" fill="#0E2438" stroke="#22D3EE" strokeOpacity="0.75" strokeWidth="1.6" />
        <polygon points="120,110 164,132 164,176 120,198 76,176 76,132" fill="#0B192C" stroke="#7DD3FC" strokeOpacity="0.6" />
        <circle cx="120" cy="26" r="3.6" fill="#F2C24A" />
        <circle cx="54" cy="124" r="3.2" fill="#22D3EE" />
        <circle cx="186" cy="124" r="3.2" fill="#22D3EE" />
      </svg>
    </div>
  );
}

export default function PricingShards() {
  const [fallback, setFallback] = useState(false);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    const lowPower =
      reduced.matches ||
      Boolean(nav.connection?.saveData) ||
      (typeof navigator.hardwareConcurrency === "number" && navigator.hardwareConcurrency <= 2);

    let hasWebGL = true;
    try {
      const canvas = document.createElement("canvas");
      hasWebGL = Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
    } catch {
      hasWebGL = false;
    }

    if (lowPower || !hasWebGL) {
      setFallback(true);
    }
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointer.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.current.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
  };

  if (fallback) return <StaticVaultStack />;

  return (
    <div
      onPointerMove={handlePointerMove}
      className="h-full w-full touch-pan-y"
      aria-label="Interactive 3D pricing vault"
      role="img"
    >
      <Canvas
        dpr={[1, 1.6]}
        camera={{ position: [0, 0, 5.2], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.7} />
        <pointLight position={[3.2, 3.4, 4]} intensity={2.6} color="#38BDF8" />
        <pointLight position={[-3.4, -2.2, 3]} intensity={1.6} color="#F2A900" />
        <VaultStack pointer={pointer} />
        <Sparkles count={28} scale={4} size={1.6} speed={0.3} opacity={0.5} color="#67E8F9" />
      </Canvas>
    </div>
  );
}
