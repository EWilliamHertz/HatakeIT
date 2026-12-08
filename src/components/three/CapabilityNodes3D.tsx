"use client";

import React, { useRef, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Line, Html } from "@react-three/drei";
import * as THREE from "three";
import { CORE_CAPABILITIES, type CapabilityItem } from "@/data/capabilities";

function ConstellationScene({
  selectedId,
  onSelect,
}: {
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.16;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Central Hatake IT Nucleus */}
      <mesh>
        <octahedronGeometry args={[0.42, 1]} />
        <meshStandardMaterial
          color="#0B192C"
          emissive="#22D3EE"
          emissiveIntensity={0.65}
          metalness={0.9}
          roughness={0.2}
          flatShading
        />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[0.58, 1]} />
        <meshBasicMaterial color="#38BDF8" wireframe transparent opacity={0.4} />
      </mesh>

      {CORE_CAPABILITIES.map((cap: CapabilityItem) => {
        const isSelected = cap.id === selectedId;
        return (
          <group key={cap.id}>
            <Line
              points={[[0, 0, 0], cap.orbitPosition]}
              color={isSelected ? "#22D3EE" : "#1E3A5F"}
              lineWidth={isSelected ? 2 : 1}
              transparent
              opacity={isSelected ? 0.95 : 0.45}
            />
            <mesh
              position={cap.orbitPosition}
              onClick={(e) => {
                e.stopPropagation();
                onSelect(cap.id);
              }}
            >
              <dodecahedronGeometry args={[isSelected ? 0.24 : 0.17, 0]} />
              <meshStandardMaterial
                color={isSelected ? "#22D3EE" : "#0B192C"}
                emissive={isSelected ? "#67E8F9" : "#38BDF8"}
                emissiveIntensity={isSelected ? 0.95 : 0.35}
                metalness={0.85}
                roughness={0.2}
              />
              <Html
                position={[0, 0.34, 0]}
                center
                distanceFactor={6}
                style={{ pointerEvents: "none" }}
              >
                <span
                  className={`whitespace-nowrap rounded-md border px-2 py-0.5 font-mono text-[10px] backdrop-blur-md transition-all ${
                    isSelected
                      ? "border-cyan-300 bg-[#050B14]/95 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.5)]"
                      : "border-sky-400/25 bg-[#0B192C]/80 text-slate-300"
                  }`}
                >
                  {cap.name}
                </span>
              </Html>
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export default function CapabilityNodes3D({
  selectedId,
  onSelect,
}: {
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let hasWebGL = true;
    try {
      const c = document.createElement("canvas");
      hasWebGL = Boolean(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      hasWebGL = false;
    }
    if (mq.matches || !hasWebGL) {
      setFallback(true);
    }
  }, []);

  if (fallback) {
    return (
      <div className="flex h-full w-full flex-wrap items-center justify-center gap-2 p-6">
        {CORE_CAPABILITIES.map((cap) => (
          <button
            key={cap.id}
            type="button"
            onClick={() => onSelect(cap.id)}
            className={`rounded-xl border px-3.5 py-2 font-mono text-xs transition-all ${
              selectedId === cap.id
                ? "border-cyan-300 bg-sky-500/20 text-white"
                : "border-sky-400/20 bg-[#0B192C]/70 text-slate-300"
            }`}
          >
            {cap.name}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.2, 4.3], fov: 46 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.85} />
        <pointLight position={[3, 3, 4]} intensity={2.2} color="#38BDF8" />
        <ConstellationScene selectedId={selectedId} onSelect={onSelect} />
      </Canvas>
    </div>
  );
}
