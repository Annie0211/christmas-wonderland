import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Ornate Victorian Street Lanterns lining the village paths & Christmas Plaza,
 * with soft volumetric light cones, festive ribbons, and an evergreen gateway arch.
 */
export default function LanternsAndLights({ quality = 'high' }) {
  const spritesRef = useRef([]);
  const archBulbsRef = useRef([]);

  const glowTexture = useMemo(() => {
    const size = 96;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 224, 150, 0.82)');
    grad.addColorStop(0.4, 'rgba(255, 196, 102, 0.3)');
    grad.addColorStop(1, 'rgba(255, 196, 102, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      glowTexture.dispose();
    };
  }, [glowTexture]);

  const lanternPositions = useMemo(
    () => [
      // South Entrance Promenade
      [-3.3, 21.5],
      [3.3, 21.5],
      [-3.3, 14.5],
      [3.3, 14.5],
      // Plaza Perimeter Ring
      [-7.6, 7.6],
      [7.6, 7.6],
      [-10.4, 0],
      [10.4, 0],
      [-7.6, -7.6],
      [7.6, -7.6],
      // Path to Santa's Workshop
      [-12.2, -3.2],
      [-15.2, -2.2],
      // Path to Enchanted Forest
      [14.2, -5.6],
      [19.2, -8.5],
      // Path to Toymaker's Inn & Starlight Door
      [-3.0, -16.5],
      [3.0, -16.5],
      [6.2, -23.5],
      // Side Cottages
      [-12.5, 9.2],
      [12.5, 9.2],
    ],
    []
  );

  const archBulbs = useMemo(() => {
    const arr = [];
    const radius = 3.3;
    const count = 13;
    for (let i = 0; i < count; i++) {
      const angle = (i / (count - 1)) * Math.PI;
      const x = Math.cos(angle) * radius;
      const y = 3.7 + Math.sin(angle) * radius;
      arr.push([x, y, 0.1]);
    }
    return arr;
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    spritesRef.current.forEach((sprite, idx) => {
      if (!sprite) return;
      const flicker = 0.66 + 0.12 * Math.sin(t * 3.8 + idx * 1.7) + 0.05 * Math.cos(t * 8.1 + idx);
      sprite.material.opacity = flicker;
      const s = 2.35 + 0.18 * Math.sin(t * 3.8 + idx * 1.7);
      sprite.scale.set(s, s, 1);
    });
    archBulbsRef.current.forEach((bulb, idx) => {
      if (!bulb) return;
      bulb.material.emissiveIntensity = 2.0 + 0.85 * Math.sin(t * 2.8 + idx * 0.7);
    });
  });

  return (
    <group>
      {/* Street Lamps */}
      {lanternPositions.map(([x, z], idx) => (
        <group key={idx} position={[x, 0, z]}>
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.16, 0.24, 0.5, 8]} />
            <meshStandardMaterial color="#1A2236" metalness={0.65} roughness={0.45} />
          </mesh>
          <mesh position={[0, 1.95, 0]} castShadow>
            <cylinderGeometry args={[0.075, 0.1, 3.2, 8]} />
            <meshStandardMaterial color="#1E2840" metalness={0.65} roughness={0.4} />
          </mesh>
          <mesh position={[0, 3.45, 0]}>
            <cylinderGeometry args={[0.22, 0.12, 0.15, 6]} />
            <meshStandardMaterial color="#D8BD83" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0, 3.78, 0]}>
            <cylinderGeometry args={[0.24, 0.18, 0.52, 6]} />
            <meshStandardMaterial
              color="#FFF6D6"
              emissive="#FFC766"
              emissiveIntensity={2.6}
              toneMapped={false}
            />
          </mesh>
          <sprite
            ref={(el) => (spritesRef.current[idx] = el)}
            position={[0, 3.78, 0]}
            scale={[2.4, 2.4, 1]}
          >
            <spriteMaterial
              map={glowTexture}
              transparent
              opacity={0.7}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </sprite>
          {/* Soft Volumetric Light Cone beneath Lantern */}
          {quality !== 'low' && (
            <mesh position={[0, 2.05, 0]}>
              <coneGeometry args={[1.45, 3.4, 12, 1, true]} />
              <meshBasicMaterial
                color="#FFD98E"
                transparent
                opacity={quality === 'high' ? 0.065 : 0.045}
                side={THREE.DoubleSide}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
          )}
          {/* Festive Crimson Ribbon Accent */}
          <mesh position={[0, 2.95, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.12, 0.035, 6, 12]} />
            <meshStandardMaterial color="#8B3B51" roughness={0.6} />
          </mesh>
          <mesh position={[0, 4.18, 0]}>
            <coneGeometry args={[0.34, 0.3, 6]} />
            <meshStandardMaterial color="#182034" metalness={0.6} roughness={0.5} />
          </mesh>
          <mesh position={[0, 4.26, 0]}>
            <coneGeometry args={[0.31, 0.22, 6]} />
            <meshStandardMaterial color="#F1F6FC" roughness={0.95} />
          </mesh>
        </group>
      ))}

      {/* Festive Gateway Evergreen Archway at Plaza South Entrance (z = 11.2) */}
      <group position={[0, 0, 11.2]}>
        {[-3.3, 3.3].map((px, pIdx) => (
          <group key={pIdx} position={[px, 0, 0]}>
            <mesh position={[0, 1.85, 0]} castShadow>
              <cylinderGeometry args={[0.14, 0.16, 3.7, 8]} />
              <meshStandardMaterial color="#4A3224" roughness={0.88} />
            </mesh>
            {/* Crimson Decorative Ribbon Bow */}
            <mesh position={[0, 2.9, 0.16]}>
              <boxGeometry args={[0.42, 0.24, 0.1]} />
              <meshStandardMaterial color="#8B3B51" roughness={0.6} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 3.7, 0]}>
          <torusGeometry args={[3.3, 0.16, 8, 28, Math.PI]} />
          <meshStandardMaterial color="#2D5A4B" roughness={0.85} />
        </mesh>
        {/* Center Evergreen Wreath on Arch */}
        <group position={[0, 7.0, 0.12]}>
          <mesh>
            <torusGeometry args={[0.42, 0.1, 8, 20]} />
            <meshStandardMaterial color="#2D5A4B" roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.4, 0.06]}>
            <boxGeometry args={[0.28, 0.28, 0.08]} />
            <meshStandardMaterial color="#A83C52" roughness={0.5} />
          </mesh>
        </group>
        {archBulbs.map(([bx, by, bz], bIdx) => (
          <mesh
            key={bIdx}
            ref={(el) => (archBulbsRef.current[bIdx] = el)}
            position={[bx, by, bz]}
          >
            <sphereGeometry args={[0.095, 8, 8]} />
            <meshStandardMaterial
              color="#FFF4CC"
              emissive={bIdx % 2 === 0 ? '#FFD073' : '#E895A8'}
              emissiveIntensity={2.5}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>

      {/* Strategic Accent Point Lights */}
      <pointLight position={[-15, 4.5, -5]} color="#FFBE6B" intensity={24} distance={18} decay={2} />
      <pointLight position={[22, 3.8, -14]} color="#7EC8E3" intensity={18} distance={20} decay={2} />
      <pointLight position={[0, 4.5, 18]} color="#FFD082" intensity={18} distance={18} decay={2} />
    </group>
  );
}
