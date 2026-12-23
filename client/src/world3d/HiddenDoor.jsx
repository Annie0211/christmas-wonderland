import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { HIDDEN_DOOR } from '../data/worldData';
import { useGameStore } from '../store/useGameStore';

/**
 * Ancient Starlight Door — Hidden monument in the northern pine grove (9.5, 0, -28.8).
 * Requires the Golden Key to unlock. Once unlocked, its double doors smoothly
 * swing open to reveal a radiant aurora Starlight Sanctum & spinning constellation.
 */
export default function HiddenDoor() {
  const secretDoorUnlocked = useGameStore((s) => s.secretDoorUnlocked);
  const leftDoorRef = useRef();
  const rightDoorRef = useRef();
  const sanctumCoreRef = useRef();
  const lockSigilRef = useRef();

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const targetAngle = secretDoorUnlocked ? 1.85 : 0;

    if (leftDoorRef.current) {
      leftDoorRef.current.rotation.y +=
        (-targetAngle - leftDoorRef.current.rotation.y) * Math.min(1, dt * 3.5);
    }
    if (rightDoorRef.current) {
      rightDoorRef.current.rotation.y +=
        (targetAngle - rightDoorRef.current.rotation.y) * Math.min(1, dt * 3.5);
    }
    if (sanctumCoreRef.current) {
      sanctumCoreRef.current.rotation.y = t * 0.9;
      sanctumCoreRef.current.rotation.z = t * 0.45;
    }
    if (lockSigilRef.current) {
      const pulse = 0.85 + Math.sin(t * 3.0) * 0.18;
      lockSigilRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group position={HIDDEN_DOOR.position}>
      {/* Stone Threshold Step */}
      <mesh position={[0, 0.16, 0.35]} receiveShadow>
        <boxGeometry args={[5.4, 0.32, 2.2]} />
        <meshStandardMaterial color="#3B4966" roughness={0.9} />
      </mesh>

      {/* Left & Right Ancient Carved Stone Pillars */}
      {[-2.15, 2.15].map((px, idx) => (
        <group key={idx} position={[px, 0, 0]}>
          <mesh position={[0, 2.55, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.15, 5.1, 1.35]} />
            <meshStandardMaterial color="#455473" roughness={0.9} />
          </mesh>
          {/* Glowing Golden Rune Strip */}
          <mesh position={[0, 2.6, 0.7]}>
            <boxGeometry args={[0.14, 3.6, 0.04]} />
            <meshStandardMaterial
              color="#FFE29E"
              emissive={secretDoorUnlocked ? '#88F0D8' : '#D8BD83'}
              emissiveIntensity={secretDoorUnlocked ? 2.4 : 1.3}
              toneMapped={false}
            />
          </mesh>
          {/* Pillar Snow Cap */}
          <mesh position={[0, 5.18, 0]}>
            <boxGeometry args={[1.28, 0.24, 1.48]} />
            <meshStandardMaterial color="#EFF5FC" roughness={0.94} />
          </mesh>
        </group>
      ))}

      {/* Curved Stone Arch Lintel */}
      <mesh position={[0, 4.95, 0]} castShadow>
        <boxGeometry args={[5.6, 0.95, 1.48]} />
        <meshStandardMaterial color="#3F4D6B" roughness={0.9} />
      </mesh>
      <mesh position={[0, 5.5, 0]}>
        <boxGeometry args={[5.8, 0.28, 1.6]} />
        <meshStandardMaterial color="#F1F6FC" roughness={0.95} />
      </mesh>

      {/* Crown Star Emblem on Arch */}
      <mesh position={[0, 5.05, 0.8]} rotation={[0, 0, Math.PI / 4]}>
        <octahedronGeometry args={[0.38, 0]} />
        <meshStandardMaterial
          color="#FFF4CC"
          emissive="#F4DCA4"
          emissiveIntensity={2.2}
          toneMapped={false}
        />
      </mesh>

      {/* Left Pivoting Ornate Door Leaf */}
      <group ref={leftDoorRef} position={[-1.55, 0.32, 0]}>
        <mesh position={[0.77, 2.1, 0]} castShadow>
          <boxGeometry args={[1.52, 4.2, 0.24]} />
          <meshStandardMaterial color="#1B2A4F" roughness={0.55} metalness={0.35} />
        </mesh>
        {/* Gold Trim Frame */}
        <mesh position={[0.77, 2.1, 0.14]}>
          <boxGeometry args={[1.24, 3.6, 0.05]} />
          <meshStandardMaterial color="#D8BD83" metalness={0.75} roughness={0.28} />
        </mesh>
        <mesh position={[0.77, 2.1, 0.16]}>
          <boxGeometry args={[1.04, 3.35, 0.05]} />
          <meshStandardMaterial color="#213560" roughness={0.6} />
        </mesh>
      </group>

      {/* Right Pivoting Ornate Door Leaf */}
      <group ref={rightDoorRef} position={[1.55, 0.32, 0]}>
        <mesh position={[-0.77, 2.1, 0]} castShadow>
          <boxGeometry args={[1.52, 4.2, 0.24]} />
          <meshStandardMaterial color="#1B2A4F" roughness={0.55} metalness={0.35} />
        </mesh>
        <mesh position={[-0.77, 2.1, 0.14]}>
          <boxGeometry args={[1.24, 3.6, 0.05]} />
          <meshStandardMaterial color="#D8BD83" metalness={0.75} roughness={0.28} />
        </mesh>
        <mesh position={[-0.77, 2.1, 0.16]}>
          <boxGeometry args={[1.04, 3.35, 0.05]} />
          <meshStandardMaterial color="#213560" roughness={0.6} />
        </mesh>
      </group>

      {/* Glowing Lock Sigil when Closed */}
      {!secretDoorUnlocked && (
        <group ref={lockSigilRef} position={[0, 2.4, 0.26]}>
          <mesh>
            <torusGeometry args={[0.38, 0.06, 10, 24]} />
            <meshStandardMaterial
              color="#FFE29E"
              emissive="#E8B85B"
              emissiveIntensity={2.2}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, -0.05, 0]}>
            <coneGeometry args={[0.12, 0.28, 6]} />
            <meshStandardMaterial
              color="#FFF0C4"
              emissive="#FFBE55"
              emissiveIntensity={2.0}
              toneMapped={false}
            />
          </mesh>
        </group>
      )}

      {/* Interior Starlight Aurora Sanctum Chamber (visible when doors open!) */}
      <group position={[0, 0, -1.65]}>
        {/* Back Stone Alcove Enclosure */}
        <mesh position={[0, 2.6, -1.1]}>
          <boxGeometry args={[5.4, 5.4, 0.6]} />
          <meshStandardMaterial color="#141E3E" roughness={0.85} />
        </mesh>
        {/* Glowing Aurora Portal Backdrop */}
        <mesh position={[0, 2.45, -0.72]}>
          <planeGeometry args={[3.4, 4.4]} />
          <meshBasicMaterial
            color={secretDoorUnlocked ? '#6C5CE7' : '#1A2448'}
            transparent
            opacity={secretDoorUnlocked ? 0.85 : 0.4}
          />
        </mesh>

        {/* Spinning Starlight Constellation Core inside Sanctum */}
        {secretDoorUnlocked && (
          <group ref={sanctumCoreRef} position={[0, 2.45, 0.1]}>
            <mesh>
              <octahedronGeometry args={[0.58, 0]} />
              <meshStandardMaterial
                color="#FFF9E0"
                emissive="#FFE184"
                emissiveIntensity={3.2}
                toneMapped={false}
              />
            </mesh>
            <mesh>
              <torusGeometry args={[1.15, 0.045, 10, 32]} />
              <meshStandardMaterial
                color="#9CF6E4"
                emissive="#72EAD4"
                emissiveIntensity={2.4}
                toneMapped={false}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0.4, 0]}>
              <torusGeometry args={[0.88, 0.04, 10, 28]} />
              <meshStandardMaterial
                color="#F4DCA4"
                emissive="#F4DCA4"
                emissiveIntensity={2.2}
                toneMapped={false}
              />
            </mesh>
            <pointLight color="#D9B8FF" intensity={30} distance={18} decay={1.8} />
          </group>
        )}
      </group>

      {/* Subtle Ground Ring in front of the Door */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.07, 1.9]}>
        <ringGeometry args={[1.1, 1.35, 28]} />
        <meshBasicMaterial
          color={secretDoorUnlocked ? '#88F0D8' : '#D8BD83'}
          transparent
          opacity={0.72}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
