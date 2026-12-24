import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../store/useGameStore';

/**
 * Magical Snowman Encounter (Section 7):
 * - Appears in the Christmas village ONLY after all three relics are collected.
 * - Spawns with a glowing golden/cyan particle burst, faces the player,
 *   waves cheerfully, and remains in the village afterward.
 */
export default function MagicalSnowman() {
  const appeared = useGameStore((s) => s.magicalSnowmanAppeared);
  const pos = useGameStore((s) => s.magicalSnowmanPos);
  const openMagicalSnowmanModal = useGameStore((s) => s.openMagicalSnowmanModal);

  const rootRef = useRef();
  const bodyBounceRef = useRef();
  const rightArmRef = useRef();
  const headRef = useRef();
  const auraPointsRef = useRef();
  const spawnAgeRef = useRef(0);

  const spawnPos = useMemo(() => pos || [0, 0, 8.2], [pos]);

  const particleCount = 36;
  const particleSeeds = useMemo(
    () =>
      Array.from({ length: particleCount }, (_, i) => ({
        angle: (i / particleCount) * Math.PI * 2,
        radius: 0.75 + Math.random() * 0.85,
        speed: 0.8 + Math.random() * 1.1,
        offset: Math.random() * Math.PI * 2,
      })),
    []
  );

  const particlePositions = useMemo(() => new Float32Array(particleCount * 3), []);

  useEffect(() => {
    if (appeared) {
      spawnAgeRef.current = 0;
    }
  }, [appeared]);

  useFrame((state, delta) => {
    if (!appeared) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    spawnAgeRef.current += dt;

    // Pop-in scale animation on spawn
    const popScale = Math.min(1, spawnAgeRef.current / 0.55);
    const easedPop = 1 - Math.pow(1 - popScale, 3);

    // Smoothly rotate to face the player
    if (rootRef.current) {
      rootRef.current.scale.setScalar(Math.max(0.01, easedPop));
      const playerPos = useGameStore.getState().playerPosition;
      const dx = playerPos[0] - spawnPos[0];
      const dz = playerPos[2] - spawnPos[2];
      const targetYaw = Math.atan2(dx, dz);
      let diff = targetYaw - rootRef.current.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      rootRef.current.rotation.y += diff * (1 - Math.exp(-6 * dt));
    }

    if (bodyBounceRef.current) {
      bodyBounceRef.current.position.y = Math.abs(Math.sin(t * 2.2)) * 0.045;
    }

    if (rightArmRef.current) {
      // Friendly wave animation
      rightArmRef.current.rotation.z = -0.62 + Math.sin(t * 4.4) * 0.34;
    }

    if (headRef.current) {
      headRef.current.rotation.z = Math.sin(t * 1.8) * 0.05;
    }

    // Orbiting magical sparkles around the snowman
    if (auraPointsRef.current) {
      const attr = auraPointsRef.current.geometry.attributes.position;
      const arr = attr.array;
      for (let i = 0; i < particleCount; i++) {
        const p = particleSeeds[i];
        const a = p.angle + t * p.speed;
        const burstBoost = spawnAgeRef.current < 1.2 ? (1.2 - spawnAgeRef.current) * 0.7 : 0;
        const r = p.radius + burstBoost;
        arr[i * 3] = Math.cos(a) * r;
        arr[i * 3 + 1] = 0.4 + ((t * 0.65 + p.offset) % 2.4);
        arr[i * 3 + 2] = Math.sin(a) * r;
      }
      attr.needsUpdate = true;
    }
  });

  if (!appeared) return null;

  return (
    <group
      ref={rootRef}
      position={spawnPos}
      onClick={(e) => {
        e.stopPropagation();
        openMagicalSnowmanModal();
      }}
    >
      {/* Soft Magical Ground Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <ringGeometry args={[1.05, 1.35, 32]} />
        <meshBasicMaterial color="#9BF5E4" transparent opacity={0.68} depthWrite={false} />
      </mesh>

      {/* Warm + Enchanted Glow */}
      <pointLight position={[0, 1.9, 0.8]} color="#FFE6A3" intensity={8.5} distance={9} decay={2} />

      {/* Orbiting Magical Particles */}
      <points ref={auraPointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particleCount}
            array={particlePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.16}
          color="#A8F9E8"
          transparent
          opacity={0.9}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <group ref={bodyBounceRef}>
        {/* Bottom Snowball */}
        <mesh position={[0, 0.58, 0]} castShadow receiveShadow>
          <sphereGeometry args={[0.66, 20, 18]} />
          <meshStandardMaterial color="#F3F8FF" roughness={0.85} />
        </mesh>

        {/* Middle Torso Snowball */}
        <mesh position={[0, 1.4, 0]} castShadow receiveShadow>
          <sphereGeometry args={[0.5, 20, 18]} />
          <meshStandardMaterial color="#F7FBFF" roughness={0.85} />
        </mesh>

        {/* Glowing Star Buttons */}
        {[1.22, 1.44, 1.66].map((by, idx) => (
          <mesh key={idx} position={[0, by, 0.46 - idx * 0.02]}>
            <octahedronGeometry args={[0.065, 0]} />
            <meshStandardMaterial
              color="#FFE596"
              emissive={idx === 1 ? '#7CF2DF' : '#FFD166'}
              emissiveIntensity={2.0}
              toneMapped={false}
            />
          </mesh>
        ))}

        {/* Festive Crimson & Gold Knitted Scarf */}
        <mesh position={[0, 1.82, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.35, 0.095, 10, 22]} />
          <meshStandardMaterial color="#B52238" roughness={0.78} />
        </mesh>
        <group position={[0.18, 1.76, 0.28]} rotation={[0.14, 0.2, 0.22]}>
          <mesh position={[0, -0.26, 0]}>
            <boxGeometry args={[0.15, 0.52, 0.06]} />
            <meshStandardMaterial color="#B52238" roughness={0.78} />
          </mesh>
          <mesh position={[0, -0.5, 0.005]}>
            <boxGeometry args={[0.17, 0.08, 0.07]} />
            <meshStandardMaterial color="#FFE29A" emissive="#D8BD83" emissiveIntensity={0.4} />
          </mesh>
        </group>

        {/* Left Twig Arm + Red Mitten */}
        <group position={[-0.45, 1.52, 0]} rotation={[0, 0, 0.85]}>
          <mesh position={[0, 0.34, 0]} castShadow>
            <cylinderGeometry args={[0.028, 0.045, 0.72, 7]} />
            <meshStandardMaterial color="#4D3324" roughness={0.92} />
          </mesh>
          <mesh position={[0, 0.72, 0]}>
            <sphereGeometry args={[0.095, 10, 10]} />
            <meshStandardMaterial color="#B52238" roughness={0.75} />
          </mesh>
        </group>

        {/* Right Waving Twig Arm + Red Mitten */}
        <group ref={rightArmRef} position={[0.45, 1.52, 0]} rotation={[0, 0, -0.62]}>
          <mesh position={[0, 0.34, 0]} castShadow>
            <cylinderGeometry args={[0.028, 0.045, 0.72, 7]} />
            <meshStandardMaterial color="#4D3324" roughness={0.92} />
          </mesh>
          <mesh position={[0, 0.72, 0]}>
            <sphereGeometry args={[0.095, 10, 10]} />
            <meshStandardMaterial color="#B52238" roughness={0.75} />
          </mesh>
        </group>

        {/* Expressive Head & Festive Top Hat */}
        <group ref={headRef} position={[0, 2.12, 0]}>
          <mesh castShadow receiveShadow>
            <sphereGeometry args={[0.35, 20, 18]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.86} />
          </mesh>

          {/* Glossy Eyes */}
          {[-0.11, 0.11].map((ex, idx) => (
            <mesh key={idx} position={[ex, 0.09, 0.3]}>
              <sphereGeometry args={[0.044, 10, 10]} />
              <meshStandardMaterial color="#121620" roughness={0.25} />
            </mesh>
          ))}

          {/* Rosy Cheeks */}
          {[-0.18, 0.18].map((cx, idx) => (
            <mesh key={idx} position={[cx, -0.02, 0.28]}>
              <sphereGeometry args={[0.048, 10, 10]} />
              <meshStandardMaterial color="#F28C96" roughness={0.8} transparent opacity={0.85} />
            </mesh>
          ))}

          {/* Carrot Nose */}
          <mesh position={[0, 0.02, 0.46]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.06, 0.34, 10]} />
            <meshStandardMaterial color="#EE7B2D" roughness={0.65} />
          </mesh>

          {/* Coal Smile */}
          {[-0.11, -0.055, 0, 0.055, 0.11].map((sx, idx) => (
            <mesh key={idx} position={[sx, -0.12 + Math.pow(sx / 0.11, 2) * 0.035, 0.31]}>
              <sphereGeometry args={[0.022, 8, 8]} />
              <meshStandardMaterial color="#1A1F2B" roughness={0.7} />
            </mesh>
          ))}

          {/* Top Hat with Gold Band & Glowing Star Emblem */}
          <group position={[0, 0.31, -0.02]} rotation={[-0.08, 0, 0.08]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.42, 0.42, 0.055, 18]} />
              <meshStandardMaterial color="#182034" roughness={0.75} />
            </mesh>
            <mesh position={[0, 0.24, 0]} castShadow>
              <cylinderGeometry args={[0.26, 0.29, 0.46, 16]} />
              <meshStandardMaterial color="#1C263E" roughness={0.75} />
            </mesh>
            <mesh position={[0, 0.07, 0]}>
              <cylinderGeometry args={[0.295, 0.298, 0.09, 16]} />
              <meshStandardMaterial
                color="#FFE29A"
                emissive="#D8BD83"
                emissiveIntensity={0.7}
                metalness={0.6}
                roughness={0.25}
              />
            </mesh>
            <mesh position={[0.18, 0.1, 0.24]}>
              <octahedronGeometry args={[0.06, 0]} />
              <meshStandardMaterial
                color="#FFF5D6"
                emissive="#7CF2DF"
                emissiveIntensity={2.0}
                toneMapped={false}
              />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
