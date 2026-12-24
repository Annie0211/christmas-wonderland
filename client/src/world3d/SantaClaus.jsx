import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';

/**
 * Cheerful Low-Poly 3D Santa Claus in the Secret Christmas World.
 * Waves warmly beside the Giant Glowing Christmas Tree.
 */
export default function SantaClaus({ position = [4.2, 0, 5.2], rotationY = -0.45 }) {
  const rightArmRef = useRef();
  const bodyRef = useRef();

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (rightArmRef.current) {
      rightArmRef.current.rotation.z = -2.25 + Math.sin(t * 4.2) * 0.32;
    }
    if (bodyRef.current) {
      bodyRef.current.position.y = Math.sin(t * 2.1) * 0.03;
    }
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <group ref={bodyRef}>
        {/* Boots */}
        {[-0.2, 0.2].map((lx, i) => (
          <mesh key={i} position={[lx, 0.22, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.14, 0.44, 10]} />
            <meshStandardMaterial color="#181B24" roughness={0.75} />
          </mesh>
        ))}

        {/* Red Velvet Coat */}
        <mesh position={[0, 0.95, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.56, 1.15, 14]} />
          <meshStandardMaterial color="#A92438" roughness={0.72} />
        </mesh>

        {/* White Fur Coat Hem & Vertical Trim */}
        <mesh position={[0, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.54, 0.08, 8, 18]} />
          <meshStandardMaterial color="#F7FAFF" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.95, 0.46]}>
          <boxGeometry args={[0.16, 1.05, 0.08]} />
          <meshStandardMaterial color="#F7FAFF" roughness={0.92} />
        </mesh>

        {/* Black Belt & Golden Buckle */}
        <mesh position={[0, 0.88, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.48, 0.055, 8, 18]} />
          <meshStandardMaterial color="#1A1D26" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.88, 0.5]}>
          <boxGeometry args={[0.2, 0.18, 0.06]} />
          <meshStandardMaterial color="#F4DCA4" metalness={0.75} roughness={0.25} />
        </mesh>

        {/* Head, Rosy Cheeks & Fluffy White Beard */}
        <mesh position={[0, 1.72, 0]} castShadow>
          <sphereGeometry args={[0.28, 14, 14]} />
          <meshStandardMaterial color="#F6D5B8" roughness={0.75} />
        </mesh>
        <mesh position={[0, 1.58, 0.16]} castShadow>
          <sphereGeometry args={[0.26, 12, 12]} />
          <meshStandardMaterial color="#F7FAFF" roughness={0.94} />
        </mesh>
        <mesh position={[0, 1.4, 0.18]}>
          <coneGeometry args={[0.22, 0.34, 10]} />
          <meshStandardMaterial color="#F7FAFF" roughness={0.94} />
        </mesh>

        {/* Red Santa Hat + White Trim & Pom-Pom */}
        <mesh position={[0, 1.88, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.28, 0.075, 8, 16]} />
          <meshStandardMaterial color="#F7FAFF" roughness={0.92} />
        </mesh>
        <mesh position={[0, 2.12, -0.05]} rotation={[-0.22, 0, 0]} castShadow>
          <coneGeometry args={[0.28, 0.55, 12]} />
          <meshStandardMaterial color="#A92438" roughness={0.72} />
        </mesh>
        <mesh position={[0, 2.38, -0.15]}>
          <sphereGeometry args={[0.085, 10, 10]} />
          <meshStandardMaterial color="#F7FAFF" roughness={0.9} />
        </mesh>

        {/* Left Arm */}
        <group position={[-0.48, 1.32, 0]} rotation={[0, 0, 0.25]}>
          <mesh position={[0, -0.24, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.1, 0.48, 8]} />
            <meshStandardMaterial color="#A92438" roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.5, 0]}>
            <sphereGeometry args={[0.09, 8, 8]} />
            <meshStandardMaterial color="#F7FAFF" roughness={0.9} />
          </mesh>
        </group>

        {/* Right Waving Arm */}
        <group ref={rightArmRef} position={[0.48, 1.32, 0]}>
          <mesh position={[0, -0.24, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.1, 0.48, 8]} />
            <meshStandardMaterial color="#A92438" roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.5, 0]}>
            <sphereGeometry args={[0.09, 8, 8]} />
            <meshStandardMaterial color="#F7FAFF" roughness={0.9} />
          </mesh>
        </group>
      </group>

      <Html position={[0, 2.75, 0]} center distanceFactor={14} zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
        <div
          style={{
            background: 'rgba(139, 36, 56, 0.88)',
            border: '1px solid rgba(244, 220, 164, 0.75)',
            color: '#FFF6DE',
            padding: '4px 12px',
            borderRadius: '999px',
            fontSize: '12px',
            fontFamily: 'var(--font-heading, Georgia, serif)',
            whiteSpace: 'nowrap',
            boxShadow: '0 4px 14px rgba(0,0,0,0.4)',
          }}
        >
          🎅 Santa Claus · Ho Ho Ho!
        </div>
      </Html>
    </group>
  );
}
