import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { soundEngine } from '../../utils/soundEngine';

// Relative times (seconds after gift is opened!)
const FIREWORKS_SPEC = [
  { launchTime: 0.15, burstTime: 0.7, x: -7.2, y: 8.4, z: -9.5, color: '#FFE184' },
  { launchTime: 0.5, burstTime: 1.08, x: -1.4, y: 9.8, z: -10.2, color: '#FF7C9C' },
  { launchTime: 0.85, burstTime: 1.42, x: 4.2, y: 8.9, z: -9.6, color: '#7CF2D2' },
  { launchTime: 1.2, burstTime: 1.78, x: -4.2, y: 10.6, z: -10.5, color: '#C79BFF' },
  { launchTime: 1.55, burstTime: 2.15, x: 1.8, y: 10.2, z: -10.0, color: '#FFEFC4' },
];

/**
 * Samples 2D canvas points rendered in the exact title font ('Cinzel Decorative')
 * so golden firework sparks gather cleanly into the words "MERRY CHRISTMAS".
 */
function sampleTextPoints(text, maxPoints) {
  const width = 940;
  const height = 164;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return [];

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 68px "Cinzel Decorative", "Cinzel", Georgia, serif';
  ctx.fillText(text, width / 2, height / 2);

  const img = ctx.getImageData(0, 0, width, height).data;
  const candidates = [];
  const step = 3;
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const alpha = img[(y * width + x) * 4 + 3];
      if (alpha > 135) {
        candidates.push([(x - width / 2) / width, (height / 2 - y) / height]);
      }
    }
  }

  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor((((Math.sin(i * 12.9898) * 43758.5453) % 1) + 1) % 1 * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  return candidates.slice(0, maxPoints);
}

/**
 * Scene C – Magical Merry Christmas Fireworks
 * Triggers ONLY after the gift box is opened:
 * - Launches colorful rockets with sparkling rising trails
 * - Explodes into colorful radial bursts with a cinematic sky flash light
 * - Gathers glowing golden sparks into "MERRY CHRISTMAS" across the night sky
 */
export default function FireworksAndTitleSparks({
  elapsedRef,
  fireworksStartTime,
  animRunId,
  titleWorldPos = [-1.4, 7.8, -8.5],
  titleWidth = 11.4,
  titleHeight = 1.98,
  quality = 'high',
  reducedMotion = false,
  onTitleFormed,
}) {
  const [fontReadyTick, setFontReadyTick] = useState(0);
  const firedRef = useRef(new Set());
  const titleFormedNotifiedRef = useRef(false);
  const rocketRefs = useRef([]);
  const skyFlashLightRef = useRef();
  const burstPointsRef = useRef();
  const trailPointsRef = useRef();
  const titlePointsRef = useRef();

  const sparksPerBurst = quality === 'low' ? 44 : quality === 'balanced' ? 76 : 110;
  const totalBurstSparks = FIREWORKS_SPEC.length * sparksPerBurst;
  const trailSparksPerRocket = quality === 'low' ? 12 : 22;
  const totalTrailSparks = FIREWORKS_SPEC.length * trailSparksPerRocket;
  const maxTextSparks = quality === 'low' ? 480 : quality === 'balanced' ? 920 : 1400;

  useEffect(() => {
    let active = true;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (active) setFontReadyTick((n) => n + 1);
      });
    }
    return () => {
      active = false;
    };
  }, []);

  const sparkTexture = useMemo(() => {
    const size = 64;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,235,170,0.88)');
    g.addColorStop(1, 'rgba(255,210,120,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      sparkTexture.dispose();
    };
  }, [sparkTexture]);

  const { burstPositions, burstColors, burstDirs, burstSpeeds } = useMemo(() => {
    const pos = new Float32Array(totalBurstSparks * 3);
    const col = new Float32Array(totalBurstSparks * 3);
    const dirs = new Float32Array(totalBurstSparks * 3);
    const speeds = new Float32Array(totalBurstSparks);
    const cObj = new THREE.Color();

    FIREWORKS_SPEC.forEach((fw, fIdx) => {
      cObj.set(fw.color);
      for (let i = 0; i < sparksPerBurst; i++) {
        const idx = fIdx * sparksPerBurst + i;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        dirs[idx * 3] = Math.sin(phi) * Math.cos(theta);
        dirs[idx * 3 + 1] = Math.cos(phi);
        dirs[idx * 3 + 2] = Math.sin(phi) * Math.sin(theta) * 0.45;
        speeds[idx] = 2.0 + Math.random() * 3.1;

        col[idx * 3] = cObj.r;
        col[idx * 3 + 1] = cObj.g;
        col[idx * 3 + 2] = cObj.b;
      }
    });
    return { burstPositions: pos, burstColors: col, burstDirs: dirs, burstSpeeds: speeds };
  }, [totalBurstSparks, sparksPerBurst]);

  const { trailPositions, trailColors } = useMemo(() => {
    const pos = new Float32Array(totalTrailSparks * 3);
    const col = new Float32Array(totalTrailSparks * 3);
    const cObj = new THREE.Color();
    FIREWORKS_SPEC.forEach((fw, fIdx) => {
      cObj.set(fw.color);
      for (let i = 0; i < trailSparksPerRocket; i++) {
        const idx = fIdx * trailSparksPerRocket + i;
        col[idx * 3] = cObj.r;
        col[idx * 3 + 1] = cObj.g;
        col[idx * 3 + 2] = cObj.b;
      }
    });
    return { trailPositions: pos, trailColors: col };
  }, [totalTrailSparks, trailSparksPerRocket]);

  const textData = useMemo(() => {
    const pts = sampleTextPoints('MERRY CHRISTMAS', maxTextSparks);
    const count = pts.length;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const origins = new Float32Array(count * 3);
    const targets = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    const cGold = new THREE.Color('#FFE49C');
    const cWarm = new THREE.Color('#FFF9DF');
    const cRose = new THREE.Color('#FFD2B8');
    const cTmp = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const fw = FIREWORKS_SPEC[i % FIREWORKS_SPEC.length];
      origins[i * 3] = fw.x + (Math.random() - 0.5) * 1.6;
      origins[i * 3 + 1] = fw.y + (Math.random() - 0.5) * 1.4;
      origins[i * 3 + 2] = fw.z;

      targets[i * 3] = titleWorldPos[0] + pts[i][0] * titleWidth;
      targets[i * 3 + 1] = titleWorldPos[1] + pts[i][1] * titleHeight;
      targets[i * 3 + 2] = titleWorldPos[2];

      cTmp.lerpColors(i % 5 === 0 ? cRose : cGold, cWarm, Math.random());
      col[i * 3] = cTmp.r;
      col[i * 3 + 1] = cTmp.g;
      col[i * 3 + 2] = cTmp.b;
      phases[i] = Math.random() * Math.PI * 2;
    }

    return { count, pos, col, origins, targets, phases };
  }, [maxTextSparks, titleWorldPos, titleWidth, titleHeight, fontReadyTick]);

  useEffect(() => {
    firedRef.current.clear();
    titleFormedNotifiedRef.current = false;
  }, [animRunId, fireworksStartTime]);

  useFrame((state) => {
    if (fireworksStartTime == null) {
      if (burstPointsRef.current) burstPointsRef.current.material.opacity = 0;
      if (trailPointsRef.current) trailPointsRef.current.material.opacity = 0;
      if (titlePointsRef.current) titlePointsRef.current.material.opacity = 0;
      if (skyFlashLightRef.current) skyFlashLightRef.current.intensity = 0;
      rocketRefs.current.forEach((r) => {
        if (r) r.visible = false;
      });
      return;
    }

    const fwElapsed = reducedMotion ? 4.0 : Math.max(0, elapsedRef.current - fireworksStartTime);
    const clock = state.clock.elapsedTime;

    let flashPower = 0;

    // 1. Update rising firework rockets, sparkling trails & radial bursts
    if (burstPointsRef.current && trailPointsRef.current) {
      const attr = burstPointsRef.current.geometry.attributes.position;
      const arr = attr.array;
      const trailAttr = trailPointsRef.current.geometry.attributes.position;
      const trailArr = trailAttr.array;

      FIREWORKS_SPEC.forEach((fw, fIdx) => {
        const rocket = rocketRefs.current[fIdx];
        const inFlight = !reducedMotion && fwElapsed >= fw.launchTime && fwElapsed < fw.burstTime;
        if (rocket) {
          rocket.visible = inFlight;
          if (inFlight) {
            const p = (fwElapsed - fw.launchTime) / (fw.burstTime - fw.launchTime);
            const eased = 1 - Math.pow(1 - p, 2);
            rocket.position.set(fw.x, THREE.MathUtils.lerp(0.6, fw.y, eased), fw.z);
          }
        }

        // Sparkling rocket trail behind each shell
        for (let k = 0; k < trailSparksPerRocket; k++) {
          const tIdx = fIdx * trailSparksPerRocket + k;
          if (!inFlight) {
            trailArr[tIdx * 3 + 1] = -99;
          } else {
            const p = (fwElapsed - fw.launchTime) / (fw.burstTime - fw.launchTime);
            const trailP = Math.max(0, p - (k / trailSparksPerRocket) * 0.24);
            const eased = 1 - Math.pow(1 - trailP, 2);
            trailArr[tIdx * 3] = fw.x + Math.sin(clock * 14 + k) * 0.14;
            trailArr[tIdx * 3 + 1] = THREE.MathUtils.lerp(0.6, fw.y, eased);
            trailArr[tIdx * 3 + 2] = fw.z + Math.cos(clock * 12 + k) * 0.14;
          }
        }

        if (!reducedMotion && fwElapsed >= fw.burstTime && !firedRef.current.has(fIdx)) {
          firedRef.current.add(fIdx);
          soundEngine.playFireworkBurst();
        }

        const age = fwElapsed - fw.burstTime;
        if (!reducedMotion && age >= 0 && age < 0.45) {
          flashPower = Math.max(flashPower, (1 - age / 0.45) * 18);
        }

        const active = !reducedMotion && age >= 0 && age < 2.2;
        for (let i = 0; i < sparksPerBurst; i++) {
          const idx = fIdx * sparksPerBurst + i;
          if (!active) {
            arr[idx * 3 + 1] = -99;
          } else {
            const drag = 1 - Math.exp(-2.1 * age);
            const d = burstSpeeds[idx] * drag * 0.96;
            arr[idx * 3] = fw.x + burstDirs[idx * 3] * d;
            arr[idx * 3 + 1] = fw.y + burstDirs[idx * 3 + 1] * d - age * age * 0.58;
            arr[idx * 3 + 2] = fw.z + burstDirs[idx * 3 + 2] * d;
          }
        }
      });

      attr.needsUpdate = true;
      trailAttr.needsUpdate = true;
      trailPointsRef.current.material.opacity = reducedMotion ? 0 : 0.92;

      const mat = burstPointsRef.current.material;
      if (reducedMotion || fwElapsed < 0.7) {
        mat.opacity = 0;
      } else if (fwElapsed < 2.8) {
        mat.opacity = 0.98;
      } else {
        mat.opacity = Math.max(0, 1 - (fwElapsed - 2.8) / 1.2);
      }
    }

    if (skyFlashLightRef.current) {
      skyFlashLightRef.current.intensity = flashPower;
    }

    // 2. Gather golden firework particles into "MERRY CHRISTMAS" across the night sky
    if (titlePointsRef.current) {
      const attr = titlePointsRef.current.geometry.attributes.position;
      const arr = attr.array;
      const mat = titlePointsRef.current.material;

      if (reducedMotion) {
        for (let i = 0; i < textData.count; i++) {
          arr[i * 3] = textData.targets[i * 3];
          arr[i * 3 + 1] = textData.targets[i * 3 + 1];
          arr[i * 3 + 2] = textData.targets[i * 3 + 2];
        }
        attr.needsUpdate = true;
        mat.opacity = 0.6;
        if (!titleFormedNotifiedRef.current && onTitleFormed) {
          titleFormedNotifiedRef.current = true;
          onTitleFormed();
        }
      } else if (fwElapsed < 0.9) {
        mat.opacity = 0;
      } else {
        const p = THREE.MathUtils.clamp((fwElapsed - 0.9) / 1.85, 0, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        const swirlAmp = (1 - eased) * 1.25;
        const gentleFloat = eased > 0.95 ? 0.035 : 0;

        for (let i = 0; i < textData.count; i++) {
          const idx = i * 3;
          const ph = textData.phases[i];
          const sx = Math.sin(clock * 3.8 + ph) * (swirlAmp + gentleFloat);
          const sy = Math.cos(clock * 3.4 + ph) * (swirlAmp * 0.55 + gentleFloat);
          arr[idx] = THREE.MathUtils.lerp(textData.origins[idx], textData.targets[idx], eased) + sx;
          arr[idx + 1] =
            THREE.MathUtils.lerp(textData.origins[idx + 1], textData.targets[idx + 1], eased) + sy;
          arr[idx + 2] = THREE.MathUtils.lerp(textData.origins[idx + 2], textData.targets[idx + 2], eased);
        }
        attr.needsUpdate = true;

        if (fwElapsed >= 2.2 && !titleFormedNotifiedRef.current && onTitleFormed) {
          titleFormedNotifiedRef.current = true;
          onTitleFormed();
        }

        if (fwElapsed < 2.6) {
          mat.opacity = THREE.MathUtils.clamp((fwElapsed - 0.9) / 0.55, 0, 1) * 0.98;
        } else {
          const settle = THREE.MathUtils.clamp((fwElapsed - 2.6) / 0.7, 0, 1);
          mat.opacity = THREE.MathUtils.lerp(0.98, 0.55 + 0.14 * Math.sin(clock * 2.4), settle);
        }
      }
    }
  });

  return (
    <group>
      {/* Cinematic Sky Flash Light during bursts */}
      <pointLight
        ref={skyFlashLightRef}
        position={[titleWorldPos[0], titleWorldPos[1] + 1, titleWorldPos[2] + 3]}
        color="#FFE29A"
        intensity={0}
        distance={42}
        decay={1.6}
      />

      {/* Rising Firework Streak Shells */}
      {FIREWORKS_SPEC.map((fw, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            rocketRefs.current[idx] = el;
          }}
          visible={false}
        >
          <sphereGeometry args={[0.17, 8, 8]} />
          <meshBasicMaterial color={fw.color} toneMapped={false} />
        </mesh>
      ))}

      {/* Sparkling Rocket Trails */}
      <points ref={trailPointsRef} key={`trail-${totalTrailSparks}`}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={totalTrailSparks} array={trailPositions} itemSize={3} />
          <bufferAttribute attach="attributes-color" count={totalTrailSparks} array={trailColors} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial
          map={sparkTexture}
          size={quality === 'low' ? 0.34 : 0.28}
          vertexColors
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Radial Burst Sparks */}
      <points ref={burstPointsRef} key={`burst-${totalBurstSparks}`}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={totalBurstSparks}
            array={burstPositions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={totalBurstSparks}
            array={burstColors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          map={sparkTexture}
          size={quality === 'low' ? 0.44 : 0.38}
          vertexColors
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Sparks Gathering into "MERRY CHRISTMAS" */}
      <points ref={titlePointsRef} key={`text-sparks-${textData.count}-${fontReadyTick}`}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={textData.count}
            array={textData.pos}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={textData.count}
            array={textData.col}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          map={sparkTexture}
          size={quality === 'low' ? 0.32 : 0.27}
          vertexColors
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
