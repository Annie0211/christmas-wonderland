import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { COLLECTIBLES } from '../data/worldData';
import { useGameStore } from '../store/useGameStore';

/**
 * Expanding 3D golden sparkle burst played whenever a collectible relic is picked up.
 */
function PickupBurst({ position, color, onDone }) {
  const groupRef = useRef();
  const ageRef = useRef(0);

  const particles = useMemo(() => {
    return Array.from({ length: 24 }, (_, i) => {
      const angle = (i / 24) * Math.PI * 2 + Math.random() * 0.3;
      const speed = 1.6 + Math.random() * 2.2;
      return {
        vx: Math.cos(angle) * speed,
        vy: 1.2 + Math.random() * 2.4,
        vz: Math.sin(angle) * speed,
        scale: 0.08 + Math.random() * 0.09,
      };
    });
  }, []);

  useFrame((_, delta) => {
    ageRef.current += delta;
    const t = ageRef.current;
    if (t >= 1.15) {
      onDone();
      return;
    }
    if (!groupRef.current) return;
    const fade = 1 - t / 1.15;
    groupRef.current.children.forEach((mesh, idx) => {
      const p = particles[idx];
      if (!p) return;
      mesh.position.set(
        p.vx * t,
        p.vy * t - 0.8 * t * t,
        p.vz * t
      );
      mesh.scale.setScalar(p.scale * (0.4 + fade * 0.9));
      if (mesh.material) mesh.material.opacity = fade;
    });
  });

  return (
    <group ref={groupRef} position={position}>
      {particles.map((_, idx) => (
        <mesh key={idx}>
          <octahedronGeometry args={[1, 0]} />
          <meshBasicMaterial
            color={idx % 2 === 0 ? '#FFF7D6' : color}
            transparent
            opacity={1}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Renders the 3 hidden collectibles (Golden Key, Magic Star, Crystal Bell)
 * with custom procedural 3D meshes, gentle levitation/rotation, glowing rings,
 * and particle bursts upon collection.
 */
export default function Collectibles() {
  const collectedItems = useGameStore((s) => s.collectedItems);
  const itemRefs = useRef({});
  const prevCollectedRef = useRef(collectedItems);
  const [bursts, setBursts] = useState([]);

  // Detect newly collected items to spawn a visual burst effect
  useEffect(() => {
    const prev = prevCollectedRef.current;
    const newlyAdded = collectedItems.filter((id) => !prev.includes(id));
    if (newlyAdded.length > 0) {
      const newBursts = newlyAdded
        .map((id) => {
          const def = COLLECTIBLES.find((c) => c.id === id);
          if (!def) return null;
          return {
            key: `${id}-${Date.now()}`,
            position: def.position,
            color: def.color,
          };
        })
        .filter(Boolean);
      setBursts((curr) => [...curr, ...newBursts]);
    }
    prevCollectedRef.current = collectedItems;
  }, [collectedItems]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    COLLECTIBLES.forEach((item, idx) => {
      const grp = itemRefs.current[item.id];
      if (!grp) return;
      grp.rotation.y = t * 1.35 + idx * 1.1;
      grp.position.y = item.position[1] + Math.sin(t * 2.5 + idx) * 0.18;
    });
  });

  const renderRelicGeometry = (id) => {
    if (id === 'golden_key') {
      return (
        <group rotation={[0, 0, Math.PI * 0.18]}>
          {/* Ornate Key Bow (Ring) */}
          <mesh position={[0, 0.42, 0]}>
            <torusGeometry args={[0.24, 0.065, 10, 20]} />
            <meshStandardMaterial
              color="#FFE29A"
              emissive="#E5B754"
              emissiveIntensity={1.5}
              metalness={0.85}
              roughness={0.2}
              toneMapped={false}
            />
          </mesh>
          {/* Key Shaft */}
          <mesh position={[0, -0.05, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.65, 10]} />
            <meshStandardMaterial
              color="#FFE29A"
              emissive="#E5B754"
              emissiveIntensity={1.3}
              metalness={0.85}
              roughness={0.2}
            />
          </mesh>
          {/* Key Teeth */}
          <mesh position={[0.14, -0.25, 0]}>
            <boxGeometry args={[0.22, 0.09, 0.07]} />
            <meshStandardMaterial color="#FFE29A" emissive="#E5B754" emissiveIntensity={1.3} metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0.11, -0.1, 0]}>
            <boxGeometry args={[0.16, 0.08, 0.07]} />
            <meshStandardMaterial color="#FFE29A" emissive="#E5B754" emissiveIntensity={1.3} metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      );
    }

    if (id === 'magic_star') {
      return (
        <group>
          <mesh>
            <octahedronGeometry args={[0.42, 0]} />
            <meshStandardMaterial
              color="#FFF8D8"
              emissive="#FFD670"
              emissiveIntensity={2.2}
              metalness={0.45}
              roughness={0.18}
              toneMapped={false}
            />
          </mesh>
          <mesh rotation={[0, Math.PI / 4, Math.PI / 4]}>
            <octahedronGeometry args={[0.35, 0]} />
            <meshStandardMaterial
              color="#FFF3C2"
              emissive="#F4C562"
              emissiveIntensity={1.7}
              metalness={0.45}
              roughness={0.2}
              toneMapped={false}
            />
          </mesh>
        </group>
      );
    }

    // Crystal Bell
    return (
      <group>
        {/* Bell Dome */}
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.16, 0.34, 0.48, 16]} />
          <meshStandardMaterial
            color="#D2EEFF"
            emissive="#72C6FF"
            emissiveIntensity={1.65}
            metalness={0.3}
            roughness={0.12}
            transparent
            opacity={0.92}
            toneMapped={false}
          />
        </mesh>
        {/* Bell Rim */}
        <mesh position={[0, -0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.33, 0.045, 8, 20]} />
          <meshStandardMaterial color="#F3E8D2" emissive="#9FD7FF" emissiveIntensity={1.2} />
        </mesh>
        {/* Golden Handle & Clapper */}
        <mesh position={[0, 0.36, 0]}>
          <torusGeometry args={[0.11, 0.035, 8, 14]} />
          <meshStandardMaterial color="#F4DCA4" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0, -0.24, 0]}>
          <sphereGeometry args={[0.09, 10, 10]} />
          <meshStandardMaterial color="#FFE29A" emissive="#FFD073" emissiveIntensity={1.6} />
        </mesh>
      </group>
    );
  };

  return (
    <group>
      {COLLECTIBLES.map((item) => {
        if (collectedItems.includes(item.id)) return null;
        return (
          <group key={item.id}>
            {/* Ground Shimmer Halo */}
            <mesh
              position={[item.position[0], 0.08, item.position[2]]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <ringGeometry args={[0.72, 0.96, 28]} />
              <meshBasicMaterial
                color={item.color}
                transparent
                opacity={0.82}
                depthWrite={false}
              />
            </mesh>
            {/* Floating Relic */}
            <group
              ref={(el) => {
                itemRefs.current[item.id] = el;
              }}
              position={item.position}
            >
              {renderRelicGeometry(item.id)}
              <pointLight color={item.color} intensity={7.5} distance={8} decay={2} />
            </group>
          </group>
        );
      })}

      {/* Active Particle Bursts on Pickup */}
      {bursts.map((b) => (
        <PickupBurst
          key={b.key}
          position={b.position}
          color={b.color}
          onDone={() =>
            setBursts((curr) => curr.filter((x) => x.key !== b.key))
          }
        />
      ))}
    </group>
  );
}
