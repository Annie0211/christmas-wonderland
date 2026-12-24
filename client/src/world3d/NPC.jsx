import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { WORLD_COLLIDERS } from '../data/worldData';
import { npcLivePositions } from '../data/npcData';
import { useGameStore } from '../store/useGameStore';

const NPC_RADIUS = 0.55;

function avoidObstacles(x, z) {
  let nx = x;
  let nz = z;
  for (const col of WORLD_COLLIDERS) {
    if (col.type === 'circle') {
      const dx = nx - col.x;
      const dz = nz - col.z;
      const minDist = col.r + NPC_RADIUS;
      const distSq = dx * dx + dz * dz;
      if (distSq < minDist * minDist && distSq > 1e-6) {
        const dist = Math.sqrt(distSq);
        const push = minDist - dist;
        nx += (dx / dist) * push;
        nz += (dz / dist) * push;
      }
    } else if (col.type === 'box') {
      const cx = Math.max(col.x - col.hx, Math.min(nx, col.x + col.hx));
      const cz = Math.max(col.z - col.hz, Math.min(nz, col.z + col.hz));
      const dx = nx - cx;
      const dz = nz - cz;
      const distSq = dx * dx + dz * dz;
      if (distSq < NPC_RADIUS * NPC_RADIUS && distSq > 1e-6) {
        const dist = Math.sqrt(distSq);
        const push = NPC_RADIUS - dist;
        nx += (dx / dist) * push;
        nz += (dz / dist) * push;
      }
    }
  }
  return [nx, nz];
}

function CharacterVisual({ type, refs }) {
  const { bodyRef, headRef, leftLegRef, rightLegRef, leftArmRef, rightArmRef } = refs;

  if (type === 'snowman') {
    return (
      <group ref={bodyRef}>
        <mesh position={[0, 0.48, 0]} castShadow>
          <sphereGeometry args={[0.5, 12, 12]} />
          <meshStandardMaterial color="#F2F7FC" roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.12, 0]} castShadow>
          <sphereGeometry args={[0.37, 12, 12]} />
          <meshStandardMaterial color="#F2F7FC" roughness={0.9} />
        </mesh>
        <group ref={headRef} position={[0, 1.62, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.26, 12, 12]} />
            <meshStandardMaterial color="#F2F7FC" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.055, 0.26, 8]} />
            <meshStandardMaterial color="#E87D3E" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.24, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.05, 12]} />
            <meshStandardMaterial color="#1A2238" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.4, 0]}>
            <cylinderGeometry args={[0.18, 0.2, 0.32, 12]} />
            <meshStandardMaterial color="#1A2238" roughness={0.8} />
          </mesh>
        </group>
        {/* Scarf */}
        <mesh position={[0, 1.38, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.25, 0.065, 8, 16]} />
          <meshStandardMaterial color="#A83C52" roughness={0.85} />
        </mesh>
        {/* Twig Arms */}
        <group ref={leftArmRef} position={[-0.36, 1.18, 0]}>
          <mesh position={[-0.18, 0, 0]} rotation={[0, 0, 0.4]}>
            <cylinderGeometry args={[0.03, 0.04, 0.45, 6]} />
            <meshStandardMaterial color="#4A3224" roughness={0.9} />
          </mesh>
        </group>
        <group ref={rightArmRef} position={[0.36, 1.18, 0]}>
          <mesh position={[0.18, 0, 0]} rotation={[0, 0, -0.4]}>
            <cylinderGeometry args={[0.03, 0.04, 0.45, 6]} />
            <meshStandardMaterial color="#4A3224" roughness={0.9} />
          </mesh>
        </group>
      </group>
    );
  }

  const palette = {
    elf: { coat: '#2D6A4F', trim: '#A83C52', hat: '#2D6A4F', scale: 0.88 },
    child: { coat: '#8B3B51', trim: '#F4DCA4', hat: '#3D5A80', scale: 0.78 },
    villager: { coat: '#2B4162', trim: '#D8BD83', hat: '#6B364C', scale: 0.98 },
    helper: { coat: '#3E6B5C', trim: '#D8BD83', hat: '#8B3B51', scale: 0.96 },
  }[type] || { coat: '#2B4162', trim: '#D8BD83', hat: '#6B364C', scale: 0.95 };

  return (
    <group ref={bodyRef} scale={palette.scale}>
      {/* Legs */}
      <group ref={leftLegRef} position={[-0.14, 0.42, 0]}>
        <mesh position={[0, -0.21, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.09, 0.42, 8]} />
          <meshStandardMaterial color="#1A2238" roughness={0.85} />
        </mesh>
      </group>
      <group ref={rightLegRef} position={[0.14, 0.42, 0]}>
        <mesh position={[0, -0.21, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.09, 0.42, 8]} />
          <meshStandardMaterial color="#1A2238" roughness={0.85} />
        </mesh>
      </group>

      {/* Winter Coat / Tunic */}
      <mesh position={[0, 0.94, 0]} castShadow>
        <coneGeometry args={[0.38, 1.04, 12]} />
        <meshStandardMaterial color={palette.coat} roughness={0.78} />
      </mesh>
      {/* Trim */}
      <mesh position={[0, 0.46, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.36, 0.04, 8, 16]} />
        <meshStandardMaterial color={palette.trim} roughness={0.5} />
      </mesh>
      {/* Scarf */}
      <mesh position={[0, 1.38, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.2, 0.065, 8, 16]} />
        <meshStandardMaterial color={palette.trim} roughness={0.8} />
      </mesh>

      {/* Head & Hat */}
      <group ref={headRef} position={[0, 1.62, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.22, 12, 12]} />
          <meshStandardMaterial color="#F3DCC4" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.24, -0.02]} rotation={[-0.14, 0, 0]} castShadow>
          <coneGeometry args={[0.24, 0.45, 10]} />
          <meshStandardMaterial color={palette.hat} roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.22, 0.045, 8, 16]} />
          <meshStandardMaterial color="#F3E8D2" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.46, -0.06]}>
          <sphereGeometry args={[0.065, 8, 8]} />
          <meshStandardMaterial color="#F4DCA4" roughness={0.5} />
        </mesh>
      </group>

      {/* Arms */}
      <group ref={leftArmRef} position={[-0.29, 1.28, 0]}>
        <mesh position={[0, -0.2, 0]} castShadow>
          <cylinderGeometry args={[0.065, 0.075, 0.4, 8]} />
          <meshStandardMaterial color={palette.coat} roughness={0.8} />
        </mesh>
      </group>
      <group ref={rightArmRef} position={[0.29, 1.28, 0]}>
        <mesh position={[0, -0.2, 0]} castShadow>
          <cylinderGeometry args={[0.065, 0.075, 0.4, 8]} />
          <meshStandardMaterial color={palette.coat} roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Animated Living NPC with smooth patrol, obstacle avoidance,
 * waving/celebrating, and proximity name badge.
 */
export default function NPC({ npc }) {
  const groupRef = useRef();
  const bodyRef = useRef();
  const headRef = useRef();
  const leftLegRef = useRef();
  const rightLegRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();

  const posRef = useRef({ x: npc.waypoints[0][0], z: npc.waypoints[0][1] });
  const yawRef = useRef(0);
  const wpIdxRef = useRef(1 % npc.waypoints.length);
  const pauseTimerRef = useRef(0);
  const walkCycleRef = useRef(Math.random() * 6);
  const [showTag, setShowTag] = useState(false);
  const tagStateRef = useRef(false);
  const anyModalOpen = useGameStore((s) => s.hasAnyModalOpen());

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const store = useGameStore.getState();
    const pPos = store.playerPosition;
    const distToPlayer = Math.hypot(pPos[0] - posRef.current.x, pPos[2] - posRef.current.z);
    const isNear = distToPlayer < 7.5;

    if (isNear !== tagStateRef.current) {
      tagStateRef.current = isNear;
      setShowTag(isNear);
    }

    const isTalking = store.activeNpcModal?.id === npc.id;
    const shouldPause = isTalking || distToPlayer < 2.6 || pauseTimerRef.current > 0;

    if (pauseTimerRef.current > 0) {
      pauseTimerRef.current -= dt;
    }

    let isMoving = false;
    if (!shouldPause && npc.waypoints.length > 1) {
      const target = npc.waypoints[wpIdxRef.current];
      const dx = target[0] - posRef.current.x;
      const dz = target[1] - posRef.current.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 0.35) {
        wpIdxRef.current = (wpIdxRef.current + 1) % npc.waypoints.length;
        pauseTimerRef.current = 1.6 + Math.random() * 1.8;
      } else {
        isMoving = true;
        const step = Math.min(dist, npc.speed * dt);
        const nx = posRef.current.x + (dx / dist) * step;
        const nz = posRef.current.z + (dz / dist) * step;
        const [safeX, safeZ] = avoidObstacles(nx, nz);
        posRef.current.x = safeX;
        posRef.current.z = safeZ;

        const targetYaw = Math.atan2(dx, dz);
        let diff = targetYaw - yawRef.current;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        yawRef.current += diff * Math.min(1, dt * 6);
      }
    } else if (isNear) {
      // Turn gently toward the player when nearby
      const targetYaw = Math.atan2(pPos[0] - posRef.current.x, pPos[2] - posRef.current.z);
      let diff = targetYaw - yawRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      yawRef.current += diff * Math.min(1, dt * 5);
    }

    // Update shared live position for interaction prompt
    npcLivePositions[npc.id].x = posRef.current.x;
    npcLivePositions[npc.id].z = posRef.current.z;

    if (groupRef.current) {
      groupRef.current.position.set(posRef.current.x, 0, posRef.current.z);
      groupRef.current.rotation.y = yawRef.current;
    }

    // Procedural animations
    if (isMoving) {
      walkCycleRef.current += dt * 7.2;
      const swing = Math.sin(walkCycleRef.current) * 0.45;
      if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
      if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.6;
      if (rightArmRef.current) rightArmRef.current.rotation.x = swing * 0.6;
      if (bodyRef.current) bodyRef.current.position.y = Math.abs(Math.sin(walkCycleRef.current)) * 0.05;
      if (headRef.current) headRef.current.rotation.y = Math.sin(t * 1.2) * 0.1;
    } else {
      if (leftLegRef.current) leftLegRef.current.rotation.x *= 0.85;
      if (rightLegRef.current) rightLegRef.current.rotation.x *= 0.85;
      if (leftArmRef.current) leftArmRef.current.rotation.x *= 0.85;

      // Wave hand when player is close or celebrating
      if (rightArmRef.current) {
        if (isNear || npc.behavior === 'celebrate') {
          rightArmRef.current.rotation.z = -2.3 + Math.sin(t * 6.5) * 0.35;
          rightArmRef.current.rotation.x = 0;
        } else {
          rightArmRef.current.rotation.z *= 0.85;
          rightArmRef.current.rotation.x *= 0.85;
        }
      }
      if (bodyRef.current) {
        const bounce = npc.behavior === 'celebrate' ? Math.abs(Math.sin(t * 3.2)) * 0.08 : Math.sin(t * 2.1) * 0.02;
        bodyRef.current.position.y = bounce;
      }
      if (headRef.current) {
        headRef.current.rotation.y = isNear ? 0 : Math.sin(t * 1.4 + npc.waypoints[0][0]) * 0.28;
      }
    }
  });

  return (
    <group ref={groupRef} position={[npc.waypoints[0][0], 0, npc.waypoints[0][1]]}>
      <CharacterVisual
        type={npc.type}
        refs={{ bodyRef, headRef, leftLegRef, rightLegRef, leftArmRef, rightArmRef }}
      />
      {showTag && !anyModalOpen && (
        <Html position={[0, 2.35, 0]} center distanceFactor={11} zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
          <div
            style={{
              background: 'rgba(18, 28, 56, 0.86)',
              border: '1px solid rgba(244, 220, 164, 0.65)',
              color: '#FFF6DE',
              padding: '3px 10px',
              borderRadius: '999px',
              fontSize: '12px',
              fontFamily: 'var(--font-heading, Georgia, serif)',
              whiteSpace: 'nowrap',
              boxShadow: '0 4px 14px rgba(0,0,0,0.35)',
            }}
          >
            {npc.name} · <span style={{ color: '#F4DCA4' }}>{npc.role}</span>
          </div>
        </Html>
      )}
    </group>
  );
}
