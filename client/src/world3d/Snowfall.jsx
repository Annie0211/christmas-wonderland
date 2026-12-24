import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function SnowLayer({ count, size, opacity, speedRange, span, maxHeight, snowTexture, windStrength }) {
  const pointsRef = useRef();

  const { positions, speeds, drifts, driftAmps } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    const drf = new Float32Array(count);
    const amp = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * span;
      pos[i * 3 + 1] = Math.random() * maxHeight;
      pos[i * 3 + 2] = (Math.random() - 0.5) * span - 14;
      spd[i] = speedRange[0] + Math.random() * (speedRange[1] - speedRange[0]);
      drf[i] = Math.random() * Math.PI * 2;
      amp[i] = 0.25 + Math.random() * 0.52;
    }
    return { positions: pos, speeds: spd, drifts: drf, driftAmps: amp };
  }, [count, span, maxHeight, speedRange]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const posAttr = pointsRef.current.geometry.attributes.position;
    const arr = posAttr.array;
    const gustX = Math.sin(t * 0.22) * windStrength;
    const gustZ = Math.cos(t * 0.17) * windStrength * 0.5;
    const halfSpan = span * 0.5;

    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      arr[idx + 1] -= speeds[i] * dt;
      arr[idx] += (Math.sin(t * 0.72 + drifts[i]) * driftAmps[i] + gustX) * dt;
      arr[idx + 2] += (Math.cos(t * 0.54 + drifts[i]) * driftAmps[i] * 0.72 + gustZ) * dt;

      if (arr[idx + 1] < -0.5) {
        arr[idx + 1] = maxHeight - Math.random() * 2;
        arr[idx] = (Math.random() - 0.5) * span;
      }
      if (arr[idx] > halfSpan) arr[idx] -= span;
      else if (arr[idx] < -halfSpan) arr[idx] += span;
    }
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} key={`snow-layer-${count}-${size}`}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        map={snowTexture}
        size={size}
        color="#FFF9EE"
        transparent
        opacity={opacity}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

/**
 * Multi-layered 3D Snowfall Particle System
 * Combines near larger flakes, mid-ground swirling flakes, and distant fine snow
 * with natural wind gusts and clean texture disposal.
 */
export default function Snowfall({ quality = 'high' }) {
  const snowTexture = useMemo(() => {
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      2,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, 'rgba(255, 252, 248, 1)');
    grad.addColorStop(0.42, 'rgba(240, 236, 224, 0.75)');
    grad.addColorStop(1, 'rgba(243, 232, 210, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      snowTexture.dispose();
    };
  }, [snowTexture]);

  const nearCount = quality === 'low' ? 160 : quality === 'balanced' ? 380 : 620;
  const midCount = quality === 'low' ? 240 : quality === 'balanced' ? 580 : 950;
  const farCount = quality === 'low' ? 160 : quality === 'balanced' ? 420 : 750;

  return (
    <group>
      <SnowLayer
        count={nearCount}
        size={0.46}
        opacity={0.92}
        speedRange={[1.8, 2.9]}
        span={90}
        maxHeight={30}
        snowTexture={snowTexture}
        windStrength={0.42}
      />
      <SnowLayer
        count={midCount}
        size={0.29}
        opacity={0.78}
        speedRange={[1.1, 2.0]}
        span={120}
        maxHeight={35}
        snowTexture={snowTexture}
        windStrength={0.28}
      />
      <SnowLayer
        count={farCount}
        size={0.18}
        opacity={0.55}
        speedRange={[0.7, 1.3]}
        span={148}
        maxHeight={40}
        snowTexture={snowTexture}
        windStrength={0.16}
      />
    </group>
  );
}
