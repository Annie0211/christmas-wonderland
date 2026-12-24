import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const skyVertexShader = `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const skyFragmentShader = `
  uniform float uTime;
  varying vec3 vWorldPosition;

  void main() {
    vec3 dir = normalize(vWorldPosition);
    float h = clamp(dir.y, 0.0, 1.0);

    vec3 horizonColor = vec3(0.155, 0.118, 0.295); // Deep enchanted violet-blue horizon
    vec3 midColor = vec3(0.068, 0.112, 0.255);     // Fairytale midnight blue
    vec3 zenithColor = vec3(0.024, 0.042, 0.125);  // Celestial night zenith

    vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.34, h));
    col = mix(col, zenithColor, smoothstep(0.28, 0.86, h));

    // Layered animated aurora ribbons across the night sky
    float wave1 = sin(dir.x * 5.2 + uTime * 0.22 + sin(dir.z * 3.1)) * 0.5 + 0.5;
    float wave2 = sin(dir.x * 8.8 - uTime * 0.17 + dir.z * 4.2) * 0.5 + 0.5;
    float wave3 = cos(dir.z * 6.5 + uTime * 0.13 - dir.x * 3.0) * 0.5 + 0.5;
    float auroraBand = smoothstep(0.12, 0.36, h) * (1.0 - smoothstep(0.42, 0.76, h));
    float auroraMask = auroraBand * pow(wave1 * 0.55 + wave2 * 0.3 + wave3 * 0.15, 2.0);

    vec3 auroraEmerald = vec3(0.22, 0.68, 0.58);
    vec3 auroraViolet = vec3(0.54, 0.30, 0.72);
    vec3 auroraGold = vec3(0.90, 0.78, 0.52);
    vec3 auroraCol = mix(auroraEmerald, auroraViolet, wave2);
    auroraCol = mix(auroraCol, auroraGold, 0.22 * wave1 * wave3);

    col += auroraCol * auroraMask * 0.52;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export default function NightSky({ quality = 'high' }) {
  const skyMatRef = useRef();
  const starsRef = useRef();
  const brightStarsRef = useRef();
  const brightStarsMatRef = useRef();
  const cloudsRef = useRef([]);

  const starCount = quality === 'low' ? 480 : quality === 'balanced' ? 920 : 1400;
  const brightStarCount = quality === 'low' ? 45 : quality === 'balanced' ? 90 : 140;

  const skyUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
    }),
    []
  );

  // Soft procedural cloud puff texture for magical night clouds
  const cloudTexture = useMemo(() => {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const drawBlob = (x, y, r, alpha) => {
      const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
      g.addColorStop(0, `rgba(175, 195, 245, ${alpha})`);
      g.addColorStop(0.55, `rgba(125, 145, 210, ${alpha * 0.45})`);
      g.addColorStop(1, 'rgba(90, 110, 180, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };
    drawBlob(64, 66, 44, 0.42);
    drawBlob(40, 70, 32, 0.32);
    drawBlob(88, 70, 34, 0.32);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      cloudTexture.dispose();
    };
  }, [cloudTexture]);

  const { starPositions, starColors, brightPositions, brightColors } = useMemo(() => {
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const bPos = new Float32Array(brightStarCount * 3);
    const bCol = new Float32Array(brightStarCount * 3);
    const palette = [
      new THREE.Color('#FFF9EE'),
      new THREE.Color('#F4DCA4'),
      new THREE.Color('#CFE4FF'),
      new THREE.Color('#E8D3FF'),
    ];

    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(0.1 + Math.random() * 0.9);
      const r = 115 + Math.random() * 18;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    for (let i = 0; i < brightStarCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(0.16 + Math.random() * 0.82);
      const r = 108 + Math.random() * 12;
      bPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      bPos[i * 3 + 1] = r * Math.cos(phi);
      bPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const c = palette[(i * 3) % palette.length];
      bCol[i * 3] = c.r;
      bCol[i * 3 + 1] = c.g;
      bCol[i * 3 + 2] = c.b;
    }
    return {
      starPositions: positions,
      starColors: colors,
      brightPositions: bPos,
      brightColors: bCol,
    };
  }, [starCount, brightStarCount]);

  const magicalClouds = useMemo(() => {
    if (quality === 'low') return [];
    const count = quality === 'balanced' ? 7 : 12;
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 + 0.3;
      const r = 68 + (i % 3) * 14;
      return {
        x: Math.cos(angle) * r,
        y: 22 + (i % 4) * 5.5,
        z: Math.sin(angle) * r,
        scale: [28 + (i % 3) * 8, 12 + (i % 2) * 4, 1],
        speed: 0.08 + (i % 3) * 0.04,
        phase: i * 1.1,
      };
    });
  }, [quality]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (skyMatRef.current) {
      skyMatRef.current.uniforms.uTime.value += delta;
    }
    if (starsRef.current) {
      starsRef.current.rotation.y += delta * 0.004;
    }
    if (brightStarsRef.current) {
      brightStarsRef.current.rotation.y += delta * 0.0055;
    }
    if (brightStarsMatRef.current) {
      brightStarsMatRef.current.opacity = 0.65 + 0.3 * Math.sin(t * 2.1);
    }
    cloudsRef.current.forEach((sprite, idx) => {
      if (!sprite || !magicalClouds[idx]) return;
      const c = magicalClouds[idx];
      sprite.position.x = c.x + Math.sin(t * c.speed + c.phase) * 3.5;
      sprite.material.opacity = 0.14 + 0.04 * Math.sin(t * 0.4 + c.phase);
    });
  });

  return (
    <group>
      {/* Gradient Aurora Sky Dome */}
      <mesh>
        <sphereGeometry args={[145, 32, 24]} />
        <shaderMaterial
          ref={skyMatRef}
          vertexShader={skyVertexShader}
          fragmentShader={skyFragmentShader}
          uniforms={skyUniforms}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Deep Starfield */}
      <points ref={starsRef} key={`stars-${starCount}`}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={starCount}
            array={starPositions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={starCount}
            array={starColors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.92}
          vertexColors
          transparent
          opacity={0.88}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      {/* Twinkling Hero Stars */}
      <points ref={brightStarsRef} key={`bstars-${brightStarCount}`}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={brightStarCount}
            array={brightPositions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={brightStarCount}
            array={brightColors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          ref={brightStarsMatRef}
          size={1.65}
          vertexColors
          transparent
          opacity={0.85}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Subtle Magical Clouds */}
      {magicalClouds.map((cloud, idx) => (
        <sprite
          key={idx}
          ref={(el) => {
            cloudsRef.current[idx] = el;
          }}
          position={[cloud.x, cloud.y, cloud.z]}
          scale={cloud.scale}
        >
          <spriteMaterial
            map={cloudTexture}
            color={idx % 2 === 0 ? '#A8B8EC' : '#C8B0EC'}
            transparent
            opacity={0.16}
            depthWrite={false}
            fog={false}
          />
        </sprite>
      ))}

      {/* Luminous Fairytale Full Moon */}
      <group position={[-42, 46, -78]}>
        <mesh>
          <sphereGeometry args={[6.2, 24, 24]} />
          <meshBasicMaterial color="#FFF6DE" fog={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[10.8, 20, 20]} />
          <meshBasicMaterial
            color="#D8BD83"
            transparent
            opacity={0.18}
            depthWrite={false}
            fog={false}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[18, 20, 20]} />
          <meshBasicMaterial
            color="#7E88D4"
            transparent
            opacity={0.08}
            depthWrite={false}
            fog={false}
          />
        </mesh>
      </group>
    </group>
  );
}
