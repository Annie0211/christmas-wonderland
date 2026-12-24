import React, { Suspense, useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useKeyboardControls } from '../hooks/useKeyboardControls';
import { useGameStore } from '../store/useGameStore';
import VrmPlayerAvatar from './VrmPlayerAvatar';
import {
  BENCHES,
  COLLECTIBLES,
  HIDDEN_DOOR,
  LOCATIONS,
  WORLD_BOUNDS,
  WORLD_COLLIDERS,
} from '../data/worldData';
import { NPCS, npcLivePositions } from '../data/npcData';

const PLAYER_RADIUS = 0.5;
const SECRET_CENTER_X = 9.5;
const SECRET_CENTER_Z = -68;
const SECRET_RADIUS = 28;
const WALK_SPEED = 5.8;
const SPRINT_SPEED = 8.6;

/**
 * Resolves smooth circle-vs-circle and circle-vs-AABB collisions
 * across multiple solver iterations so characters slide cleanly along
 * corners without snagging or jittering.
 */
function resolveCollisions(pos, secretDoorUnlocked) {
  let x = pos.x;
  let z = pos.z;

  for (let iter = 0; iter < 3; iter++) {
    for (const col of WORLD_COLLIDERS) {
      if (secretDoorUnlocked && col.id === 'door_back_wall') {
        continue;
      }

      if (col.type === 'circle') {
        const dx = x - col.x;
        const dz = z - col.z;
        const minDist = col.r + PLAYER_RADIUS;
        const distSq = dx * dx + dz * dz;
        if (distSq < minDist * minDist && distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          const push = minDist - dist;
          x += (dx / dist) * push;
          z += (dz / dist) * push;
        }
      } else if (col.type === 'box') {
        const clampedX = Math.max(col.x - col.hx, Math.min(x, col.x + col.hx));
        const clampedZ = Math.max(col.z - col.hz, Math.min(z, col.z + col.hz));
        const dx = x - clampedX;
        const dz = z - clampedZ;
        const distSq = dx * dx + dz * dz;

        if (distSq < PLAYER_RADIUS * PLAYER_RADIUS) {
          if (distSq > 1e-6) {
            const dist = Math.sqrt(distSq);
            const push = PLAYER_RADIUS - dist;
            x += (dx / dist) * push;
            z += (dz / dist) * push;
          } else {
            const penX = col.hx + PLAYER_RADIUS - Math.abs(x - col.x);
            const penZ = col.hz + PLAYER_RADIUS - Math.abs(z - col.z);
            if (penX < penZ) {
              x += x >= col.x ? penX : -penX;
            } else {
              z += z >= col.z ? penZ : -penZ;
            }
          }
        }
      }
    }
  }

  // Secret Area Giant Tree base collider at (9.5, -68)
  if (z < -40) {
    const tdx = x - SECRET_CENTER_X;
    const tdz = z - SECRET_CENTER_Z;
    const minTreeDist = 4.2 + PLAYER_RADIUS;
    const tDistSq = tdx * tdx + tdz * tdz;
    if (tDistSq < minTreeDist * minTreeDist && tDistSq > 1e-6) {
      const tDist = Math.sqrt(tDistSq);
      const push = minTreeDist - tDist;
      x += (tdx / tDist) * push;
      z += (tdz / tDist) * push;
    }
  }

  // Perimeter bounds: Main Village vs Starlight Passage vs Secret Area
  if (secretDoorUnlocked && z < -28.8) {
    if (z > -41.5) {
      // Inside Starlight Passage corridor
      x = Math.max(8.25, Math.min(10.75, x));
    } else {
      // Inside Secret Area valley
      const dx = x - SECRET_CENTER_X;
      const dz = z - SECRET_CENTER_Z;
      const r = Math.hypot(dx, dz);
      const inExitCorridor = z > -45 && x >= 8.1 && x <= 10.9;
      if (r > SECRET_RADIUS && !inExitCorridor) {
        const scale = SECRET_RADIUS / r;
        x = SECRET_CENTER_X + dx * scale;
        z = SECRET_CENTER_Z + dz * scale;
      }
    }
  } else {
    const rFromCenter = Math.hypot(x, z);
    if (rFromCenter > WORLD_BOUNDS.radius) {
      const scale = WORLD_BOUNDS.radius / rFromCenter;
      x *= scale;
      z *= scale;
    }
  }

  pos.x = x;
  pos.z = z;
}

/**
 * Procedural Winter Explorer Character + Smooth Third-Person Orbit Camera.
 * Supports walking, sitting on benches, NPC/Wish/Door proximity, and Secret Area cinematic intro.
 */
export default function PlayerCharacter() {
  const keysRef = useKeyboardControls();
  const { camera, gl } = useThree();
  const selectedCharacter = useGameStore((s) => s.selectedCharacter);
  const sittingBench = useGameStore((s) => s.sittingBench);

  const modelPath = selectedCharacter === 'female' ? '/models/Me.vrm' : '/models/me1.vrm';

  const playerGroupRef = useRef();
  const bodyRef = useRef();
  const leftLegRef = useRef();
  const rightLegRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();

  const positionRef = useRef(new THREE.Vector3(...WORLD_BOUNDS.spawnPosition));
  const velocityRef = useRef({ x: 0, z: 0 });
  const facingYawRef = useRef(Math.PI);
  const walkCycleRef = useRef(0);
  const isMovingRef = useRef(false);
  const speedRatioRef = useRef(0);
  const hudSyncTimerRef = useRef(0);
  const prevSittingRef = useRef(null);
  const cinematicTimerRef = useRef(0);
  const prevCinematicRef = useRef(false);

  const camOrbitRef = useRef({
    yaw: 0,
    pitch: 0.22,
    distance: 10.2,
    isDragging: false,
    lastX: 0,
    lastY: 0,
  });

  const camTargetRef = useRef(new THREE.Vector3(...WORLD_BOUNDS.spawnPosition));
  const camPosRef = useRef(new THREE.Vector3(0, 4.4, WORLD_BOUNDS.spawnPosition[2] + 10.2));
  const camLookAtRef = useRef(new THREE.Vector3(0, 2.8, WORLD_BOUNDS.spawnPosition[2] - 4));

  useEffect(() => {
    const dom = gl.domElement;

    const onPointerDown = (e) => {
      const store = useGameStore.getState();
      if (store.hasAnyModalOpen()) return;

      if (store.pointerLockEnabled && document.pointerLockElement !== dom) {
        dom.requestPointerLock?.();
      }

      camOrbitRef.current.isDragging = true;
      camOrbitRef.current.lastX = e.clientX;
      camOrbitRef.current.lastY = e.clientY;
    };

    const onPointerMove = (e) => {
      const store = useGameStore.getState();
      const sens = 0.0046 * (store.cameraSensitivity || 1);
      const locked = document.pointerLockElement === dom;

      if (!camOrbitRef.current.isDragging && !locked) return;

      const dx = locked ? e.movementX : e.clientX - camOrbitRef.current.lastX;
      const dy = locked ? e.movementY : e.clientY - camOrbitRef.current.lastY;

      camOrbitRef.current.lastX = e.clientX;
      camOrbitRef.current.lastY = e.clientY;

      camOrbitRef.current.yaw -= dx * sens;
      camOrbitRef.current.pitch = Math.max(
        0.08,
        Math.min(0.82, camOrbitRef.current.pitch + dy * sens)
      );
    };

    const onPointerUp = () => {
      camOrbitRef.current.isDragging = false;
    };

    const onWheel = (e) => {
      camOrbitRef.current.distance = Math.max(
        5.5,
        Math.min(16.5, camOrbitRef.current.distance + e.deltaY * 0.006)
      );
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: true });

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
    };
  }, [gl]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const store = useGameStore.getState();
    const modalOpen = store.hasAnyModalOpen();
    const sittingBench = store.sittingBench;

    const keys = keysRef.current;
    const pos = positionRef.current;
    const orbit = camOrbitRef.current;

    // Handle standing up step-forward
    if (prevSittingRef.current && !sittingBench) {
      const b = prevSittingRef.current;
      pos.x = b.pos[0] + Math.sin(b.rot) * 1.05;
      pos.z = b.pos[2] + Math.cos(b.rot) * 1.05;
    }
    prevSittingRef.current = sittingBench;

    // 1. Movement or Sitting with smooth velocity damping
    let targetVelX = 0;
    let targetVelZ = 0;

    if (sittingBench) {
      velocityRef.current.x = 0;
      velocityRef.current.z = 0;
      // Smoothly seat player onto the bench
      const seatX = sittingBench.pos[0] + Math.sin(sittingBench.rot) * 0.08;
      const seatZ = sittingBench.pos[2] + Math.cos(sittingBench.rot) * 0.08;
      const seatSmooth = 1 - Math.exp(-10 * dt);
      pos.x += (seatX - pos.x) * seatSmooth;
      pos.z += (seatZ - pos.z) * seatSmooth;

      let diff = sittingBench.rot - facingYawRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      facingYawRef.current += diff * seatSmooth;
    } else if (!modalOpen && !store.secretCinematicActive && !store.isSelectingTreeSpot) {
      const forwardInput = (keys.forward ? 1 : 0) - (keys.backward ? 1 : 0);
      const strafeInput = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);

      if (forwardInput !== 0 || strafeInput !== 0) {
        const len = Math.hypot(forwardInput, strafeInput);
        const nf = forwardInput / len;
        const ns = strafeInput / len;

        const fwdX = -Math.sin(orbit.yaw);
        const fwdZ = -Math.cos(orbit.yaw);
        const rightX = Math.cos(orbit.yaw);
        const rightZ = -Math.sin(orbit.yaw);

        const speed = keys.sprint ? SPRINT_SPEED : WALK_SPEED;
        targetVelX = (fwdX * nf + rightX * ns) * speed;
        targetVelZ = (fwdZ * nf + rightZ * ns) * speed;
      }
    }

    const velSmooth = 1 - Math.exp(-13 * dt);
    velocityRef.current.x += (targetVelX - velocityRef.current.x) * velSmooth;
    velocityRef.current.z += (targetVelZ - velocityRef.current.z) * velSmooth;

    const curSpeed = Math.hypot(velocityRef.current.x, velocityRef.current.z);
    const isMoving = !sittingBench && curSpeed > 0.18;
    isMovingRef.current = isMoving;
    speedRatioRef.current = curSpeed / WALK_SPEED;

    if (!sittingBench && curSpeed > 0.02) {
      pos.x += velocityRef.current.x * dt;
      pos.z += velocityRef.current.z * dt;
      resolveCollisions(pos, store.secretDoorUnlocked);

      if (Math.hypot(targetVelX, targetVelZ) > 0.1) {
        const targetYaw = Math.atan2(targetVelX, targetVelZ);
        let diff = targetYaw - facingYawRef.current;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        facingYawRef.current += diff * (1 - Math.exp(-11 * dt));
      }
    }

    // 2. Apply transform & procedural animation
    if (playerGroupRef.current) {
      playerGroupRef.current.position.set(pos.x, 0, pos.z);
      playerGroupRef.current.rotation.y = facingYawRef.current;
    }

    if (sittingBench) {
      const sitSmooth = 1 - Math.exp(-10 * dt);
      if (leftLegRef.current) {
        leftLegRef.current.rotation.x += (-1.38 - leftLegRef.current.rotation.x) * sitSmooth;
      }
      if (rightLegRef.current) {
        rightLegRef.current.rotation.x += (-1.38 - rightLegRef.current.rotation.x) * sitSmooth;
      }
      if (leftArmRef.current) {
        leftArmRef.current.rotation.x += (-0.28 - leftArmRef.current.rotation.x) * sitSmooth;
      }
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x += (-0.45 - rightArmRef.current.rotation.x) * sitSmooth;
      }
      if (bodyRef.current) {
        bodyRef.current.position.y += (0.28 - bodyRef.current.position.y) * sitSmooth;
      }
    } else if (isMoving) {
      walkCycleRef.current += dt * Math.max(5.2, curSpeed * 1.42);
      const swing = Math.sin(walkCycleRef.current) * 0.5;
      if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
      if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.65;
      if (rightArmRef.current) rightArmRef.current.rotation.x = -0.35 + swing * 0.25;
      if (bodyRef.current) {
        bodyRef.current.position.y = Math.abs(Math.sin(walkCycleRef.current)) * 0.06;
      }
    } else {
      const idleBreath = Math.sin(state.clock.elapsedTime * 2.3) * 0.025;
      if (leftLegRef.current) leftLegRef.current.rotation.x *= 0.84;
      if (rightLegRef.current) rightLegRef.current.rotation.x *= 0.84;
      if (leftArmRef.current) leftArmRef.current.rotation.x *= 0.84;
      if (rightArmRef.current) rightArmRef.current.rotation.x = -0.32;
      if (bodyRef.current) bodyRef.current.position.y = idleBreath;
    }

    // 3. Camera (Secret Area Cinematic Showcase OR Smooth Damped Third-Person Orbit)
    if (store.secretCinematicActive) {
      if (!prevCinematicRef.current) {
        cinematicTimerRef.current = 0;
        prevCinematicRef.current = true;
      }
      cinematicTimerRef.current += dt;
      const p = Math.min(1, cinematicTimerRef.current / 3.6);
      const sweepAngle = -0.5 + p * 1.1;
      const desiredCamPos = new THREE.Vector3(
        SECRET_CENTER_X + Math.sin(sweepAngle) * 20,
        7.5 + Math.sin(p * Math.PI) * 3.5,
        SECRET_CENTER_Z + Math.cos(sweepAngle) * 20
      );
      const desiredLookAt = new THREE.Vector3(SECRET_CENTER_X, 6.2, SECRET_CENTER_Z);
      const smooth = 1 - Math.exp(-3.2 * dt);
      camPosRef.current.lerp(desiredCamPos, smooth);
      camLookAtRef.current.lerp(desiredLookAt, smooth);

      if (cinematicTimerRef.current >= 3.6) {
        store.setSecretCinematicActive(false);
        prevCinematicRef.current = false;
      }
    } else if (store.isSelectingTreeSpot) {
      // Frame the Giant Christmas Tree nicely while allowing 360-degree mouse drag orbit
      const treeDist = 11.4;
      const horizDist = Math.cos(orbit.pitch) * treeDist;
      const vertDist = Math.sin(orbit.pitch) * treeDist + 3.6;
      const desiredCamPos = new THREE.Vector3(
        Math.sin(orbit.yaw) * horizDist,
        Math.max(2.6, vertDist),
        Math.cos(orbit.yaw) * horizDist
      );
      const desiredLookAt = new THREE.Vector3(0, 4.3, 0);
      const smooth = 1 - Math.exp(-6.5 * dt);
      camPosRef.current.lerp(desiredCamPos, smooth);
      camLookAtRef.current.lerp(desiredLookAt, smooth);
    } else {
      prevCinematicRef.current = false;
      camTargetRef.current.lerp(pos, 1 - Math.exp(-12 * dt));
      const tx = camTargetRef.current.x;
      const tz = camTargetRef.current.z;

      const activeDist = sittingBench ? Math.min(orbit.distance, 7.6) : orbit.distance;
      const horizDist = Math.cos(orbit.pitch) * activeDist;
      const vertDist = Math.sin(orbit.pitch) * activeDist + (sittingBench ? 2.4 : 2.1);
      const desiredCamPos = new THREE.Vector3(
        tx + Math.sin(orbit.yaw) * horizDist,
        Math.max(1.35, vertDist),
        tz + Math.cos(orbit.yaw) * horizDist
      );

      const lookAheadX = tx - Math.sin(orbit.yaw) * 1.4;
      const lookAheadZ = tz - Math.cos(orbit.yaw) * 1.4;
      const desiredLookAt = new THREE.Vector3(
        lookAheadX,
        sittingBench ? 2.25 : 2.65,
        lookAheadZ
      );

      const smooth = 1 - Math.exp(-9.0 * dt);
      camPosRef.current.lerp(desiredCamPos, smooth);
      camLookAtRef.current.lerp(desiredLookAt, smooth);
    }

    camera.position.copy(camPosRef.current);
    camera.lookAt(camLookAtRef.current);

    // 4. Periodic HUD MiniMap & Proximity Check (~10Hz)
    hudSyncTimerRef.current += dt;
    if (hudSyncTimerRef.current >= 0.09) {
      hudSyncTimerRef.current = 0;
      store.setPlayerTransform([pos.x, pos.y, pos.z], facingYawRef.current);

      if (sittingBench) return;

      // Priority: Collectibles -> NPCs -> Wish Ornaments -> Wish Tree -> Benches -> Door -> Locations
      let found = null;
      let bestDist = Infinity;

      for (const item of COLLECTIBLES) {
        if (store.collectedItems.includes(item.id)) continue;
        const d = Math.hypot(pos.x - item.position[0], pos.z - item.position[2]);
        if (d < item.collectRadius && d < bestDist) {
          bestDist = d;
          found = { type: 'collectible', data: item };
        }
      }

      if (!found && store.magicalSnowmanAppeared && store.magicalSnowmanPos) {
        const d = Math.hypot(
          pos.x - store.magicalSnowmanPos[0],
          pos.z - store.magicalSnowmanPos[2]
        );
        if (d < 3.4) {
          found = { type: 'magical_snowman', data: { id: 'magical_snowman', name: 'Magical Snowman' } };
        }
      }

      if (!found) {
        for (const npc of NPCS) {
          const live = npcLivePositions[npc.id];
          if (!live) continue;
          const d = Math.hypot(pos.x - live.x, pos.z - live.z);
          if (d < npc.triggerRadius && d < bestDist) {
            bestDist = d;
            found = { type: 'npc', data: npc };
          }
        }
      }

      if (!found && store.wishes.length > 0) {
        for (const wish of store.wishes) {
          const d = Math.hypot(pos.x - wish.branchPos[0], pos.z - wish.branchPos[2]);
          if (d < 2.25 && d < bestDist) {
            bestDist = d;
            found = { type: 'wish_ornament', data: wish };
          }
        }
      }

      if (!found) {
        const treeDist = Math.hypot(pos.x, pos.z);
        if (treeDist < 6.4 && treeDist > 3.6) {
          found = { type: 'wish_tree', data: { id: 'wish_tree', name: 'Christmas Wish Tree' } };
        }
      }

      if (!found) {
        for (const bench of BENCHES) {
          const d = Math.hypot(pos.x - bench.pos[0], pos.z - bench.pos[2]);
          if (d < 2.2 && d < bestDist) {
            bestDist = d;
            found = { type: 'bench', data: bench };
          }
        }
      }

      if (!found) {
        const doorDist = Math.hypot(
          pos.x - HIDDEN_DOOR.position[0],
          pos.z - HIDDEN_DOOR.position[2]
        );
        if (doorDist < HIDDEN_DOOR.triggerRadius) {
          found = { type: 'door', data: HIDDEN_DOOR };
        }
      }

      if (!found) {
        for (const loc of LOCATIONS) {
          const d = Math.hypot(pos.x - loc.position[0], pos.z - loc.position[2]);
          if (d < loc.triggerRadius && d < bestDist) {
            bestDist = d;
            found = { type: 'location', data: loc };
          }
        }
      }

      store.setNearbyInteractable(found);
    }
  });

  const proceduralFallback = (
    <group ref={bodyRef}>
      <group ref={leftLegRef} position={[-0.16, 0.42, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.1, 0.42, 8]} />
          <meshStandardMaterial color="#1A2238" roughness={0.85} />
        </mesh>
      </group>
      <group ref={rightLegRef} position={[0.16, 0.42, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.1, 0.42, 8]} />
          <meshStandardMaterial color="#1A2238" roughness={0.85} />
        </mesh>
      </group>
      <mesh position={[0, 0.96, 0]} castShadow>
        <coneGeometry args={[0.42, 1.12, 12]} />
        <meshStandardMaterial color="#213560" roughness={0.78} />
      </mesh>
      <mesh position={[0, 1.68, 0]} castShadow>
        <sphereGeometry args={[0.24, 14, 14]} />
        <meshStandardMaterial color="#F3DCC4" roughness={0.75} />
      </mesh>
      <group ref={leftArmRef} position={[-0.32, 1.32, 0]} />
      <group ref={rightArmRef} position={[0.32, 1.32, 0]} />
    </group>
  );

  return (
    <group ref={playerGroupRef} position={WORLD_BOUNDS.spawnPosition}>
      <Suspense fallback={proceduralFallback}>
        <VrmPlayerAvatar
          key={modelPath}
          modelPath={modelPath}
          isMovingRef={isMovingRef}
          walkCycleRef={walkCycleRef}
          isSitting={Boolean(sittingBench)}
          speedRatioRef={speedRatioRef}
        />
      </Suspense>
    </group>
  );
}
