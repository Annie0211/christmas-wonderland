import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { HIDDEN_DOOR } from '../data/worldData';
import { useGameStore } from '../store/useGameStore';

/**
 * Ancient Starlight Door — Traversable monument at (9.5, 0, -28.8).
 * When unlocked, the double doors swing open, magical particles swirl around
 * the stone arch, and a glowing Starlight Passage leads directly into the Secret Area.
 */
export default function HiddenDoor() {
  const secretDoorUnlocked = useGameStore((s) => s.secretDoorUnlocked);
  const leftDoorRef = useRef();
  const rightDoorRef = useRef();
  const lockSigilRef = useRef();
  const particlesRef = useRef();

  const particlePositions = useMemo(() => {
    const count = 48;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 4.4;
      arr[i * 3 + 1] = 0.4 + Math.random() * 4.6;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 3.0;
    }
    return arr;
  }, []);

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
    if (lockSigilRef.current) {
      const pulse = 0.85 + Math.sin(t * 3.0) * 0.18;
      lockSigilRef.current.scale.setScalar(pulse);
    }
    if (particlesRef.current && secretDoorUnlocked) {
      particlesRef.current.rotation.y = t * 0.35;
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
          <mesh position={[0, 2.6, 0.7]}>
            <boxGeometry args={[0.14, 3.6, 0.04]} />
            <meshStandardMaterial
              color="#FFE29E"
              emissive={secretDoorUnlocked ? '#88F0D8' : '#D8BD83'}
              emissiveIntensity={secretDoorUnlocked ? 2.6 : 1.3}
              toneMapped={false}
            />
          </mesh>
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
          emissive={secretDoorUnlocked ? '#88F0D8' : '#F4DCA4'}
          emissiveIntensity={2.5}
          toneMapped={false}
        />
      </mesh>

      {/* Left Pivoting Ornate Door Leaf */}
      <group ref={leftDoorRef} position={[-1.55, 0.32, 0]}>
        <mesh position={[0.77, 2.1, 0]} castShadow>
          <boxGeometry args={[1.52, 4.2, 0.24]} />
          <meshStandardMaterial color="#1B2A4F" roughness={0.55} metalness={0.35} />
        </mesh>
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

      {/* Traversable Glowing Starlight Passage when Unlocked */}
      {secretDoorUnlocked && (
        <group>
          <pointLight position={[0, 2.8, -1.5]} color="#88F0D8" intensity={24} distance={16} decay={1.8} />
          <points ref={particlesRef} position={[0, 0, -1]}>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                count={48}
                array={particlePositions}
                itemSize={3}
              />
            </bufferGeometry>
            <pointsMaterial
              size={0.18}
              color="#FFE8A8"
              transparent
              opacity={0.88}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </points>
          {/* Glowing Passage Walkway leading north into the Secret Area */}
          {[-2.5, -5.0, -7.5, -10.0, -12.5].map((pz, idx) => (
            <group key={idx} position={[0, 0, pz]}>
              <mesh position={[0, 0.05, 0]} receiveShadow>
                <boxGeometry args={[2.9, 0.08, 2.3]} />
                <meshStandardMaterial
                  color="#395282"
                  emissive="#64C8E8"
                  emissiveIntensity={0.28}
                  roughness={0.6}
                />
              </mesh>
              {/* Side glowing guide crystals */}
              {[-1.55, 1.55].map((cx, cIdx) => (
                <mesh key={cIdx} position={[cx, 0.45, 0]}>
                  <octahedronGeometry args={[0.22, 0]} />
                  <meshStandardMaterial
                    color="#A8F5E8"
                    emissive={idx % 2 === 0 ? '#72EAD4' : '#FFD97D'}
                    emissiveIntensity={2.0}
                    toneMapped={false}
                  />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      )}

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
