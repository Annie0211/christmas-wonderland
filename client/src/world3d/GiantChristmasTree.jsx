import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Giant Starlight Christmas Tree — Hero Centerpiece at (0, 0, 0)
 * Layered snow-frosted evergreen boughs, spiraling fairy lights, ornaments,
 * radiant spinning star topper with soft glow sprite, and stacked presents.
 */
export default function GiantChristmasTree() {
  const starRef = useRef();
  const lightsMeshRef = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const glowTexture = useMemo(() => {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 245, 200, 0.95)');
    grad.addColorStop(0.35, 'rgba(244, 212, 132, 0.45)');
    grad.addColorStop(1, 'rgba(244, 212, 132, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);

  const tiers = useMemo(
    () => [
      { y: 2.7, radius: 4.2, height: 3.1 },
      { y: 4.8, radius: 3.55, height: 2.9 },
      { y: 6.7, radius: 2.85, height: 2.65 },
      { y: 8.45, radius: 2.2, height: 2.4 },
      { y: 10.0, radius: 1.55, height: 2.1 },
      { y: 11.35, radius: 0.95, height: 1.8 },
    ],
    []
  );

  // Spiraling golden fairy lights around the tree silhouette
  const fairyLights = useMemo(() => {
    const pts = [];
    const count = 90;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const y = 1.65 + t * 10.3;
      const r = (1 - t) * 4.0 + 0.3;
      const angle = t * Math.PI * 14;
      pts.push({
        x: Math.cos(angle) * r,
        y,
        z: Math.sin(angle) * r,
        phase: i * 0.45,
      });
    }
    return pts;
  }, []);

  // Festive ornaments around each tier
  const ornaments = useMemo(() => {
    const list = [];
    const colors = ['#9B3B54', '#E2C37B', '#F3E8D2', '#C95A72', '#5A8D7B'];
    tiers.forEach((tier, tIdx) => {
      const count = Math.max(5, 13 - tIdx * 2);
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + tIdx * 0.55;
        const r = tier.radius * 0.87;
        list.push({
          pos: [Math.cos(angle) * r, tier.y - tier.height * 0.34, Math.sin(angle) * r],
          color: colors[(i + tIdx) % colors.length],
          scale: 0.21 - tIdx * 0.015,
        });
      }
    });
    return list;
  }, [tiers]);

  // Wrapped presents stacked around tree base
  const presents = useMemo(
    () => [
      { pos: [2.4, 0.55, 2.3], size: [1.1, 1.0, 1.1], color: '#8B3B51', ribbon: '#D8BD83', rot: 0.3 },
      { pos: [3.2, 0.4, 1.1], size: [0.85, 0.72, 0.85], color: '#263B62', ribbon: '#F3E8D2', rot: -0.4 },
      { pos: [-2.6, 0.6, 2.1], size: [1.2, 1.1, 1.0], color: '#536C61', ribbon: '#D8BD83', rot: 0.7 },
      { pos: [-1.4, 0.42, 3.1], size: [0.9, 0.76, 0.9], color: '#D8BD83', ribbon: '#8B3B51', rot: 0.15 },
      { pos: [0.8, 0.48, -3.2], size: [1.05, 0.88, 1.05], color: '#8B3B51', ribbon: '#F3E8D2', rot: -0.25 },
      { pos: [-2.7, 0.5, -2.0], size: [1.0, 0.92, 1.0], color: '#263B62', ribbon: '#D8BD83', rot: 0.55 },
      { pos: [2.7, 0.48, -2.0], size: [0.95, 0.85, 1.15], color: '#536C61', ribbon: '#F4DCA4', rot: -0.6 },
    ],
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (starRef.current) {
      starRef.current.rotation.y = t * 0.65;
      starRef.current.position.y = 12.7 + Math.sin(t * 2.2) * 0.08;
    }
    if (lightsMeshRef.current) {
      fairyLights.forEach((pt, idx) => {
        const pulse = 0.78 + 0.32 * Math.sin(t * 3.1 + pt.phase);
        dummy.position.set(pt.x, pt.y, pt.z);
        dummy.scale.setScalar(pulse);
        dummy.updateMatrix();
        lightsMeshRef.current.setMatrixAt(idx, dummy.matrix);
      });
      lightsMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Decorative Stone Planter Ring */}
      <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[3.85, 4.1, 0.75, 24]} />
        <meshStandardMaterial color="#38496B" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.78, 0]}>
        <cylinderGeometry args={[3.94, 3.94, 0.14, 24]} />
        <meshStandardMaterial color="#EAF1FA" roughness={0.9} />
      </mesh>

      {/* Tree Trunk */}
      <mesh position={[0, 1.4, 0]} castShadow>
        <cylinderGeometry args={[0.58, 0.8, 2.4, 12]} />
        <meshStandardMaterial color="#4A3224" roughness={0.95} />
      </mesh>

      {/* Lush Snow-Frosted Evergreen Tiers */}
      {tiers.map((tier, idx) => (
        <group key={idx} position={[0, tier.y, 0]}>
          <mesh castShadow receiveShadow>
            <coneGeometry args={[tier.radius, tier.height, 16]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#275245' : '#316052'}
              roughness={0.84}
            />
          </mesh>
          {/* Horizontal Snow-Frosted Bough Rim */}
          <mesh
            position={[0, -tier.height * 0.46, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <torusGeometry args={[tier.radius * 0.9, 0.14, 8, 24]} />
            <meshStandardMaterial color="#EAF2FB" roughness={0.94} />
          </mesh>
        </group>
      ))}

      {/* Instanced Spiraling Fairy Lights */}
      <instancedMesh
        ref={lightsMeshRef}
        args={[null, null, fairyLights.length]}
      >
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshStandardMaterial
          color="#FFF3C8"
          emissive="#FFCE73"
          emissiveIntensity={2.8}
          toneMapped={false}
        />
      </instancedMesh>

      {/* Festive Ornaments */}
      {ornaments.map((orn, idx) => (
        <mesh key={idx} position={orn.pos}>
          <sphereGeometry args={[orn.scale, 10, 10]} />
          <meshStandardMaterial
            color={orn.color}
            roughness={0.22}
            metalness={0.72}
            emissive={orn.color}
            emissiveIntensity={0.28}
          />
        </mesh>
      ))}

      {/* Radiant Spinning Star Topper */}
      <group ref={starRef} position={[0, 12.7, 0]}>
        <mesh>
          <octahedronGeometry args={[0.78, 0]} />
          <meshStandardMaterial
            color="#FFF7DC"
            emissive="#FFD97D"
            emissiveIntensity={3.2}
            toneMapped={false}
          />
        </mesh>
        <mesh rotation={[0, Math.PI / 4, Math.PI / 4]}>
          <octahedronGeometry args={[0.62, 0]} />
          <meshStandardMaterial
            color="#FFF7DC"
            emissive="#F4DCA4"
            emissiveIntensity={2.4}
            toneMapped={false}
          />
        </mesh>
        {/* Soft additive radial glow sprite */}
        <sprite scale={[4.4, 4.4, 1]}>
          <spriteMaterial
            map={glowTexture}
            color="#FFE6A3"
            transparent
            opacity={0.75}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      </group>

      {/* Warm Plaza Tree Light */}
      <pointLight
        position={[0, 6.2, 0]}
        color="#FFCA7A"
        intensity={48}
        distance={30}
        decay={1.8}
      />

      {/* Wrapped Presents Around the Base */}
      {presents.map((gift, idx) => (
        <group key={idx} position={gift.pos} rotation={[0, gift.rot, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={gift.size} />
            <meshStandardMaterial color={gift.color} roughness={0.55} />
          </mesh>
          <mesh>
            <boxGeometry args={[gift.size[0] + 0.04, gift.size[1] + 0.04, 0.16]} />
            <meshStandardMaterial color={gift.ribbon} roughness={0.35} metalness={0.35} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.16, gift.size[1] + 0.04, gift.size[2] + 0.04]} />
            <meshStandardMaterial color={gift.ribbon} roughness={0.35} metalness={0.35} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
