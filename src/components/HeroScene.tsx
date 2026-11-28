"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

function Core({ calm }: { calm: boolean }) {
  const group = useRef<THREE.Group>(null);
  const shell = useRef<THREE.LineSegments>(null);
  const inner = useRef<THREE.Mesh>(null);

  const shellGeo = useMemo(() => new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.75, 1)), []);
  const outerGeo = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(2.9, 2.9, 2.9)), []);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    // follow the pointer a little, like the object is aware of you
    const k = calm ? 0.25 : 1;
    g.rotation.y += dt * 0.12 * k;
    g.rotation.x += (state.pointer.y * 0.35 - g.rotation.x) * 0.05;
    g.position.x += (state.pointer.x * 0.25 - g.position.x) * 0.05;
    if (shell.current) shell.current.rotation.z -= dt * 0.08 * k;
    if (inner.current) {
      inner.current.rotation.x += dt * 0.3 * k;
      inner.current.rotation.y -= dt * 0.22 * k;
      const s = 1 + Math.sin(state.clock.elapsedTime * 1.4) * 0.04;
      inner.current.scale.setScalar(s);
    }
  });

  return (
    <group ref={group}>
      <lineSegments geometry={outerGeo} rotation={[0.6, 0.4, 0]}>
        <lineBasicMaterial color="#b37400" transparent opacity={0.35} />
      </lineSegments>
      <lineSegments ref={shell} geometry={shellGeo}>
        <lineBasicMaterial color="#ffd000" transparent opacity={0.8} />
      </lineSegments>
      <mesh ref={inner}>
        <octahedronGeometry args={[0.85, 0]} />
        <meshStandardMaterial color="#0d0d0d" emissive="#ffb000" emissiveIntensity={0.55} metalness={0.6} roughness={0.25} flatShading />
      </mesh>
    </group>
  );
}

function Satellites({ calm }: { calm: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const cubes = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2;
        const r = 2.6 + (i % 3) * 0.35;
        return { pos: [Math.cos(a) * r, Math.sin(a * 2) * 0.6, Math.sin(a) * r] as [number, number, number], s: 0.09 + (i % 4) * 0.04, i };
      }),
    [],
  );
  useFrame((state, dt) => {
    if (!ref.current) return;
    const k = calm ? 0.25 : 1;
    ref.current.rotation.y -= dt * 0.18 * k;
    ref.current.children.forEach((c, i) => {
      c.rotation.x += dt * (0.4 + i * 0.05);
      c.rotation.y += dt * 0.3;
      c.position.y = cubes[i].pos[1] + Math.sin(state.clock.elapsedTime + i) * 0.15;
    });
  });
  return (
    <group ref={ref} rotation={[0.35, 0, 0.15]}>
      {cubes.map((c) => (
        <mesh key={c.i} position={c.pos}>
          <boxGeometry args={[c.s, c.s, c.s]} />
          <meshStandardMaterial color="#f4f4f4" emissive={c.i % 2 ? "#b37400" : "#ffd000"} emissiveIntensity={0.8} />
        </mesh>
      ))}
    </group>
  );
}

export default function HeroScene({ paused, calm = false }: { paused: boolean; calm?: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      style={{ touchAction: "pan-y" }}
      frameloop={paused ? "never" : "always"}
      camera={{ position: [0, 0, 7], fov: 45 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      aria-hidden
    >
      <ambientLight intensity={0.4} />
      <pointLight position={[4, 3, 5]} intensity={40} color="#ffd000" />
      <pointLight position={[-4, -2, 3]} intensity={30} color="#b37400" />
      <Core calm={calm} />
      <Satellites calm={calm} />
    </Canvas>
  );
}
