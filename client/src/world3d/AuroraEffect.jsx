import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const auroraVertex = `
  varying vec2 vUv;
  uniform float uTime;
  void main() {
    vUv = uv;
    vec3 pos = position;
    pos.z += sin(pos.x * 0.14 + uTime * 0.45) * 2.4;
    pos.y += cos(pos.x * 0.1 + uTime * 0.32) * 1.1;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const auroraFragment = `
  varying vec2 vUv;
  uniform float uTime;
  void main() {
    float wave1 = sin(vUv.x * 14.0 + uTime * 0.55) * 0.5 + 0.5;
    float wave2 = sin(vUv.x * 23.0 - uTime * 0.38) * 0.5 + 0.5;
    float verticalFade = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y));
    float edgeFade = smoothstep(0.0, 0.15, vUv.x) * (1.0 - smoothstep(0.85, 1.0, vUv.x));
    float alpha = verticalFade * edgeFade * (0.35 + 0.65 * pow(wave1 * 0.6 + wave2 * 0.4, 1.6)) * 0.72;

    vec3 emerald = vec3(0.28, 0.92, 0.74);
    vec3 violet = vec3(0.62, 0.38, 0.95);
    vec3 gold = vec3(0.98, 0.86, 0.56);
    vec3 col = mix(emerald, violet, wave2);
    col = mix(col, gold, 0.22 * wave1);

    gl_FragColor = vec4(col, alpha);
  }
`;

/**
 * Animated Northern Lights (Aurora Borealis) curtain over the Secret Area sky.
 */
export default function AuroraEffect({ position = [9.5, 25, -95] }) {
  const mat1Ref = useRef();
  const mat2Ref = useRef();

  const uniforms1 = useMemo(() => ({ uTime: { value: 0 } }), []);
  const uniforms2 = useMemo(() => ({ uTime: { value: 3.2 } }), []);

  useFrame((_, delta) => {
    if (mat1Ref.current) mat1Ref.current.uniforms.uTime.value += delta;
    if (mat2Ref.current) mat2Ref.current.uniforms.uTime.value += delta * 0.85;
  });

  return (
    <group position={position}>
      <mesh rotation={[0.18, 0, 0]}>
        <planeGeometry args={[92, 26, 48, 8]} />
        <shaderMaterial
          ref={mat1Ref}
          vertexShader={auroraVertex}
          fragmentShader={auroraFragment}
          uniforms={uniforms1}
          transparent
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh position={[6, 4, -8]} rotation={[0.22, -0.18, 0]}>
        <planeGeometry args={[78, 22, 40, 8]} />
        <shaderMaterial
          ref={mat2Ref}
          vertexShader={auroraVertex}
          fragmentShader={auroraFragment}
          uniforms={uniforms2}
          transparent
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
