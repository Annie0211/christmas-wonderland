import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Instanced Snow-Covered Pine Forest (115 trees in 4 draw calls)
 * + Enchanted Forest Glowing Crystal Mushrooms, Crystal Flora Plants,
 * and Floating Golden Fairytale Energy Particles.
 */
export default function PineForest({ quality = 'high' }) {
  const trunkRef = useRef();
  const tier1Ref = useRef();
  const tier2Ref = useRef();
  const tier3Ref = useRef();
  const firefliesRef = useRef();
  const magicMotesRef = useRef();

  const trees = useMemo(() => {
    let seed = 20251225;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    const list = [];
    const isBlocked = (x, z) => {
      if (Math.hypot(x, z) < 13.5) return true;
      if (Math.abs(x) < 5.5 && z > 8 && z < 32) return true;
      if (Math.hypot(x + 19, z + 10) < 9.5) return true;
      if (Math.hypot(x + 18, z - 12) < 7.8) return true;
      if (Math.hypot(x - 18, z - 12) < 8.5) return true;
      if (Math.hypot(x, z + 24) < 8.2) return true;
      if (Math.hypot(x + 7.5, z - 22.5) < 5.2) return true;
      if (Math.hypot(x - 9.5, z + 28.8) < 6.2) return true;
      if (Math.hypot(x - 25.5, z + 17.5) < 6.5) return true;
      if (Math.hypot(x + 24.5, z + 14.8) < 3.6) return true;
      if (Math.hypot(x - 20.5, z + 11.5) < 4.5) return true;
      if (x > 8 && x < 22 && z < -1 && z > -14) return true;
      if (x < -8 && x > -17 && z < -1 && z > -8) return true;
      if (x > 1 && x < 11 && z < -16 && z > -28) return true;
      return false;
    };

    for (let i = 0; i < 260 && list.length < 115; i++) {
      const angle = rand() * Math.PI * 2;
      const radius = 15 + rand() * 34;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      if (isBlocked(x, z)) continue;

      let tooClose = false;
      for (const t of list) {
        if (Math.hypot(t.x - x, t.z - z) < 3.3) {
          tooClose = true;
          break;
        }
      }
      if (tooClose) continue;

      const scale = 0.8 + rand() * 0.72;
      list.push({ x, z, scale, rotY: rand() * Math.PI * 2 });
    }
    return list;
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    trees.forEach((t, idx) => {
      dummy.position.set(t.x, 1.0 * t.scale, t.z);
      dummy.rotation.set(0, t.rotY, 0);
      dummy.scale.set(t.scale, t.scale, t.scale);
      dummy.updateMatrix();
      trunkRef.current?.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(t.x, 2.55 * t.scale, t.z);
      dummy.updateMatrix();
      tier1Ref.current?.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(t.x, 4.15 * t.scale, t.z);
      dummy.updateMatrix();
      tier2Ref.current?.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(t.x, 5.55 * t.scale, t.z);
      dummy.updateMatrix();
      tier3Ref.current?.setMatrixAt(idx, dummy.matrix);
    });

    [trunkRef, tier1Ref, tier2Ref, tier3Ref].forEach((ref) => {
      if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
    });
  }, [trees]);

  // Enchanted Forest Glowing Crystal Mushrooms
  const mushrooms = useMemo(
    () => [
      { pos: [17.8, 0, -10.2], color: '#6CE5D5', scale: 1.0 },
      { pos: [18.5, 0, -10.8], color: '#A98CFF', scale: 0.7 },
      { pos: [22.2, 0, -14.0], color: '#F4DCA4', scale: 1.1 },
      { pos: [21.6, 0, -14.7], color: '#6CE5D5', scale: 0.65 },
      { pos: [23.8, 0, -12.6], color: '#A98CFF', scale: 0.9 },
      { pos: [28.2, 0, -14.4], color: '#6CE5D5', scale: 1.15 },
      { pos: [29.4, 0, -19.2], color: '#F4DCA4', scale: 0.95 },
      { pos: [22.0, 0, -19.8], color: '#A98CFF', scale: 0.85 },
    ],
    []
  );

  // Glowing Crystal Plants (translucent prism clusters in the Enchanted Forest & north trail)
  const crystalPlants = useMemo(
    () => [
      { pos: [16.2, 0, -8.5], color: '#7CF2E0', scale: 0.9 },
      { pos: [20.4, 0, -15.8], color: '#B49BFF', scale: 1.1 },
      { pos: [26.8, 0, -12.5], color: '#7CF2E0', scale: 1.0 },
      { pos: [29.8, 0, -16.8], color: '#FFE099', scale: 0.85 },
      { pos: [11.8, 0, -25.4], color: '#7CF2E0', scale: 0.95 },
      { pos: [7.2, 0, -25.6], color: '#B49BFF', scale: 0.95 },
    ],
    []
  );

  const fireflyCount = quality === 'low' ? 24 : quality === 'balanced' ? 45 : 64;
  const fireflyBase = useMemo(() => {
    const arr = new Float32Array(fireflyCount * 3);
    for (let i = 0; i < fireflyCount; i++) {
      arr[i * 3] = 15 + Math.random() * 19;
      arr[i * 3 + 1] = 0.8 + Math.random() * 4.5;
      arr[i * 3 + 2] = -6 - Math.random() * 18;
    }
    return arr;
  }, [fireflyCount]);

  // Ambient floating golden magic motes drifting gently across the plaza & cottages
  const magicMoteCount = quality === 'low' ? 24 : quality === 'balanced' ? 56 : 90;
  const magicMoteBase = useMemo(() => {
    const arr = new Float32Array(magicMoteCount * 3);
    for (let i = 0; i < magicMoteCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 3 + Math.random() * 26;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = 0.6 + Math.random() * 6.5;
      arr[i * 3 + 2] = Math.sin(a) * r;
    }
    return arr;
  }, [magicMoteCount]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (firefliesRef.current) {
      const pos = firefliesRef.current.geometry.attributes.position;
      for (let i = 0; i < fireflyCount; i++) {
        const bx = fireflyBase[i * 3];
        const by = fireflyBase[i * 3 + 1];
        const bz = fireflyBase[i * 3 + 2];
        pos.setXYZ(
          i,
          bx + Math.sin(t * 0.8 + i) * 0.85,
          by + Math.sin(t * 1.4 + i * 1.7) * 0.45,
          bz + Math.cos(t * 0.7 + i * 0.9) * 0.85
        );
      }
      pos.needsUpdate = true;
    }

    if (magicMotesRef.current) {
      const pos = magicMotesRef.current.geometry.attributes.position;
      for (let i = 0; i < magicMoteCount; i++) {
        const bx = magicMoteBase[i * 3];
        const by = magicMoteBase[i * 3 + 1];
        const bz = magicMoteBase[i * 3 + 2];
        pos.setXYZ(
          i,
          bx + Math.cos(t * 0.45 + i * 0.7) * 0.6,
          by + Math.sin(t * 0.9 + i * 1.3) * 0.55,
          bz + Math.sin(t * 0.5 + i * 0.9) * 0.6
        );
      }
      pos.needsUpdate = true;
    }
  });

  return (
    <group>
      <instancedMesh ref={trunkRef} args={[null, null, trees.length]} castShadow>
        <cylinderGeometry args={[0.22, 0.34, 2.0, 7]} />
        <meshStandardMaterial color="#422E23" roughness={0.95} />
      </instancedMesh>

      <instancedMesh ref={tier1Ref} args={[null, null, trees.length]} castShadow receiveShadow>
        <coneGeometry args={[1.95, 2.4, 8]} />
        <meshStandardMaterial color="#27473E" roughness={0.88} />
      </instancedMesh>

      <instancedMesh ref={tier2Ref} args={[null, null, trees.length]} castShadow>
        <coneGeometry args={[1.5, 2.2, 8]} />
        <meshStandardMaterial color="#345A4F" roughness={0.88} />
      </instancedMesh>

      <instancedMesh ref={tier3Ref} args={[null, null, trees.length]}>
        <coneGeometry args={[1.02, 1.85, 8]} />
        <meshStandardMaterial color="#DCE8F4" roughness={0.92} />
      </instancedMesh>

      {/* Enchanted Forest Glowing Crystal Mushrooms */}
      {mushrooms.map((m, idx) => (
        <group key={idx} position={m.pos} scale={m.scale}>
          <mesh position={[0, 0.35, 0]}>
            <cylinderGeometry args={[0.09, 0.14, 0.7, 8]} />
            <meshStandardMaterial color="#D9E2EC" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.74, 0]}>
            <sphereGeometry args={[0.42, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
            <meshStandardMaterial
              color={m.color}
              emissive={m.color}
              emissiveIntensity={1.65}
              roughness={0.35}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Glowing Crystal Plants */}
      {crystalPlants.map((cp, idx) => (
        <group key={idx} position={cp.pos} scale={cp.scale}>
          <mesh position={[0, 0.52, 0]} rotation={[0.08, idx, 0.08]}>
            <coneGeometry args={[0.18, 1.05, 5]} />
            <meshStandardMaterial
              color={cp.color}
              emissive={cp.color}
              emissiveIntensity={1.45}
              roughness={0.2}
              metalness={0.15}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0.2, 0.35, 0.12]} rotation={[-0.2, 0.4, -0.45]}>
            <coneGeometry args={[0.12, 0.72, 5]} />
            <meshStandardMaterial
              color={cp.color}
              emissive={cp.color}
              emissiveIntensity={1.35}
              roughness={0.2}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[-0.18, 0.3, -0.1]} rotation={[0.22, -0.3, 0.42]}>
            <coneGeometry args={[0.11, 0.62, 5]} />
            <meshStandardMaterial
              color={cp.color}
              emissive={cp.color}
              emissiveIntensity={1.35}
              roughness={0.2}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Enchanted Forest Floating Fireflies */}
      <points ref={firefliesRef} key={`fireflies-${fireflyCount}`}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={fireflyCount}
            array={fireflyBase.slice()}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.28}
          color="#FFE396"
          transparent
          opacity={0.9}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Village & Forest Floating Golden Magic Motes */}
      <points ref={magicMotesRef} key={`magic-motes-${magicMoteCount}`}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={magicMoteCount}
            array={magicMoteBase.slice()}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.22}
          color="#F7DFA4"
          transparent
          opacity={0.72}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
