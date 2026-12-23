import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useKeyboardControls } from '../hooks/useKeyboardControls';
import { useGameStore } from '../store/useGameStore';
import {
  COLLECTIBLES,
  HIDDEN_DOOR,
  LOCATIONS,
  WORLD_BOUNDS,
  WORLD_COLLIDERS,
} from '../data/worldData';

const PLAYER_RADIUS = 0.62;

/**
 * Resolves smooth circle-vs-circle and circle-vs-AABB collisions
 * so the player glides cleanly around cottages, the Giant Christmas Tree,
 * sleigh, gazebo, and world perimeter without snagging.
 */
function resolveCollisions(pos) {
  let x = pos.x;
  let z = pos.z;

  for (const col of WORLD_COLLIDERS) {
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
          // Inside box fallback: push out along nearest edge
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

  // Keep player inside playable winter valley
  const rFromCenter = Math.hypot(x, z);
  if (rFromCenter > WORLD_BOUNDS.radius) {
    const scale = WORLD_BOUNDS.radius / rFromCenter;
    x *= scale;
    z *= scale;
  }

  pos.x = x;
  pos.z = z;
}

/**
 * Procedural Winter Explorer Character + Smooth Third-Person Orbit Camera.
 * Structured so the inner character visual (<group ref={avatarMeshRef}>) can be
 * replaced with a rigged GLTF/FBX animated model in a future version.
 */
export default function PlayerCharacter() {
  const keysRef = useKeyboardControls();
  const { camera, gl } = useThree();

  const playerGroupRef = useRef();
  const bodyRef = useRef();
  const leftLegRef = useRef();
  const rightLegRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();

  const positionRef = useRef(new THREE.Vector3(...WORLD_BOUNDS.spawnPosition));
  const facingYawRef = useRef(Math.PI); // Facing -Z (toward Giant Christmas Tree)
  const walkCycleRef = useRef(0);
  const hudSyncTimerRef = useRef(0);

  // Third-person camera orbit state
  const camOrbitRef = useRef({
    yaw: 0, // 0 puts camera at +Z looking toward -Z
    pitch: 0.21,
    distance: 10.6,
    isDragging: false,
    lastX: 0,
    lastY: 0,
  });

  const camPosRef = useRef(new THREE.Vector3(0, 4.4, WORLD_BOUNDS.spawnPosition[2] + 10.6));
  const camLookAtRef = useRef(new THREE.Vector3(0, 3.0, WORLD_BOUNDS.spawnPosition[2] - 4));

  // Mouse drag & optional pointer-lock camera controls + zoom wheel
  useEffect(() => {
    const dom = gl.domElement;

    const onPointerDown = (e) => {
      const store = useGameStore.getState();
      if (
        store.activeLocationModal ||
        store.showJournalModal ||
        store.showSettingsModal ||
        store.showSecretDoorModal
      ) {
        return;
      }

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
    const modalOpen =
      Boolean(store.activeLocationModal) ||
      store.showJournalModal ||
      store.showSettingsModal ||
      store.showSecretDoorModal;

    const keys = keysRef.current;
    const pos = positionRef.current;
    const orbit = camOrbitRef.current;

    // 1. Movement relative to camera yaw
    let moveX = 0;
    let moveZ = 0;
    if (!modalOpen) {
      const forwardInput = (keys.forward ? 1 : 0) - (keys.backward ? 1 : 0);
      const strafeInput = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);

      if (forwardInput !== 0 || strafeInput !== 0) {
        const len = Math.hypot(forwardInput, strafeInput);
        const nf = forwardInput / len;
        const ns = strafeInput / len;

        // Forward direction from camera yaw (yaw=0 looks toward -Z)
        const fwdX = -Math.sin(orbit.yaw);
        const fwdZ = -Math.cos(orbit.yaw);
        const rightX = Math.cos(orbit.yaw);
        const rightZ = -Math.sin(orbit.yaw);

        const speed = keys.sprint ? 9.6 : 6.4;
        moveX = (fwdX * nf + rightX * ns) * speed * dt;
        moveZ = (fwdZ * nf + rightZ * ns) * speed * dt;
      }
    }

    const isMoving = Math.abs(moveX) > 1e-4 || Math.abs(moveZ) > 1e-4;
    if (isMoving) {
      pos.x += moveX;
      pos.z += moveZ;
      resolveCollisions(pos);

      // Smoothly rotate character toward movement direction
      const targetYaw = Math.atan2(moveX, moveZ);
      let diff = targetYaw - facingYawRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      facingYawRef.current += diff * Math.min(1, dt * 11);
    }

    // 2. Apply transform & procedural walking / idle animation
    if (playerGroupRef.current) {
      playerGroupRef.current.position.set(pos.x, 0, pos.z);
      playerGroupRef.current.rotation.y = facingYawRef.current;
    }

    if (isMoving) {
      walkCycleRef.current += dt * (keys.sprint ? 12.5 : 8.8);
      const swing = Math.sin(walkCycleRef.current) * 0.55;
      if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
      if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.65;
      if (rightArmRef.current) rightArmRef.current.rotation.x = -0.35 + swing * 0.25;
      if (bodyRef.current) {
        bodyRef.current.position.y = Math.abs(Math.sin(walkCycleRef.current)) * 0.08;
      }
    } else {
      const idleBreath = Math.sin(state.clock.elapsedTime * 2.3) * 0.025;
      if (leftLegRef.current) leftLegRef.current.rotation.x *= 0.84;
      if (rightLegRef.current) rightLegRef.current.rotation.x *= 0.84;
      if (leftArmRef.current) leftArmRef.current.rotation.x *= 0.84;
      if (rightArmRef.current) rightArmRef.current.rotation.x = -0.32;
      if (bodyRef.current) bodyRef.current.position.y = idleBreath;
    }

    // 3. Smooth damped Third-Person Camera
    const horizDist = Math.cos(orbit.pitch) * orbit.distance;
    const vertDist = Math.sin(orbit.pitch) * orbit.distance + 2.15;
    const desiredCamPos = new THREE.Vector3(
      pos.x + Math.sin(orbit.yaw) * horizDist,
      Math.max(1.25, vertDist),
      pos.z + Math.cos(orbit.yaw) * horizDist
    );

    const lookAheadX = pos.x - Math.sin(orbit.yaw) * 1.8;
    const lookAheadZ = pos.z - Math.cos(orbit.yaw) * 1.8;
    const desiredLookAt = new THREE.Vector3(lookAheadX, 2.95, lookAheadZ);

    const smooth = 1 - Math.exp(-8.5 * dt);
    camPosRef.current.lerp(desiredCamPos, smooth);
    camLookAtRef.current.lerp(desiredLookAt, smooth);

    camera.position.copy(camPosRef.current);
    camera.lookAt(camLookAtRef.current);

    // 4. Periodic HUD MiniMap sync + Proximity Interactable check (~10Hz)
    hudSyncTimerRef.current += dt;
    if (hudSyncTimerRef.current >= 0.09) {
      hudSyncTimerRef.current = 0;
      store.setPlayerTransform([pos.x, pos.y, pos.z], facingYawRef.current);

      // Priority: Collectibles -> Secret Door -> Locations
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

  return (
    <group ref={playerGroupRef} position={WORLD_BOUNDS.spawnPosition}>
      <group ref={bodyRef}>
        {/* Boots / Legs */}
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

        {/* Enchanted Midnight-Blue Winter Cloak */}
        <mesh position={[0, 0.96, 0]} castShadow>
          <coneGeometry args={[0.42, 1.12, 12]} />
          <meshStandardMaterial color="#213560" roughness={0.78} />
        </mesh>
        {/* Golden Cloak Hem Trim */}
        <mesh position={[0, 0.44, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.4, 0.045, 8, 16]} />
          <meshStandardMaterial color="#D8BD83" metalness={0.55} roughness={0.35} />
        </mesh>

        {/* Crimson Winter Scarf */}
        <mesh position={[0, 1.44, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.22, 0.075, 8, 16]} />
          <meshStandardMaterial color="#8B3B51" roughness={0.82} />
        </mesh>
        <mesh position={[0.14, 1.24, -0.18]} rotation={[0.25, 0, -0.15]}>
          <boxGeometry args={[0.12, 0.36, 0.06]} />
          <meshStandardMaterial color="#8B3B51" roughness={0.82} />
        </mesh>

        {/* Head & Fur-Trimmed Hood */}
        <mesh position={[0, 1.68, 0]} castShadow>
          <sphereGeometry args={[0.24, 14, 14]} />
          <meshStandardMaterial color="#F3DCC4" roughness={0.75} />
        </mesh>
        {/* Pointed Winter Hat / Hood */}
        <mesh position={[0, 1.92, -0.02]} rotation={[-0.14, 0, 0]} castShadow>
          <coneGeometry args={[0.27, 0.46, 12]} />
          <meshStandardMaterial color="#263B62" roughness={0.8} />
        </mesh>
        {/* Snow-White Hat Rim & Pom-Pom */}
        <mesh position={[0, 1.74, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.25, 0.055, 8, 16]} />
          <meshStandardMaterial color="#F3E8D2" roughness={0.92} />
        </mesh>
        <mesh position={[0, 2.15, -0.06]}>
          <sphereGeometry args={[0.075, 10, 10]} />
          <meshStandardMaterial color="#F3E8D2" roughness={0.9} />
        </mesh>

        {/* Left Arm */}
        <group ref={leftArmRef} position={[-0.32, 1.32, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.08, 0.44, 8]} />
            <meshStandardMaterial color="#263B62" roughness={0.8} />
          </mesh>
        </group>

        {/* Right Arm holding a Warm Glowing Explorer Lantern */}
        <group ref={rightArmRef} position={[0.32, 1.32, 0]} rotation={[-0.32, 0, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.08, 0.44, 8]} />
            <meshStandardMaterial color="#263B62" roughness={0.8} />
          </mesh>
          {/* Hand Lantern */}
          <group position={[0, -0.5, 0.1]}>
            <mesh>
              <cylinderGeometry args={[0.09, 0.07, 0.2, 6]} />
              <meshStandardMaterial
                color="#FFF4CC"
                emissive="#FFCA6A"
                emissiveIntensity={2.8}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[0, 0.12, 0]}>
              <coneGeometry args={[0.12, 0.09, 6]} />
              <meshStandardMaterial color="#D8BD83" metalness={0.7} roughness={0.3} />
            </mesh>
            <pointLight color="#FFD082" intensity={4.5} distance={7.5} decay={2} />
          </group>
        </group>
      </group>
    </group>
  );
}
