"use client";

import React, { useRef, useState, useEffect, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import * as THREE from "three";

function CircuitCrystalRig({
  pointerTarget,
}: {
  pointerTarget: React.MutableRefObject<{ x: number; y: number; scroll: number }>;
}) {
  const outerGroupRef = useRef<THREE.Group>(null);
  const coreMeshRef = useRef<THREE.Mesh>(null);
  const wireMeshRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);

  const nodePositions = useMemo<[number, number, number][]>(
    () => [
      [1.55, 0, 0],
      [-1.55, 0, 0],
      [0, 1.55, 0],
      [0, -1.55, 0],
      [1.1, 1.1, 0.45],
      [-1.1, 1.1, -0.45],
      [1.1, -1.1, -0.45],
      [-1.1, -1.1, 0.45],
    ],
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const targetX = pointerTarget.current.y * 0.45 + pointerTarget.current.scroll * 0.6;
    const targetY = pointerTarget.current.x * 0.65 + t * 0.28;

    if (outerGroupRef.current) {
      outerGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        outerGroupRef.current.rotation.x,
        targetX,
        Math.min(1, delta * 3.5)
      );
      outerGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        outerGroupRef.current.rotation.y,
        targetY,
        Math.min(1, delta * 3.5)
      );
    }

    if (coreMeshRef.current) {
      coreMeshRef.current.rotation.y -= delta * 0.35;
      coreMeshRef.current.rotation.z = Math.sin(t * 0.7) * 0.15;
    }

    if (wireMeshRef.current) {
      wireMeshRef.current.rotation.y += delta * 0.22;
      const pulse = 1 + Math.sin(t * 2.1) * 0.025;
      wireMeshRef.current.scale.setScalar(pulse);
    }

    if (ringARef.current) {
      ringARef.current.rotation.z = t * 0.42;
      ringARef.current.rotation.x = Math.PI / 3 + Math.sin(t * 0.5) * 0.12;
    }

    if (ringBRef.current) {
      ringBRef.current.rotation.z = -t * 0.34;
      ringBRef.current.rotation.y = Math.PI / 3.2 + Math.cos(t * 0.45) * 0.12;
    }
  });

  return (
    <Float speed={1.6} rotationIntensity={0.2} floatIntensity={0.45}>
      <group ref={outerGroupRef}>
        {/* Faceted Obsidian-Metallic Nordic Core */}
        <mesh ref={coreMeshRef}>
          <octahedronGeometry args={[0.88, 1]} />
          <meshStandardMaterial
            color="#0B192C"
            emissive="#082F49"
            emissiveIntensity={0.75}
            metalness={0.92}
            roughness={0.18}
            flatShading
          />
        </mesh>

        {/* Glowing Electric Ice Cyan Outer Circuit Lattice */}
        <mesh ref={wireMeshRef}>
          <icosahedronGeometry args={[1.22, 1]} />
          <meshBasicMaterial
            color="#38BDF8"
            wireframe
            transparent
            opacity={0.52}
          />
        </mesh>

        {/* Runic Orbital Circuit Ring A */}
        <mesh ref={ringARef}>
          <torusGeometry args={[1.55, 0.014, 12, 72]} />
          <meshBasicMaterial color="#22D3EE" transparent opacity={0.7} />
        </mesh>

        {/* Runic Orbital Circuit Ring B */}
        <mesh ref={ringBRef}>
          <torusGeometry args={[1.78, 0.01, 10, 72]} />
          <meshBasicMaterial color="#7DD3FC" transparent opacity={0.42} />
        </mesh>

        {/* Glowing Circuit Node Terminals */}
        {nodePositions.map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <sphereGeometry args={[0.048, 12, 12]} />
            <meshBasicMaterial color={idx % 2 === 0 ? "#22D3EE" : "#E2E8F0"} />
          </mesh>
        ))}
      </group>
    </Float>
  );
}

function StaticReducedMotionCore() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="absolute h-52 w-52 rounded-full bg-cyan-400/15 blur-3xl" />
      <svg
        viewBox="0 0 240 240"
        className="h-56 w-56 text-cyan-300 drop-shadow-[0_0_24px_rgba(34,211,238,0.45)]"
        fill="none"
      >
        <circle
          cx="120"
          cy="120"
          r="94"
          stroke="#38BDF8"
          strokeOpacity="0.3"
          strokeWidth="1.2"
          strokeDasharray="6 6"
        />
        <polygon
          points="120,28 198,74 198,166 120,212 42,166 42,74"
          stroke="#22D3EE"
          strokeWidth="1.6"
          fill="#0B192C"
          fillOpacity="0.55"
        />
        <path
          d="M92 74 V166 M148 74 V166 M92 132 L148 108"
          stroke="#E2E8F0"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="120" cy="28" r="4.5" fill="#22D3EE" />
        <circle cx="120" cy="212" r="4.5" fill="#22D3EE" />
        <circle cx="42" cy="120" r="4" fill="#38BDF8" />
        <circle cx="198" cy="120" r="4" fill="#38BDF8" />
      </svg>
    </div>
  );
}

export default function NordicCircuitCore() {
  const [fallbackMode, setFallbackMode] = useState(false);
  const pointerTarget = useRef({ x: 0, y: 0, scroll: 0 });

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const nav = navigator as Navigator & {
      connection?: { saveData?: boolean };
    };
    const lowPower =
      mediaQuery.matches ||
      Boolean(nav.connection?.saveData) ||
      (typeof navigator.hardwareConcurrency === "number" &&
        navigator.hardwareConcurrency <= 2);

    let hasWebGL = true;
    try {
      const canvas = document.createElement("canvas");
      hasWebGL = Boolean(
        canvas.getContext("webgl2") || canvas.getContext("webgl")
      );
    } catch {
      hasWebGL = false;
    }

    if (lowPower || !hasWebGL) {
      setFallbackMode(true);
      return;
    }

    const handleScroll = () => {
      pointerTarget.current.scroll = Math.min(
        2,
        window.scrollY / Math.max(400, window.innerHeight)
      );
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pointerTarget.current.x = nx;
    pointerTarget.current.y = ny;
  };

  if (fallbackMode) {
    return <StaticReducedMotionCore />;
  }

  return (
    <div
      onPointerMove={handlePointerMove}
      onTouchMove={(e) => {
        const touch = e.touches[0];
        if (!touch) return;
        const rect = e.currentTarget.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        pointerTarget.current.x =
          ((touch.clientX - rect.left) / rect.width) * 2 - 1;
        pointerTarget.current.y =
          ((touch.clientY - rect.top) / rect.height) * 2 - 1;
      }}
      className="relative h-full w-full cursor-grab active:cursor-grabbing touch-pan-y"
      aria-label="Interactive 3D Nordic Circuit Core"
    >
      <Canvas
        dpr={[1, 1.6]}
        camera={{ position: [0, 0, 4.4], fov: 44 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
      >
        <ambientLight intensity={0.75} />
        <pointLight position={[3.5, 3.5, 4]} intensity={2.4} color="#38BDF8" />
        <pointLight position={[-3.5, -2.5, 3]} intensity={1.5} color="#E2E8F0" />
        <CircuitCrystalRig pointerTarget={pointerTarget} />
        <Sparkles
          count={36}
          scale={4.2}
          size={1.7}
          speed={0.35}
          opacity={0.55}
          color="#67E8F9"
        />
      </Canvas>
    </div>
  );
}
