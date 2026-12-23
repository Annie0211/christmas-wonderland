import React from 'react';
import Cottage from './Cottage';

/**
 * Places all Christmas Village buildings + unique exterior storytelling props:
 * - Santa's Workshop + Crimson Sleigh
 * - Cocoa Bakery Cottage + Cheerful Snowman
 * - Bellmaker's Cottage + Golden Bell Arch
 * - Toymaker's Inn (Northern Anchor)
 * - Starlight Gazebo
 */
export default function VillageBuildings() {
  return (
    <group>
      {/* 1. SANTA'S WORKSHOP (-19, 0, -10) */}
      <group>
        <Cottage
          position={[-19, 0, -10]}
          rotationY={Math.PI * 0.32}
          width={8.2}
          depth={6.4}
          height={4.1}
          wallColor="#693A3A"
          trimColor="#2D1B1A"
          roofColor="#263B62"
          doorColor="#8B3B51"
          hasChimney
          hasAwning
          awningColor="#8B3B51"
        />

        {/* Santa's Crimson & Gold Sleigh parked outside Workshop */}
        <group position={[-12.6, 0.48, -10.8]} rotation={[0, 0.55, 0]}>
          {/* Gold Runners */}
          {[-0.65, 0.65].map((rz, idx) => (
            <mesh key={idx} position={[0, -0.36, rz]}>
              <boxGeometry args={[3.1, 0.1, 0.1]} />
              <meshStandardMaterial color="#D8BD83" metalness={0.75} roughness={0.25} />
            </mesh>
          ))}
          {/* Crimson Sleigh Body */}
          <mesh castShadow>
            <boxGeometry args={[2.5, 0.72, 1.4]} />
            <meshStandardMaterial color="#8B3B51" roughness={0.45} metalness={0.2} />
          </mesh>
          {/* Curved Backrest */}
          <mesh position={[-1.05, 0.55, 0]} rotation={[0, 0, 0.25]} castShadow>
            <boxGeometry args={[0.32, 0.9, 1.4]} />
            <meshStandardMaterial color="#8B3B51" roughness={0.45} />
          </mesh>
          {/* Gold Trim Strip */}
          <mesh position={[0, 0.36, 0]}>
            <boxGeometry args={[2.56, 0.09, 1.46]} />
            <meshStandardMaterial color="#F4DCA4" metalness={0.7} roughness={0.25} />
          </mesh>
          {/* Toy Sack & Gift Boxes in Sleigh */}
          <mesh position={[-0.35, 0.68, 0]} castShadow>
            <sphereGeometry args={[0.56, 12, 12]} />
            <meshStandardMaterial color="#A3835B" roughness={0.9} />
          </mesh>
          <mesh position={[0.55, 0.58, -0.22]}>
            <boxGeometry args={[0.55, 0.55, 0.55]} />
            <meshStandardMaterial color="#536C61" roughness={0.6} />
          </mesh>
          <mesh position={[0.45, 0.52, 0.32]}>
            <boxGeometry args={[0.45, 0.45, 0.45]} />
            <meshStandardMaterial color="#D8BD83" roughness={0.5} />
          </mesh>
        </group>
      </group>

      {/* 2. COCOA BAKERY COTTAGE (-18, 0, 12) */}
      <group>
        <Cottage
          position={[-18, 0, 12]}
          rotationY={Math.PI * 0.68}
          width={6.2}
          depth={5.2}
          height={3.4}
          wallColor="#6E523F"
          trimColor="#332219"
          roofColor="#344B5E"
          doorColor="#536C61"
          hasChimney
          hasAwning
          awningColor="#536C61"
        />

        {/* Cheerful Snowman beside Cocoa Bakery */}
        <group position={[-13.4, 0, 12.6]} rotation={[0, 1.1, 0]}>
          <mesh position={[0, 0.62, 0]} castShadow>
            <sphereGeometry args={[0.68, 14, 14]} />
            <meshStandardMaterial color="#F2F7FC" roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.42, 0]} castShadow>
            <sphereGeometry args={[0.5, 14, 14]} />
            <meshStandardMaterial color="#F2F7FC" roughness={0.9} />
          </mesh>
          <mesh position={[0, 2.05, 0]} castShadow>
            <sphereGeometry args={[0.34, 14, 14]} />
            <meshStandardMaterial color="#F2F7FC" roughness={0.9} />
          </mesh>
          {/* Crimson Scarf */}
          <mesh position={[0, 1.78, 0]}>
            <torusGeometry args={[0.33, 0.08, 8, 16]} />
            <meshStandardMaterial color="#8B3B51" roughness={0.85} />
          </mesh>
          {/* Carrot Nose */}
          <mesh position={[0, 2.05, 0.38]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.07, 0.34, 8]} />
            <meshStandardMaterial color="#E87D3E" roughness={0.7} />
          </mesh>
          {/* Top Hat */}
          <mesh position={[0, 2.38, 0]}>
            <cylinderGeometry args={[0.38, 0.38, 0.06, 12]} />
            <meshStandardMaterial color="#1A2238" roughness={0.8} />
          </mesh>
          <mesh position={[0, 2.6, 0]}>
            <cylinderGeometry args={[0.24, 0.26, 0.42, 12]} />
            <meshStandardMaterial color="#1A2238" roughness={0.8} />
          </mesh>
        </group>
      </group>

      {/* 3. BELLMAKER'S COTTAGE (18, 0, 12) */}
      <Cottage
        position={[18, 0, 12]}
        rotationY={-Math.PI * 0.68}
        width={6.2}
        depth={5.2}
        height={3.5}
        wallColor="#3D4C6E"
        trimColor="#1E2840"
        roofColor="#4E3548"
        doorColor="#8B3B51"
        hasChimney
      />

      {/* 4. TOYMAKER'S INN — Northern Anchor (0, 0, -24) */}
      <Cottage
        position={[0, 0, -24]}
        rotationY={0}
        width={7.8}
        depth={5.8}
        height={3.9}
        wallColor="#5C443B"
        trimColor="#2B1C17"
        roofColor="#283A5E"
        doorColor="#8B3B51"
        hasChimney
      />

      {/* 5. STARLIGHT GAZEBO (-7.5, 0, 22.5) */}
      <group position={[-7.5, 0, 22.5]}>
        <mesh position={[0, 0.2, 0]} receiveShadow>
          <cylinderGeometry args={[2.75, 2.95, 0.4, 8]} />
          <meshStandardMaterial color="#4B392F" roughness={0.88} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 2.3, 1.85, Math.sin(a) * 2.3]} castShadow>
              <cylinderGeometry args={[0.11, 0.12, 3.1, 8]} />
              <meshStandardMaterial color="#422F26" roughness={0.85} />
            </mesh>
          );
        })}
        <mesh position={[0, 4.15, 0]} castShadow>
          <coneGeometry args={[3.25, 1.8, 8]} />
          <meshStandardMaterial color="#263B62" roughness={0.8} />
        </mesh>
        <mesh position={[0, 4.26, 0]}>
          <coneGeometry args={[3.32, 1.72, 8]} />
          <meshStandardMaterial color="#EFF5FC" roughness={0.94} />
        </mesh>
        {/* Hanging Golden Chandelier */}
        <mesh position={[0, 3.05, 0]}>
          <sphereGeometry args={[0.28, 12, 12]} />
          <meshStandardMaterial
            color="#FFF3C6"
            emissive="#FFCA6A"
            emissiveIntensity={2.6}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}
