import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Instanced Snow-Covered Pine Forest (115 trees in 4 draw calls!)
 * + Enchanted Forest Glowing Crystal Mushrooms & Floating Golden Fireflies.
 */
export default function PineForest({ quality = 'high' }) {
  const trunkRef = useRef();
  const tier1Ref = useRef();
  const tier2Ref = useRef();
  const tier3Ref = useRef();
  const firefliesRef = useRef();

  // Deterministic pseudo-random generator so village forest layout stays consistent
  const trees = useMemo(() => {
    let seed = 20251225;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    const list = [];
    // Clear zones where trees must NOT spawn (paths, cottages, plaza, pond, secret door)
    const isBlocked = (x, z) => {
      if (Math.hypot(x, z) < 13.5) return true; // Plaza
      if (Math.abs(x) < 5.5 && z > 8 && z < 32) return true; // South entrance road
      if (Math.hypot(x + 19, z + 10) < 9.5) return true; // Santa's Workshop
      if (Math.hypot(x + 18, z - 12) < 7.8) return true; // Cocoa Bakery
      if (Math.hypot(x - 18, z - 12) < 8.5) return true; // Bellmaker + Crystal Bell garden
      if (Math.hypot(x, z + 24) < 8.2) return true; // Toymaker's Inn
      if (Math.hypot(x + 7.5, z - 22.5) < 5.2) return true; // Starlight Gazebo
      if (Math.hypot(x - 9.5, z + 28.8) < 6.2) return true; // Hidden Starlight Door
      if (Math.hypot(x - 25.5, z + 17.5) < 6.5) return true; // Frozen Wishing Pond
      if (Math.hypot(x + 24.5, z + 14.8) < 3.6) return true; // Golden Key alcove
      if (Math.hypot(x - 20.5, z + 11.5) < 4.5) return true; // Enchanted Forest clearing
      // Main diagonal paths clearance
      if (x > 8 && x < 22 && z < -1 && z > -14) return true;
      if (x < -8 && x > -17 && z < -1 && z > -8) return true;
      if (x > 1 && x < 11 && z < -16 && z > -28) return true;
      return false;
    };

    // Outer perimeter forest ring + Enchanted Forest eastern cluster
    for (let i = 0; i < 260 && list.length < 115; i++) {
      const angle = rand() * Math.PI * 2;
      const radius = 15 + rand() * 34;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      if (isBlocked(x, z)) continue;

      // Avoid overlapping existing trees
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
      // Trunk
      dummy.position.set(t.x, 1.0 * t.scale, t.z);
      dummy.rotation.set(0, t.rotY, 0);
      dummy.scale.set(t.scale, t.scale, t.scale);
      dummy.updateMatrix();
      trunkRef.current?.setMatrixAt(idx, dummy.matrix);

      // Lower bough
      dummy.position.set(t.x, 2.55 * t.scale, t.z);
      dummy.updateMatrix();
      tier1Ref.current?.setMatrixAt(idx, dummy.matrix);

      // Mid bough
      dummy.position.set(t.x, 4.15 * t.scale, t.z);
      dummy.updateMatrix();
      tier2Ref.current?.setMatrixAt(idx, dummy.matrix);

      // Snow-topped crown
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

  // Drifting golden fireflies in the Enchanted Forest
  const fireflyCount = quality === 'low' ? 24 : 58;
  const fireflyBase = useMemo(() => {
    const arr = new Float32Array(fireflyCount * 3);
    for (let i = 0; i < fireflyCount; i++) {
      arr[i * 3] = 15 + Math.random() * 19;
      arr[i * 3 + 1] = 0.8 + Math.random() * 4.5;
      arr[i * 3 + 2] = -6 - Math.random() * 18;
    }
    return arr;
  }, [fireflyCount]);

  useFrame((state) => {
    if (!firefliesRef.current) return;
    const t = state.clock.elapsedTime;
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
  });

  return (
    <group>
      {/* Instanced Trunks */}
      <instancedMesh ref={trunkRef} args={[null, null, trees.length]} castShadow>
        <cylinderGeometry args={[0.22, 0.34, 2.0, 7]} />
        <meshStandardMaterial color="#422E23" roughness={0.95} />
      </instancedMesh>

      {/* Instanced Lower Pine Tier */}
      <instancedMesh ref={tier1Ref} args={[null, null, trees.length]} castShadow receiveShadow>
        <coneGeometry args={[1.95, 2.4, 8]} />
        <meshStandardMaterial color="#27473E" roughness={0.88} />
      </instancedMesh>

      {/* Instanced Middle Pine Tier */}
      <instancedMesh ref={tier2Ref} args={[null, null, trees.length]} castShadow>
        <coneGeometry args={[1.5, 2.2, 8]} />
        <meshStandardMaterial color="#345A4F" roughness={0.88} />
      </instancedMesh>

      {/* Instanced Snow-Frosted Crown Tier */}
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
        />
      </points>
    </group>
  );
}
