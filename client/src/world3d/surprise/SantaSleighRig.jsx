import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getSnowHeight } from './snowTerrainMath';

const STAGE1_END = 1.2;
const PASS1_END = 4.6;
const TURN_END = 5.45;
const STOP_TIME = 6.75;

/**
 * Ornate sculpted sleigh side profile extruded in 3D for rich fairytale detail.
 */
function buildSleighSideGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(-1.35, 0.08);
  shape.bezierCurveTo(-1.55, 0.55, -1.65, 1.15, -1.25, 1.25);
  shape.bezierCurveTo(-0.98, 1.3, -0.92, 0.78, -0.45, 0.74);
  shape.lineTo(0.45, 0.72);
  shape.bezierCurveTo(0.95, 0.72, 1.22, 1.05, 1.48, 0.96);
  shape.bezierCurveTo(1.66, 0.88, 1.56, 0.52, 1.22, 0.22);
  shape.lineTo(0.85, 0.06);
  shape.lineTo(-1.35, 0.08);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

/**
 * Curved wrought-gold runner geometry.
 */
function buildRunnerGeometry() {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.55, 0.06, 0),
    new THREE.Vector3(-0.7, 0.02, 0),
    new THREE.Vector3(0.75, 0.02, 0),
    new THREE.Vector3(1.38, 0.16, 0),
    new THREE.Vector3(1.66, 0.52, 0),
    new THREE.Vector3(1.42, 0.72, 0),
  ]);
  return new THREE.TubeGeometry(curve, 28, 0.055, 8, false);
}

/**
 * Detailed procedural Reindeer with articulated upper/lower legs,
 * sculpted torso, pale chest ruff, branching antlers, festive collar & bell.
 */
function ReindeerModel({ position, isLead, legRefs, bodyRef, headRef }) {
  return (
    <group position={position}>
      <group ref={bodyRef}>
        {/* Torso (muscular chest + narrower rump) */}
        <mesh position={[0, 0.98, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1.0, 1.22, 0.92]} castShadow>
          <capsuleGeometry args={[0.28, 0.72, 8, 14]} />
          <meshStandardMaterial color={isLead ? '#824E2A' : '#734424'} roughness={0.82} />
        </mesh>
        {/* Fluffy Cream Belly & Chest Ruff */}
        <mesh position={[0.42, 0.95, 0]} scale={[0.9, 1.05, 0.88]}>
          <sphereGeometry args={[0.27, 12, 12]} />
          <meshStandardMaterial color="#DFC9A6" roughness={0.9} />
        </mesh>
        {/* Cute Stubby Tail */}
        <mesh position={[-0.64, 1.12, 0]} rotation={[0, 0, 0.55]}>
          <coneGeometry args={[0.08, 0.24, 8]} />
          <meshStandardMaterial color="#F2E6D0" roughness={0.9} />
        </mesh>

        {/* Festive Crimson Leather Collar & Gold Jingle Bell */}
        <mesh position={[0.48, 1.18, 0]} rotation={[0, Math.PI / 2, -0.45]}>
          <torusGeometry args={[0.25, 0.055, 8, 16]} />
          <meshStandardMaterial color="#A92438" roughness={0.55} />
        </mesh>
        <mesh position={[0.66, 0.98, 0]}>
          <sphereGeometry args={[0.075, 10, 10]} />
          <meshStandardMaterial
            color="#FFE088"
            metalness={0.85}
            roughness={0.2}
            emissive="#D9A84E"
            emissiveIntensity={0.45}
          />
        </mesh>

        {/* Neck & Articulated Head */}
        <group ref={headRef} position={[0.46, 1.16, 0]}>
          {/* Neck */}
          <mesh position={[0.14, 0.28, 0]} rotation={[0, 0, -0.42]} castShadow>
            <cylinderGeometry args={[0.15, 0.22, 0.62, 12]} />
            <meshStandardMaterial color={isLead ? '#824E2A' : '#734424'} roughness={0.82} />
          </mesh>
          {/* Cranium */}
          <mesh position={[0.3, 0.6, 0]} castShadow>
            <sphereGeometry args={[0.2, 12, 12]} />
            <meshStandardMaterial color={isLead ? '#8C5630' : '#7C4B29'} roughness={0.82} />
          </mesh>
          {/* Tapered Snout */}
          <mesh position={[0.52, 0.54, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.095, 0.14, 0.34, 10]} />
            <meshStandardMaterial color={isLead ? '#9B653D' : '#8A5834'} roughness={0.82} />
          </mesh>
          {/* Ears */}
          {[-0.14, 0.14].map((ez, eIdx) => (
            <mesh
              key={eIdx}
              position={[0.22, 0.72, ez]}
              rotation={[ez > 0 ? -0.45 : 0.45, 0, 0.4]}
            >
              <coneGeometry args={[0.055, 0.2, 7]} />
              <meshStandardMaterial color="#6D3F20" roughness={0.85} />
            </mesh>
          ))}
          {/* Dark Glossy Eyes */}
          {[-0.13, 0.13].map((ez, eIdx) => (
            <mesh key={eIdx} position={[0.38, 0.64, ez]}>
              <sphereGeometry args={[0.036, 8, 8]} />
              <meshStandardMaterial color="#12141B" roughness={0.2} metalness={0.3} />
            </mesh>
          ))}
          {/* Nose (Glowing Red for Lead Reindeer Rudolph!) */}
          <mesh position={[0.7, 0.56, 0]}>
            <sphereGeometry args={[isLead ? 0.088 : 0.06, 12, 12]} />
            {isLead ? (
              <meshStandardMaterial
                color="#FF4757"
                emissive="#FF2E43"
                emissiveIntensity={3.4}
                toneMapped={false}
              />
            ) : (
              <meshStandardMaterial color="#211B18" roughness={0.45} />
            )}
          </mesh>
          {isLead && (
            <pointLight position={[0.82, 0.56, 0]} color="#FF4757" intensity={3.2} distance={3.5} decay={2} />
          )}

          {/* Branching Antlers */}
          {[-0.1, 0.1].map((az, aIdx) => {
            const side = az > 0 ? 1 : -1;
            return (
              <group key={aIdx} position={[0.22, 0.76, az]} rotation={[side * 0.36, 0, 0.16]}>
                {/* Main beam */}
                <mesh position={[-0.04, 0.26, 0]} rotation={[0, 0, 0.22]}>
                  <cylinderGeometry args={[0.022, 0.036, 0.54, 7]} />
                  <meshStandardMaterial color="#DFC89A" roughness={0.68} />
                </mesh>
                {/* Upper fork */}
                <mesh position={[0.05, 0.42, side * 0.04]} rotation={[side * 0.28, 0, -0.45]}>
                  <cylinderGeometry args={[0.015, 0.024, 0.32, 6]} />
                  <meshStandardMaterial color="#E6D2A8" roughness={0.68} />
                </mesh>
                {/* Rear tine */}
                <mesh position={[-0.15, 0.34, side * 0.02]} rotation={[side * 0.12, 0, 0.65]}>
                  <cylinderGeometry args={[0.014, 0.022, 0.26, 6]} />
                  <meshStandardMaterial color="#E6D2A8" roughness={0.68} />
                </mesh>
                {/* Brow tine */}
                <mesh position={[0.06, 0.2, 0]} rotation={[0, 0, -0.82]}>
                  <cylinderGeometry args={[0.014, 0.022, 0.24, 6]} />
                  <meshStandardMaterial color="#E6D2A8" roughness={0.68} />
                </mesh>
              </group>
            );
          })}
        </group>

        {/* Articulated 4 Legs (Upper + Lower + Dark Hoof) */}
        {[
          { x: -0.42, z: -0.18, back: true },
          { x: -0.42, z: 0.18, back: true },
          { x: 0.38, z: -0.18, back: false },
          { x: 0.38, z: 0.18, back: false },
        ].map((leg, lIdx) => (
          <group
            key={lIdx}
            ref={(el) => {
              legRefs.current.upper[lIdx] = el;
            }}
            position={[leg.x, 0.84, leg.z]}
          >
            {/* Upper leg */}
            <mesh position={[0, -0.22, 0]} castShadow>
              <cylinderGeometry args={[0.068, 0.095, 0.44, 8]} />
              <meshStandardMaterial color={leg.back ? '#63391E' : '#6E4022'} roughness={0.85} />
            </mesh>
            {/* Knee pivot & lower leg */}
            <group
              ref={(el) => {
                legRefs.current.lower[lIdx] = el;
              }}
              position={[0, -0.42, 0]}
            >
              <mesh position={[0, -0.2, 0]} castShadow>
                <cylinderGeometry args={[0.044, 0.056, 0.42, 8]} />
                <meshStandardMaterial color="#583219" roughness={0.85} />
              </mesh>
              {/* Dark Hoof */}
              <mesh position={[0.02, -0.41, 0]}>
                <cylinderGeometry args={[0.052, 0.062, 0.09, 8]} />
                <meshStandardMaterial color="#1B1615" roughness={0.65} />
              </mesh>
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}

/**
 * Large, detailed Santa riding his crimson & gold sleigh pulled by two harnessed
 * reindeer across the snowy hills.
 *
 * Timeline:
 * - 0-2s: Hidden off-screen left while tree lights ignite.
 * - 2-6s: Rides across foreground snow left-to-right leaving runner tracks & snow spray.
 * - 6-8s: Exits right, turns around, returns farther back (smaller for depth), stops left facing center.
 * - 8s+: Gently idles while Santa waves warmly!
 */
export default function SantaSleighRig({
  elapsedRef,
  animRunId,
  layout,
  quality = 'high',
  reducedMotion = false,
  santaHandWorldRef,
}) {
  const sleighRootRef = useRef();
  const santaArmRef = useRef();
  const santaHeadRef = useRef();
  const lanternGlowRef = useRef();

  // Articulated leg/body/head refs for two reindeer
  const deer1Legs = useRef({ upper: [], lower: [] });
  const deer2Legs = useRef({ upper: [], lower: [] });
  const deer1Body = useRef();
  const deer2Body = useRef();
  const deer1Head = useRef();
  const deer2Head = useRef();

  // Track instances (twin runner streaks along the snow)
  const MAX_TRACKS = quality === 'low' ? 60 : 120;
  const trackMeshRef = useRef();
  const trackCountRef = useRef(0);
  const lastTrackPosRef = useRef(new THREE.Vector3(999, 0, 999));

  // Snow spray particle pool kicked up by runners & hooves
  const SPRAY_COUNT = quality === 'low' ? 45 : quality === 'balanced' ? 95 : 140;
  const sprayMeshRef = useRef();
  const sprayPool = useRef(
    Array.from({ length: SPRAY_COUNT }, () => ({
      active: false,
      x: 0,
      y: -10,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      age: 0,
      maxAge: 0.7,
      scale: 0.1,
    }))
  );
  const sprayCursorRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpVec = useMemo(() => new THREE.Vector3(), []);
  const tmpTan = useMemo(() => new THREE.Vector3(), []);

  // Build reusable sculpted geometries and dispose on unmount
  const sleighSideGeo = useMemo(() => buildSleighSideGeometry(), []);
  const runnerGeo = useMemo(() => buildRunnerGeometry(), []);

  useEffect(() => {
    return () => {
      sleighSideGeo.dispose();
      runnerGeo.dispose();
    };
  }, [sleighSideGeo, runnerGeo]);

  // Smooth continuous 3D sky flight paths:
  // Pass 1: Flies across the night sky from LEFT to RIGHT
  // Turn + Pass 2: Banks gracefully in the upper sky and glides to hover at the LEFT CORNER of the sky
  const curves = useMemo(() => {
    const sx = layout.sleighStop[0];
    const sy = layout.sleighStop[1];
    const sz = layout.sleighStop[2];

    const pass1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-24, 9.2, -7.2),
      new THREE.Vector3(-11, 10.1, -6.5),
      new THREE.Vector3(1, 9.6, -6.0),
      new THREE.Vector3(13, 10.4, -6.4),
      new THREE.Vector3(24, 11.2, -7.4),
    ]);

    const turn = new THREE.CatmullRomCurve3([
      new THREE.Vector3(24, 11.2, -7.4),
      new THREE.Vector3(27, 12.2, -10.5),
      new THREE.Vector3(21, 12.6, -12.6),
      new THREE.Vector3(10, 11.8, -11.4),
    ]);

    const pass2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(10, 11.8, -11.4),
      new THREE.Vector3(-1, 10.6, -9.8),
      new THREE.Vector3(sx - 3.6, sy + 1.4, sz - 2.4),
      new THREE.Vector3(sx - 1.8, sy + 0.5, sz - 1.1),
      new THREE.Vector3(sx, sy, sz),
    ]);

    return { pass1, turn, pass2 };
  }, [layout.sleighStop]);

  // Reset sky stardust trail & sparkle pool whenever replay triggers
  useEffect(() => {
    trackCountRef.current = 0;
    lastTrackPosRef.current.set(999, 0, 999);
    if (trackMeshRef.current) {
      dummy.position.set(0, -30, 0);
      dummy.scale.setScalar(0.001);
      dummy.updateMatrix();
      for (let i = 0; i < MAX_TRACKS; i++) {
        trackMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      trackMeshRef.current.instanceMatrix.needsUpdate = true;
    }
    for (let i = 0; i < SPRAY_COUNT; i++) {
      sprayPool.current[i].active = false;
    }
  }, [animRunId, MAX_TRACKS, SPRAY_COUNT, dummy]);

  // Pre-seed soft stardust arc in sky when reduced motion is enabled
  useEffect(() => {
    if (!reducedMotion || !trackMeshRef.current) return;
    let idx = 0;
    for (let i = 0; i < 32 && idx < MAX_TRACKS; i++) {
      const p = 0.08 + (i / 32) * 0.84;
      curves.pass1.getPointAt(p, tmpVec);
      dummy.position.set(tmpVec.x, tmpVec.y, tmpVec.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(0.12);
      dummy.updateMatrix();
      trackMeshRef.current.setMatrixAt(idx++, dummy.matrix);
    }
    trackCountRef.current = idx;
    trackMeshRef.current.instanceMatrix.needsUpdate = true;
  }, [reducedMotion, curves, MAX_TRACKS, dummy, tmpVec]);

  const spawnSpray = (x, y, z, dirX, dirZ, intensity = 1) => {
    const p = sprayPool.current[sprayCursorRef.current];
    sprayCursorRef.current = (sprayCursorRef.current + 1) % SPRAY_COUNT;
    p.active = true;
    p.x = x + (Math.random() - 0.5) * 0.6;
    p.y = y + (Math.random() - 0.5) * 0.45;
    p.z = z + (Math.random() - 0.5) * 0.5;
    p.vx = -dirX * (0.9 + Math.random() * 1.4) * intensity + (Math.random() - 0.5) * 0.7;
    p.vy = (Math.random() - 0.3) * 0.9 * intensity;
    p.vz = -dirZ * (0.8 + Math.random() * 1.2) * intensity + (Math.random() - 0.5) * 0.7;
    p.age = 0;
    p.maxAge = 0.75 + Math.random() * 0.65;
    p.scale = 0.09 + Math.random() * 0.12;
  };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 10.0 : elapsedRef.current;
    const clock = state.clock.elapsedTime;

    let x = layout.sleighStop[0];
    let y = layout.sleighStop[1];
    let z = layout.sleighStop[2];
    let rotY = -0.22;
    let pitchZ = 0;
    let visible = true;
    let movingSpeed = 0;
    let sleighScale = layout.sleighScale;
    let leavingTrail = false;

    if (t < STAGE1_END) {
      visible = false;
      curves.pass1.getPointAt(0, tmpVec);
      x = tmpVec.x;
      y = tmpVec.y;
      z = tmpVec.z;
    } else if (t < PASS1_END) {
      leavingTrail = true;
      const p = (t - STAGE1_END) / (PASS1_END - STAGE1_END);
      curves.pass1.getPointAt(p, tmpVec);
      curves.pass1.getTangentAt(p, tmpTan);
      x = tmpVec.x;
      y = tmpVec.y + Math.sin(p * Math.PI * 2) * 0.35;
      z = tmpVec.z;
      rotY = Math.atan2(-tmpTan.z, tmpTan.x);
      pitchZ = Math.atan2(tmpTan.y, Math.hypot(tmpTan.x, tmpTan.z)) * 0.85;
      movingSpeed = 13;
      sleighScale = layout.sleighScale * 0.82;
    } else if (t < TURN_END) {
      leavingTrail = true;
      const p = (t - PASS1_END) / (TURN_END - PASS1_END);
      curves.turn.getPointAt(p, tmpVec);
      curves.turn.getTangentAt(p, tmpTan);
      x = tmpVec.x;
      y = tmpVec.y;
      z = tmpVec.z;
      rotY = Math.atan2(-tmpTan.z, tmpTan.x);
      pitchZ = Math.atan2(tmpTan.y, Math.hypot(tmpTan.x, tmpTan.z)) * 0.7;
      movingSpeed = 11.5;
      sleighScale = layout.sleighScale * 0.74;
    } else if (t < STOP_TIME) {
      leavingTrail = true;
      const u = (t - TURN_END) / (STOP_TIME - TURN_END);
      const eased = 1 - Math.pow(1 - u, 2.2);
      curves.pass2.getPointAt(eased, tmpVec);
      curves.pass2.getTangentAt(eased, tmpTan);
      x = tmpVec.x;
      y = tmpVec.y;
      z = tmpVec.z;
      rotY = Math.atan2(-tmpTan.z, tmpTan.x);
      pitchZ = Math.atan2(tmpTan.y, Math.hypot(tmpTan.x, tmpTan.z)) * (1 - u) * 0.7;
      movingSpeed = (1 - u) * 10;
      sleighScale = THREE.MathUtils.lerp(layout.sleighScale * 0.74, layout.sleighScale * 0.84, eased);
    } else {
      // Hovering gently at the LEFT CORNER of the sky, facing center-right toward the player
      curves.pass2.getPointAt(1.0, tmpVec);
      x = tmpVec.x;
      y = tmpVec.y + (reducedMotion ? 0 : Math.sin(clock * 1.65) * 0.22);
      z = tmpVec.z;
      rotY = -0.22;
      pitchZ = reducedMotion ? 0 : Math.cos(clock * 1.4) * 0.04;
      movingSpeed = 0;
      sleighScale = layout.sleighScale * 0.84;
    }

    const fwdX = Math.cos(rotY);
    const fwdZ = -Math.sin(rotY);

    if (sleighRootRef.current) {
      sleighRootRef.current.visible = visible;
      sleighRootRef.current.position.set(x, y, z);
      sleighRootRef.current.rotation.set(0, rotY, pitchZ);
      sleighRootRef.current.scale.setScalar(sleighScale);
    }

    // Track Santa's hand world position for gift drop start coordinate
    if (santaHandWorldRef && sleighRootRef.current) {
      const localHand = tmpVec.set(0.2, 1.5, 0.5).multiplyScalar(sleighScale);
      localHand.applyAxisAngle(THREE.Object3D.DEFAULT_UP, rotY);
      santaHandWorldRef.current.set(x + localHand.x, y + localHand.y, z + localHand.z);
    }

    // Leave shimmering golden sky stardust trail along flight path
    if (leavingTrail && !reducedMotion && trackMeshRef.current && trackCountRef.current < MAX_TRACKS) {
      const dist = Math.hypot(
        x - lastTrackPosRef.current.x,
        y - lastTrackPosRef.current.y,
        z - lastTrackPosRef.current.z
      );
      if (dist > 0.72) {
        lastTrackPosRef.current.set(x, y, z);
        const sx = x - fwdX * 1.4 * sleighScale + (Math.random() - 0.5) * 0.35;
        const sy = y + 0.15 + (Math.random() - 0.5) * 0.25;
        const sz = z - fwdZ * 1.4 * sleighScale + (Math.random() - 0.5) * 0.35;
        dummy.position.set(sx, sy, sz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(0.08 + Math.random() * 0.09);
        dummy.updateMatrix();
        trackMeshRef.current.setMatrixAt(trackCountRef.current, dummy.matrix);
        trackCountRef.current += 1;
        trackMeshRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    // Spawn sparkling golden magic particles behind flying sleigh
    if (leavingTrail && !reducedMotion && movingSpeed > 1.5) {
      const burstCount = quality === 'low' ? 1 : 2;
      for (let s = 0; s < burstCount; s++) {
        const sx = x - fwdX * 1.5 * sleighScale;
        const sz = z - fwdZ * 1.5 * sleighScale;
        spawnSpray(sx, y + 0.25, sz, fwdX, fwdZ, 0.9);
      }
    }

    // Update sky sparkle particles physics
    if (sprayMeshRef.current) {
      for (let i = 0; i < SPRAY_COUNT; i++) {
        const p = sprayPool.current[i];
        if (!p.active) {
          dummy.position.set(0, -30, 0);
          dummy.scale.setScalar(0.001);
        } else {
          p.age += dt;
          if (p.age >= p.maxAge) {
            p.active = false;
            dummy.position.set(0, -30, 0);
            dummy.scale.setScalar(0.001);
          } else {
            p.vy -= 0.65 * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.z += p.vz * dt;
            const life = 1 - p.age / p.maxAge;
            dummy.position.set(p.x, p.y, p.z);
            dummy.scale.setScalar(p.scale * (0.4 + 0.9 * life));
          }
        }
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        sprayMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      sprayMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    // Animate Santa's waving arm after hovering at left sky corner
    if (santaArmRef.current) {
      const waving = t >= STOP_TIME;
      if (waving) {
        const wave = reducedMotion ? 0 : Math.sin(clock * 4.8) * 0.36;
        santaArmRef.current.rotation.set(0.22, 0, -2.35 + wave);
      } else {
        santaArmRef.current.rotation.set(-0.55, 0, -0.45);
      }
    }
    if (santaHeadRef.current) {
      santaHeadRef.current.rotation.y = t >= STOP_TIME ? 0.25 : 0;
    }
    if (lanternGlowRef.current && !reducedMotion) {
      lanternGlowRef.current.intensity = 2.8 + 0.6 * Math.sin(clock * 4.5);
    }

    // Animate reindeer articulated galloping legs through the night sky
    const isMoving = movingSpeed > 0.6 && !reducedMotion;
    const gallopRate = isMoving ? 10.5 : 4.2;
    const animateDeer = (legsRef, bodyRef, headRef, phaseOffset) => {
      const phase = clock * gallopRate + phaseOffset;
      if (bodyRef.current) {
        bodyRef.current.position.y = Math.sin(phase) * (isMoving ? 0.14 : 0.05);
        bodyRef.current.rotation.z = Math.sin(phase) * (isMoving ? 0.08 : 0.025);
      }
      if (headRef.current) {
        headRef.current.rotation.z = -0.04 + Math.cos(phase) * (isMoving ? 0.11 : 0.04);
      }
      legsRef.current.upper.forEach((upper, idx) => {
        if (!upper) return;
        const lower = legsRef.current.lower[idx];
        const isBack = idx < 2;
        const sideOffset = idx % 2 === 0 ? 0 : 0.45;
        const lp = phase + (isBack ? 0 : Math.PI * 0.95) + sideOffset;
        const amp = isMoving ? 0.68 : 0.24;
        upper.rotation.z = Math.sin(lp) * amp;
        if (lower) {
          lower.rotation.z = -Math.max(0, Math.cos(lp)) * (isBack ? -0.58 : 0.68) * (isMoving ? 1 : 0.45);
        }
      });
    };

    animateDeer(deer1Legs, deer1Body, deer1Head, 0);
    animateDeer(deer2Legs, deer2Body, deer2Head, 1.35);
  });

  return (
    <group>
      {/* Golden Sky Stardust Trail along Santa's flight path */}
      <instancedMesh ref={trackMeshRef} args={[null, null, MAX_TRACKS]}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#FFE79E" transparent opacity={0.68} />
      </instancedMesh>

      {/* Sparkling Flight Particles */}
      <instancedMesh ref={sprayMeshRef} args={[null, null, SPRAY_COUNT]}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#FFF3C4" transparent opacity={0.85} />
      </instancedMesh>

      {/* Sleigh + Santa + Reindeer Hero Rig (local +X is forward) */}
      <group ref={sleighRootRef} visible={false}>
        {/* Wrought-Gold Curved Sleigh Runners */}
        {[-0.64, 0.64].map((rz, idx) => (
          <group key={idx} position={[-0.75, 0, rz]}>
            <mesh geometry={runnerGeo} castShadow>
              <meshStandardMaterial color="#F2C863" metalness={0.8} roughness={0.22} />
            </mesh>
            {/* Support Struts */}
            {[-0.85, 0.0, 0.75].map((sx, sIdx) => (
              <mesh key={sIdx} position={[sx, 0.28, 0]} castShadow>
                <cylinderGeometry args={[0.04, 0.048, 0.52, 8]} />
                <meshStandardMaterial color="#D9AD4B" metalness={0.78} roughness={0.26} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Contoured Crimson Sleigh Body */}
        <group position={[-0.78, 0.92, 0]}>
          {/* Left & Right Extruded Crimson Side Panels */}
          <mesh geometry={sleighSideGeo} position={[0, 0, -0.62]} castShadow>
            <meshStandardMaterial color="#9E1F34" roughness={0.42} metalness={0.14} />
          </mesh>
          <mesh geometry={sleighSideGeo} position={[0, 0, 0.62]} castShadow>
            <meshStandardMaterial color="#9E1F34" roughness={0.42} metalness={0.14} />
          </mesh>
          {/* Sleigh Floor & Front Dashboard */}
          <mesh position={[-0.08, -0.44, 0]} castShadow>
            <boxGeometry args={[2.35, 0.14, 1.24]} />
            <meshStandardMaterial color="#7B1828" roughness={0.5} />
          </mesh>
          <mesh position={[1.05, -0.05, 0]} rotation={[0, 0, -0.35]} castShadow>
            <boxGeometry args={[0.16, 0.82, 1.26]} />
            <meshStandardMaterial color="#9E1F34" roughness={0.42} />
          </mesh>
          {/* Backrest */}
          <mesh position={[-1.18, 0.14, 0]} rotation={[0, 0, 0.22]} castShadow>
            <boxGeometry args={[0.18, 0.96, 1.26]} />
            <meshStandardMaterial color="#9E1F34" roughness={0.42} />
          </mesh>
          {/* Gold Top Trim Rails */}
          {[-0.64, 0.64].map((tz, i) => (
            <mesh key={i} position={[0, 0.24, tz]}>
              <boxGeometry args={[2.15, 0.085, 0.09]} />
              <meshStandardMaterial color="#F6DC99" metalness={0.82} roughness={0.22} />
            </mesh>
          ))}
          <mesh position={[1.18, 0.34, 0]}>
            <boxGeometry args={[0.14, 0.1, 1.38]} />
            <meshStandardMaterial color="#F6DC99" metalness={0.82} roughness={0.22} />
          </mesh>
          {/* Velvet Seat Bench */}
          <mesh position={[-0.22, -0.18, 0]}>
            <boxGeometry args={[0.88, 0.26, 1.12]} />
            <meshStandardMaterial color="#5E1422" roughness={0.82} />
          </mesh>

          {/* Overflowing Toy Gift Sack & Mini Wrapped Presents */}
          <mesh position={[-0.82, 0.12, 0]} scale={[1.0, 1.15, 0.95]} castShadow>
            <sphereGeometry args={[0.52, 14, 14]} />
            <meshStandardMaterial color="#2D6A4F" roughness={0.86} />
          </mesh>
          <mesh position={[-0.78, 0.56, 0]}>
            <torusGeometry args={[0.2, 0.045, 8, 14]} />
            <meshStandardMaterial color="#F4DCA4" roughness={0.5} />
          </mesh>
          <mesh position={[-0.68, 0.28, 0.34]} rotation={[0.1, 0.3, 0.2]}>
            <boxGeometry args={[0.38, 0.38, 0.38]} />
            <meshStandardMaterial color="#D8BD83" roughness={0.48} />
          </mesh>
          <mesh position={[-0.62, 0.22, -0.32]} rotation={[-0.1, -0.4, 0.1]}>
            <boxGeometry args={[0.34, 0.34, 0.34]} />
            <meshStandardMaterial color="#263B62" roughness={0.52} />
          </mesh>

          {/* Hanging Warm Bow Lantern */}
          <group position={[1.38, 0.18, 0.58]}>
            <mesh position={[0, 0.16, 0]}>
              <cylinderGeometry args={[0.02, 0.02, 0.22, 6]} />
              <meshStandardMaterial color="#D9AD4B" metalness={0.8} roughness={0.25} />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.1, 0.085, 0.24, 8]} />
              <meshStandardMaterial
                color="#FFF5D4"
                emissive="#FFCB6B"
                emissiveIntensity={3.2}
                toneMapped={false}
              />
            </mesh>
            <pointLight ref={lanternGlowRef} color="#FFD27A" intensity={2.8} distance={7} decay={2} />
          </group>
        </group>

        {/* Detailed Seated Santa Claus */}
        <group position={[-0.62, 0.96, 0]}>
          {/* Fur-trimmed Velvet Coat Torso */}
          <mesh position={[0, 0.48, 0]} castShadow>
            <cylinderGeometry args={[0.32, 0.42, 0.86, 14]} />
            <meshStandardMaterial color="#B52238" roughness={0.68} />
          </mesh>
          {/* White Fur Trim down front & collar */}
          <mesh position={[0.34, 0.48, 0]}>
            <boxGeometry args={[0.08, 0.82, 0.14]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.92} />
          </mesh>
          <mesh position={[0, 0.86, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.31, 0.075, 8, 16]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.92} />
          </mesh>
          {/* Black Belt & Gold Buckle */}
          <mesh position={[0, 0.38, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.38, 0.048, 8, 16]} />
            <meshStandardMaterial color="#181C24" roughness={0.55} />
          </mesh>
          <mesh position={[0.39, 0.38, 0]}>
            <boxGeometry args={[0.06, 0.15, 0.17]} />
            <meshStandardMaterial color="#F4DCA4" metalness={0.82} roughness={0.22} />
          </mesh>

          {/* Left Arm holding Golden Reins */}
          <group position={[0.1, 0.72, -0.36]} rotation={[0.45, 0, -0.78]}>
            <mesh position={[0, -0.22, 0]}>
              <cylinderGeometry args={[0.082, 0.092, 0.48, 8]} />
              <meshStandardMaterial color="#B52238" roughness={0.68} />
            </mesh>
            <mesh position={[0, -0.47, 0]}>
              <sphereGeometry args={[0.088, 8, 8]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.9} />
            </mesh>
          </group>

          {/* Right Arm (holds reins during flight, waves warmly after stopping!) */}
          <group ref={santaArmRef} position={[0.08, 0.72, 0.36]}>
            <mesh position={[0, -0.24, 0]}>
              <cylinderGeometry args={[0.082, 0.092, 0.5, 8]} />
              <meshStandardMaterial color="#B52238" roughness={0.68} />
            </mesh>
            <mesh position={[0, -0.5, 0]}>
              <sphereGeometry args={[0.092, 8, 8]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.9} />
            </mesh>
          </group>

          {/* Santa Head, Beard, Cheeks & Hat */}
          <group ref={santaHeadRef} position={[0.02, 1.08, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.25, 14, 14]} />
              <meshStandardMaterial color="#F7D5B8" roughness={0.72} />
            </mesh>
            {/* Fluffy White Beard & Mustache */}
            <mesh position={[0.15, -0.1, 0]}>
              <sphereGeometry args={[0.22, 12, 12]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.92} />
            </mesh>
            <mesh position={[0.16, -0.28, 0]} rotation={[0, 0, 0.2]}>
              <coneGeometry args={[0.17, 0.28, 10]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.92} />
            </mesh>
            {/* Eyes & Rosy Cheeks */}
            {[-0.08, 0.08].map((ez, eIdx) => (
              <mesh key={eIdx} position={[0.21, 0.06, ez]}>
                <sphereGeometry args={[0.024, 8, 8]} />
                <meshStandardMaterial color="#1B1F29" roughness={0.3} />
              </mesh>
            ))}
            {[-0.14, 0.14].map((cz, cIdx) => (
              <mesh key={cIdx} position={[0.19, -0.02, cz]}>
                <sphereGeometry args={[0.042, 8, 8]} />
                <meshStandardMaterial color="#F28C96" transparent opacity={0.75} roughness={0.8} />
              </mesh>
            ))}
            {/* Classic Red Hat with Pom-Pom */}
            <mesh position={[0, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.24, 0.068, 8, 16]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.92} />
            </mesh>
            <mesh position={[-0.08, 0.36, 0]} rotation={[0, 0, 0.34]} castShadow>
              <coneGeometry args={[0.23, 0.5, 12]} />
              <meshStandardMaterial color="#B52238" roughness={0.68} />
            </mesh>
            <mesh position={[-0.22, 0.56, 0]}>
              <sphereGeometry args={[0.082, 10, 10]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.9} />
            </mesh>
          </group>
        </group>

        {/* Golden Harness Reins connecting Sleigh Bow to Both Reindeer */}
        {[-0.42, 0.42].map((rz, idx) => (
          <mesh
            key={idx}
            position={[1.75, 1.24, rz * 0.92]}
            rotation={[0, rz > 0 ? 0.05 : -0.05, -0.05]}
          >
            <boxGeometry args={[3.45, 0.036, 0.036]} />
            <meshStandardMaterial
              color="#FFE29E"
              emissive="#D8BD83"
              emissiveIntensity={0.7}
              metalness={0.6}
              roughness={0.3}
            />
          </mesh>
        ))}

        {/* Two Large Detailed Reindeer (Rear + Lead Rudolph) */}
        <ReindeerModel
          position={[2.05, 0, -0.46]}
          isLead={false}
          legRefs={deer1Legs}
          bodyRef={deer1Body}
          headRef={deer1Head}
        />
        <ReindeerModel
          position={[3.62, 0, 0.44]}
          isLead
          legRefs={deer2Legs}
          bodyRef={deer2Body}
          headRef={deer2Head}
        />
      </group>
    </group>
  );
}
