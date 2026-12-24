import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import AuroraEffect from './AuroraEffect';
import SantaClaus from './SantaClaus';

/**
 * Secret Christmas Celebration Area (Starlight Sanctum)
 * Features: giant glowing Christmas tree, Santa Claus, Aurora Borealis,
 * frozen reflecting lake, snow-covered mountains, glowing crystals, and floating particles.
 */
export default function SecretArea({ position = [9.5, 0, -68] }) {
  const starRef = useRef();
  const lightsRef = useRef();
  const particlesRef = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const tiers = useMemo(
    () => [
      { y: 3.1, radius: 4.5, height: 3.5 },
      { y: 5.5, radius: 3.7, height: 3.1 },
      { y: 7.7, radius: 2.9, height: 2.8 },
      { y: 9.6, radius: 2.2, height: 2.5 },
      { y: 11.3, radius: 1.5, height: 2.2 },
      { y: 12.7, radius: 0.9, height: 1.8 },
    ],
    []
  );

  const fairyLights = useMemo(() => {
    const pts = [];
    const count = 84;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const y = 1.8 + t * 11.5;
      const r = (1 - t) * 4.3 + 0.3;
      const angle = t * Math.PI * 14;
      pts.push({ x: Math.cos(angle) * r, y, z: Math.sin(angle) * r, phase: i * 0.5 });
    }
    return pts;
  }, []);

  const crystalClusters = useMemo(
    () => [
      { pos: [-11, 0, -10], color: '#72EAD4', scale: 1.4 },
      { pos: [12, 0, -9], color: '#A8D8FF', scale: 1.6 },
      { pos: [-16, 0, 8], color: '#D9B8FF', scale: 1.3 },
      { pos: [16, 0, 7], color: '#FFE184', scale: 1.5 },
      { pos: [-7, 0, -18], color: '#72EAD4', scale: 1.8 },
      { pos: [8, 0, -19], color: '#D9B8FF', scale: 1.5 },
    ],
    []
  );

  const mountains = useMemo(
    () => [
      { pos: [-32, 9, -36], r: 16, h: 22 },
      { pos: [-10, 12, -42], r: 19, h: 28 },
      { pos: [16, 11, -40], r: 18, h: 26 },
      { pos: [36, 9, -32], r: 16, h: 21 },
      { pos: [-38, 8, -10], r: 15, h: 19 },
      { pos: [38, 8, -12], r: 15, h: 20 },
    ],
    []
  );

  const floatingParticles = useMemo(() => {
    const count = 140;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 3 + Math.random() * 25;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = 0.6 + Math.random() * 14;
      arr[i * 3 + 2] = Math.sin(a) * r;
    }
    return arr;
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (starRef.current) {
      starRef.current.rotation.y = t * 0.7;
      starRef.current.position.y = 14.1 + Math.sin(t * 2.0) * 0.12;
    }
    if (lightsRef.current) {
      fairyLights.forEach((pt, idx) => {
        const pulse = 0.75 + 0.35 * Math.sin(t * 3.0 + pt.phase);
        dummy.position.set(pt.x, pt.y, pt.z);
        dummy.scale.setScalar(pulse);
        dummy.updateMatrix();
        lightsRef.current.setMatrixAt(idx, dummy.matrix);
      });
      lightsRef.current.instanceMatrix.needsUpdate = true;
    }
    if (particlesRef.current) {
      particlesRef.current.rotation.y = t * 0.04;
    }
  });

  return (
    <group position={position}>
      {/* Vivid Aurora Borealis Sky Curtain */}
      <AuroraEffect position={[0, 24, -30]} />

      {/* Cheerful Santa Claus beside the Giant Tree */}
      <SantaClaus position={[4.4, 0, 5.4]} rotationY={-0.48} />

      {/* Snowy Open Valley Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} receiveShadow>
        <circleGeometry args={[36, 48]} />
        <meshStandardMaterial color="#DCE8F8" roughness={0.88} />
      </mesh>

      {/* Golden-Lit Sanctuary Ring around Tree */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <ringGeometry args={[5.4, 6.2, 48]} />
        <meshStandardMaterial
          color="#F4DCA4"
          emissive="#FFD073"
          emissiveIntensity={0.45}
          roughness={0.5}
        />
      </mesh>

      {/* Giant Glowing Celestial Christmas Tree */}
      <group>
        <mesh position={[0, 1.5, 0]} castShadow>
          <cylinderGeometry args={[0.6, 0.85, 2.8, 12]} />
          <meshStandardMaterial color="#4A3224" roughness={0.9} />
        </mesh>
        {tiers.map((tier, idx) => (
          <group key={idx} position={[0, tier.y, 0]}>
            <mesh castShadow receiveShadow>
              <coneGeometry args={[tier.radius, tier.height, 18]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? '#1F5C58' : '#286E68'}
                emissive="#184C4E"
                emissiveIntensity={0.28}
                roughness={0.78}
              />
            </mesh>
            <mesh position={[0, -tier.height * 0.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[tier.radius * 0.9, 0.14, 8, 24]} />
              <meshStandardMaterial color="#EFF7FF" roughness={0.9} />
            </mesh>
          </group>
        ))}

        {/* Spiraling Golden & Cyan Lights */}
        <instancedMesh ref={lightsRef} args={[null, null, fairyLights.length]}>
          <sphereGeometry args={[0.11, 8, 8]} />
          <meshStandardMaterial
            color="#FFF7DE"
            emissive="#FFE184"
            emissiveIntensity={3.0}
            toneMapped={false}
          />
        </instancedMesh>

        {/* Radiant Star Topper */}
        <group ref={starRef} position={[0, 14.1, 0]}>
          <mesh>
            <octahedronGeometry args={[0.88, 0]} />
            <meshStandardMaterial
              color="#FFF9E0"
              emissive="#FFE184"
              emissiveIntensity={3.4}
              toneMapped={false}
            />
          </mesh>
          <mesh rotation={[0, Math.PI / 4, Math.PI / 4]}>
            <octahedronGeometry args={[0.7, 0]} />
            <meshStandardMaterial
              color="#E0FFF8"
              emissive="#72EAD4"
              emissiveIntensity={2.6}
              toneMapped={false}
            />
          </mesh>
        </group>

        <pointLight position={[0, 7.5, 0]} color="#FFE29E" intensity={56} distance={38} decay={1.7} />
      </group>

      {/* Peaceful Frozen Reflecting Lake */}
      <group position={[-12, 0.055, 6]}>
        <mesh rotation={[-Math.PI / 2, 0, 0.25]}>
          <circleGeometry args={[7.2, 40]} />
          <meshStandardMaterial
            color="#88D4F2"
            emissive="#3A78B8"
            emissiveIntensity={0.55}
            roughness={0.08}
            metalness={0.85}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0.25]} position={[0, 0.015, 0]}>
          <ringGeometry args={[6.9, 7.8, 40]} />
          <meshStandardMaterial color="#EFF5FC" roughness={0.92} />
        </mesh>
      </group>

      {/* Glowing Crystal Formations */}
      {crystalClusters.map((c, idx) => (
        <group key={idx} position={c.pos} scale={c.scale}>
          <mesh position={[0, 1.1, 0]} rotation={[0.1, 0.3, 0.08]}>
            <coneGeometry args={[0.48, 2.2, 5]} />
            <meshStandardMaterial
              color={c.color}
              emissive={c.color}
              emissiveIntensity={1.6}
              roughness={0.18}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0.48, 0.72, 0.2]} rotation={[-0.15, 0.2, -0.35]}>
            <coneGeometry args={[0.32, 1.45, 5]} />
            <meshStandardMaterial
              color={c.color}
              emissive={c.color}
              emissiveIntensity={1.4}
              roughness={0.2}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Snow-Covered Mountains in Background */}
      {mountains.map((m, idx) => (
        <group key={idx} position={m.pos}>
          <mesh>
            <coneGeometry args={[m.r, m.h, 7]} />
            <meshStandardMaterial color="#273659" roughness={0.92} />
          </mesh>
          <mesh position={[0, m.h * 0.25, 0]}>
            <coneGeometry args={[m.r * 0.56, m.h * 0.52, 7]} />
            <meshStandardMaterial color="#EAF2FC" roughness={0.95} />
          </mesh>
        </group>
      ))}

      {/* Golden Lantern Posts around the Sanctuary */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        const lx = Math.cos(a) * 10.5;
        const lz = Math.sin(a) * 10.5;
        return (
          <group key={i} position={[lx, 0, lz]}>
            <mesh position={[0, 1.5, 0]}>
              <cylinderGeometry args={[0.07, 0.09, 3.0, 8]} />
              <meshStandardMaterial color="#24304C" metalness={0.6} roughness={0.4} />
            </mesh>
            <mesh position={[0, 3.15, 0]}>
              <sphereGeometry args={[0.24, 10, 10]} />
              <meshStandardMaterial
                color="#FFF5D6"
                emissive="#FFD073"
                emissiveIntensity={2.8}
                toneMapped={false}
              />
            </mesh>
          </group>
        );
      })}

      {/* Floating Magical Particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={140}
            array={floatingParticles}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.22}
          color="#FFE8A8"
          transparent
          opacity={0.85}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
