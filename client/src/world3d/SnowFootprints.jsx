import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../store/useGameStore';

const MAX_FOOTPRINTS = 48;
const STEP_DISTANCE = 0.72;
const FADE_DURATION = 9.0;

/**
 * Lightweight instanced snow footprints trailing behind the walking player.
 */
export default function SnowFootprints() {
  const meshRef = useRef();
  const lastStepPos = useRef(new THREE.Vector3(0, 0, 15.5));
  const stepSide = useRef(1);
  const headIdx = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const prints = useMemo(
    () =>
      Array.from({ length: MAX_FOOTPRINTS }, () => ({
        x: 0,
        z: 0,
        yaw: 0,
        bornAt: -999,
      })),
    []
  );

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;
    const { playerPosition, playerYaw, sittingBench } = useGameStore.getState();

    if (!sittingBench) {
      const dx = playerPosition[0] - lastStepPos.current.x;
      const dz = playerPosition[2] - lastStepPos.current.z;
      const dist = Math.hypot(dx, dz);

      if (dist >= STEP_DISTANCE && dist < 4.5) {
        lastStepPos.current.set(playerPosition[0], 0, playerPosition[2]);
        const sideOffset = stepSide.current * 0.16;
        stepSide.current *= -1;

        const rightX = Math.cos(playerYaw);
        const rightZ = -Math.sin(playerYaw);

        const slot = prints[headIdx.current];
        slot.x = playerPosition[0] + rightX * sideOffset;
        slot.z = playerPosition[2] + rightZ * sideOffset;
        slot.yaw = playerYaw;
        slot.bornAt = t;

        headIdx.current = (headIdx.current + 1) % MAX_FOOTPRINTS;
      }
    }

    for (let i = 0; i < MAX_FOOTPRINTS; i++) {
      const p = prints[i];
      const age = t - p.bornAt;
      if (age < 0 || age > FADE_DURATION) {
        dummy.position.set(0, -10, 0);
        dummy.scale.setScalar(0.001);
      } else {
        const life = 1 - age / FADE_DURATION;
        dummy.position.set(p.x, 0.052, p.z);
        dummy.rotation.set(-Math.PI / 2, 0, p.yaw);
        dummy.scale.set(0.14 * life, 0.24 * life, 1);
      }
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, MAX_FOOTPRINTS]} frustumCulled={false}>
      <circleGeometry args={[1, 10]} />
      <meshBasicMaterial
        color="#9CB4D4"
        transparent
        opacity={0.48}
        depthWrite={false}
      />
    </instancedMesh>
  );
}
