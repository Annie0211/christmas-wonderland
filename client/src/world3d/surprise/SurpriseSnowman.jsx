import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

/**
 * Detailed procedural Snowman standing cheerfully beside the Christmas Tree.
 * Built purely in code with scarf tails, twig arms, mittens, buttons, carrot nose,
 * rosy cheeks, and top hat with crimson band & holly sprig.
 */
export default function SurpriseSnowman({
  position = [4.5, 0, -0.3],
  rotationY = -0.38,
  scale = 1,
  reducedMotion = false,
}) {
  const headGroupRef = useRef();
  const rightTwigRef = useRef();
  const scarfTailRef = useRef();

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    if (headGroupRef.current) {
      headGroupRef.current.rotation.z = Math.sin(t * 1.2) * 0.045;
    }
    if (rightTwigRef.current) {
      rightTwigRef.current.rotation.z = -0.78 + Math.sin(t * 2.1) * 0.08;
    }
    if (scarfTailRef.current) {
      scarfTailRef.current.rotation.z = 0.24 + Math.sin(t * 2.6) * 0.06;
    }
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Grounded snow mound base */}
      <mesh position={[0, 0.05, 0]} scale={[1.2, 0.28, 1.2]} receiveShadow>
        <sphereGeometry args={[0.85, 16, 12]} />
        <meshStandardMaterial color="#E6EFFA" roughness={0.95} />
      </mesh>

      {/* Bottom Snowball */}
      <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
        <sphereGeometry args={[0.82, 20, 18]} />
        <meshStandardMaterial color="#F2F7FD" roughness={0.88} />
      </mesh>

      {/* Middle Torso Snowball */}
      <mesh position={[0, 1.72, 0]} castShadow receiveShadow>
        <sphereGeometry args={[0.62, 20, 18]} />
        <meshStandardMaterial color="#F4F9FE" roughness={0.88} />
      </mesh>

      {/* Coal Buttons */}
      {[1.5, 1.76, 2.0].map((by, idx) => (
        <mesh key={idx} position={[0, by, 0.56 - idx * 0.03]}>
          <sphereGeometry args={[0.075, 10, 10]} />
          <meshStandardMaterial color="#181D28" roughness={0.7} />
        </mesh>
      ))}

      {/* Crimson Knitted Scarf */}
      <mesh position={[0, 2.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.42, 0.11, 10, 22]} />
        <meshStandardMaterial color="#A92438" roughness={0.82} />
      </mesh>
      {/* Hanging Scarf Tails */}
      <group ref={scarfTailRef} position={[0.22, 2.16, 0.34]} rotation={[0.12, 0.18, 0.24]}>
        <mesh position={[0, -0.32, 0]}>
          <boxGeometry args={[0.18, 0.62, 0.07]} />
          <meshStandardMaterial color="#A92438" roughness={0.82} />
        </mesh>
        <mesh position={[0, -0.58, 0.005]}>
          <boxGeometry args={[0.2, 0.08, 0.08]} />
          <meshStandardMaterial color="#F4DCA4" roughness={0.75} />
        </mesh>
      </group>

      {/* Left Twig Arm + Crimson Mitten */}
      <group position={[-0.56, 1.88, 0]} rotation={[0, 0, 0.85]}>
        <mesh position={[0, 0.42, 0]} castShadow>
          <cylinderGeometry args={[0.032, 0.055, 0.92, 7]} />
          <meshStandardMaterial color="#4D3324" roughness={0.92} />
        </mesh>
        <mesh position={[-0.14, 0.68, 0]} rotation={[0, 0, 0.65]}>
          <cylinderGeometry args={[0.02, 0.03, 0.36, 6]} />
          <meshStandardMaterial color="#4D3324" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.88, 0]}>
          <sphereGeometry args={[0.11, 10, 10]} />
          <meshStandardMaterial color="#A92438" roughness={0.8} />
        </mesh>
      </group>

      {/* Right Twig Arm (gently raised) */}
      <group ref={rightTwigRef} position={[0.56, 1.88, 0]} rotation={[0, 0, -0.78]}>
        <mesh position={[0, 0.42, 0]} castShadow>
          <cylinderGeometry args={[0.032, 0.055, 0.92, 7]} />
          <meshStandardMaterial color="#4D3324" roughness={0.92} />
        </mesh>
        <mesh position={[0.14, 0.66, 0]} rotation={[0, 0, -0.62]}>
          <cylinderGeometry args={[0.02, 0.03, 0.36, 6]} />
          <meshStandardMaterial color="#4D3324" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.88, 0]}>
          <sphereGeometry args={[0.11, 10, 10]} />
          <meshStandardMaterial color="#A92438" roughness={0.8} />
        </mesh>
      </group>

      {/* Head & Hat */}
      <group ref={headGroupRef} position={[0, 2.58, 0]}>
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[0.42, 20, 18]} />
          <meshStandardMaterial color="#F7FBFF" roughness={0.88} />
        </mesh>

        {/* Coal Eyes */}
        {[-0.14, 0.14].map((ex, idx) => (
          <mesh key={idx} position={[ex, 0.11, 0.36]}>
            <sphereGeometry args={[0.052, 10, 10]} />
            <meshStandardMaterial color="#121620" roughness={0.35} />
          </mesh>
        ))}

        {/* Rosy Cheeks */}
        {[-0.22, 0.22].map((cx, idx) => (
          <mesh key={idx} position={[cx, -0.02, 0.33]}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshStandardMaterial color="#F28C96" roughness={0.8} transparent opacity={0.8} />
          </mesh>
        ))}

        {/* Carrot Nose */}
        <mesh position={[0, 0.03, 0.56]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.075, 0.42, 10]} />
          <meshStandardMaterial color="#EE7B2D" roughness={0.68} />
        </mesh>

        {/* Coal Smile */}
        {[-0.14, -0.07, 0, 0.07, 0.14].map((sx, idx) => (
          <mesh key={idx} position={[sx, -0.14 + Math.pow(sx / 0.14, 2) * 0.04, 0.37]}>
            <sphereGeometry args={[0.026, 8, 8]} />
            <meshStandardMaterial color="#1A1F2B" roughness={0.7} />
          </mesh>
        ))}

        {/* Top Hat */}
        <group position={[0, 0.36, -0.02]} rotation={[-0.08, 0, 0.1]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.5, 0.5, 0.065, 20]} />
            <meshStandardMaterial color="#181F30" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.28, 0]} castShadow>
            <cylinderGeometry args={[0.31, 0.34, 0.54, 18]} />
            <meshStandardMaterial color="#1C2438" roughness={0.78} />
          </mesh>
          {/* Hat Crimson Ribbon */}
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.345, 0.348, 0.11, 18]} />
            <meshStandardMaterial color="#A92438" roughness={0.6} />
          </mesh>
          {/* Holly Leaves & Berry */}
          <mesh position={[0.24, 0.12, 0.26]} rotation={[0, 0.6, 0.5]}>
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshStandardMaterial color="#2D6A4F" roughness={0.7} />
          </mesh>
          <mesh position={[0.28, 0.14, 0.28]}>
            <sphereGeometry args={[0.036, 8, 8]} />
            <meshStandardMaterial color="#E63946" roughness={0.4} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
