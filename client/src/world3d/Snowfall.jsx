import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Soft 3D Snowfall Particle System
 * Uses a procedural radial-gradient canvas texture so flakes render as dreamy
 * soft snow circles rather than harsh squares. Scales smoothly by quality preset.
 */
export default function Snowfall({ quality = 'high' }) {
  const pointsRef = useRef();
  const count = quality === 'low' ? 450 : quality === 'balanced' ? 1050 : 1800;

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
    grad.addColorStop(0, 'rgba(255, 252, 245, 1)');
    grad.addColorStop(0.5, 'rgba(243, 232, 210, 0.65)');
    grad.addColorStop(1, 'rgba(243, 232, 210, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);

  const { positions, speeds, drifts } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    const drf = new Float32Array(count);
    const span = 96;
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * span;
      pos[i * 3 + 1] = Math.random() * 34;
      pos[i * 3 + 2] = (Math.random() - 0.5) * span;
      spd[i] = 1.1 + Math.random() * 1.4;
      drf[i] = Math.random() * Math.PI * 2;
    }
    return { positions: pos, speeds: spd, drifts: drf };
  }, [count]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const posAttr = pointsRef.current.geometry.attributes.position;
    const arr = posAttr.array;

    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      arr[idx + 1] -= speeds[i] * dt;
      arr[idx] += Math.sin(t * 0.7 + drifts[i]) * 0.42 * dt;
      arr[idx + 2] += Math.cos(t * 0.55 + drifts[i]) * 0.28 * dt;

      if (arr[idx + 1] < -0.5) {
        arr[idx + 1] = 33 + Math.random() * 3;
      }
    }
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} key={`snow-${count}`}>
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
        size={0.34}
        color="#FFF9EE"
        transparent
        opacity={0.86}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}
