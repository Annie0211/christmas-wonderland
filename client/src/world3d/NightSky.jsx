import React, { useMemo, useRef } from 'react';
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

    vec3 horizonColor = vec3(0.165, 0.135, 0.305); // Enchanted purple-blue horizon
    vec3 midColor = vec3(0.082, 0.135, 0.275);     // Midnight blue
    vec3 zenithColor = vec3(0.032, 0.055, 0.145);  // Deep celestial night

    vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.32, h));
    col = mix(col, zenithColor, smoothstep(0.28, 0.85, h));

    // Subtle fairytale aurora curtain in the northern/upper sky
    float wave1 = sin(dir.x * 5.0 + uTime * 0.22 + sin(dir.z * 3.0)) * 0.5 + 0.5;
    float wave2 = sin(dir.x * 8.5 - uTime * 0.16 + dir.z * 4.0) * 0.5 + 0.5;
    float auroraBand = smoothstep(0.14, 0.38, h) * (1.0 - smoothstep(0.42, 0.72, h));
    float auroraMask = auroraBand * pow(wave1 * 0.65 + wave2 * 0.35, 2.2);

    vec3 auroraGreen = vec3(0.24, 0.58, 0.52);
    vec3 auroraViolet = vec3(0.50, 0.28, 0.62);
    vec3 auroraGold = vec3(0.85, 0.74, 0.51);
    vec3 auroraCol = mix(auroraGreen, auroraViolet, wave2);
    auroraCol = mix(auroraCol, auroraGold, 0.18 * wave1);

    col += auroraCol * auroraMask * 0.42;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export default function NightSky({ quality = 'high' }) {
  const skyMatRef = useRef();
  const starsRef = useRef();

  const starCount = quality === 'low' ? 450 : quality === 'balanced' ? 850 : 1200;

  const skyUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
    }),
    []
  );

  const { starPositions, starColors } = useMemo(() => {
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const palette = [
      new THREE.Color('#FFF9EE'),
      new THREE.Color('#F4DCA4'),
      new THREE.Color('#CFE4FF'),
      new THREE.Color('#E8D3FF'),
    ];

    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(0.12 + Math.random() * 0.88); // Above horizon
      const r = 115 + Math.random() * 18;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    return { starPositions: positions, starColors: colors };
  }, [starCount]);

  useFrame((state, delta) => {
    if (skyMatRef.current) {
      skyMatRef.current.uniforms.uTime.value += delta;
    }
    if (starsRef.current) {
      starsRef.current.rotation.y += delta * 0.004;
    }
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

      {/* Sparkling Night Stars */}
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
          size={0.95}
          vertexColors
          transparent
          opacity={0.92}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      {/* Luminous Fairytale Full Moon */}
      <group position={[-42, 46, -78]}>
        <mesh>
          <sphereGeometry args={[6.2, 24, 24]} />
          <meshBasicMaterial color="#FFF6DE" fog={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[10.5, 20, 20]} />
          <meshBasicMaterial
            color="#D8BD83"
            transparent
            opacity={0.16}
            depthWrite={false}
            fog={false}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[17, 20, 20]} />
          <meshBasicMaterial
            color="#6E7AC4"
            transparent
            opacity={0.07}
            depthWrite={false}
            fog={false}
          />
        </mesh>
      </group>
    </group>
  );
}
