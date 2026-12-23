import React, { useMemo } from 'react';

/**
 * Festive village details: candy canes, snow-dusted wooden benches around the Plaza,
 * and storybook wooden directional signposts.
 */
export default function Decorations() {
  const candyCanes = useMemo(
    () => [
      [-4.2, 11.2, 0.2],
      [4.2, 11.2, -0.2],
      [-14.5, -5.8, 0.5],
      [-16.4, -3.5, -0.4],
      [-3.8, -11.5, 0.3],
      [3.8, -11.5, -0.3],
    ],
    []
  );

  const benches = useMemo(
    () => [
      { pos: [-7.2, 0, 5.2], rot: -Math.PI * 0.32 },
      { pos: [7.2, 0, 5.2], rot: Math.PI * 0.32 },
      { pos: [-7.2, 0, -5.2], rot: -Math.PI * 0.68 },
      { pos: [7.2, 0, -5.2], rot: Math.PI * 0.68 },
    ],
    []
  );

  return (
    <group>
      {/* Giant Striped Candy Canes */}
      {candyCanes.map(([x, z, rotY], idx) => (
        <group key={idx} position={[x, 0, z]} rotation={[0, rotY, 0]}>
          <mesh position={[0, 0.85, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 1.7, 10]} />
            <meshStandardMaterial color="#F3E8D2" roughness={0.45} />
          </mesh>
          {/* Red stripes */}
          {[0.3, 0.75, 1.2, 1.6].map((sy, sIdx) => (
            <mesh key={sIdx} position={[0, sy, 0]}>
              <cylinderGeometry args={[0.106, 0.106, 0.18, 10]} />
              <meshStandardMaterial color="#8B3B51" roughness={0.4} />
            </mesh>
          ))}
          {/* Curved Cane Hook */}
          <mesh position={[0.24, 1.7, 0]}>
            <torusGeometry args={[0.24, 0.1, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#8B3B51" roughness={0.4} />
          </mesh>
        </group>
      ))}

      {/* Snow-Dusted Plaza Benches */}
      {benches.map((b, idx) => (
        <group key={idx} position={b.pos} rotation={[0, b.rot, 0]}>
          {/* Seat */}
          <mesh position={[0, 0.56, 0]} castShadow>
            <boxGeometry args={[2.1, 0.12, 0.62]} />
            <meshStandardMaterial color="#593E2E" roughness={0.85} />
          </mesh>
          {/* Backrest */}
          <mesh position={[0, 0.98, -0.25]} rotation={[-0.14, 0, 0]} castShadow>
            <boxGeometry args={[2.1, 0.52, 0.1]} />
            <meshStandardMaterial color="#593E2E" roughness={0.85} />
          </mesh>
          {/* Snow dusting on backrest */}
          <mesh position={[0, 1.26, -0.26]}>
            <boxGeometry args={[2.12, 0.08, 0.13]} />
            <meshStandardMaterial color="#EFF5FC" roughness={0.94} />
          </mesh>
          {/* Legs */}
          {[-0.82, 0.82].map((lx, lIdx) => (
            <mesh key={lIdx} position={[lx, 0.28, 0]}>
              <boxGeometry args={[0.14, 0.56, 0.54]} />
              <meshStandardMaterial color="#1F293F" metalness={0.5} roughness={0.5} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Village Crossroad Signpost near South Plaza Entry */}
      <group position={[4.6, 0, 10.6]} rotation={[0, -0.35, 0]}>
        <mesh position={[0, 1.35, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.12, 2.7, 8]} />
          <meshStandardMaterial color="#4A3224" roughness={0.9} />
        </mesh>
        {/* West Arrow Board (Santa's Workshop) */}
        <mesh position={[-0.65, 2.25, 0]} rotation={[0, 0.2, 0]}>
          <boxGeometry args={[1.45, 0.34, 0.1]} />
          <meshStandardMaterial color="#6A4834" roughness={0.85} />
        </mesh>
        {/* East Arrow Board (Enchanted Forest) */}
        <mesh position={[0.65, 1.82, 0]} rotation={[0, -0.2, 0]}>
          <boxGeometry args={[1.45, 0.34, 0.1]} />
          <meshStandardMaterial color="#536C61" roughness={0.85} />
        </mesh>
        {/* Golden Finial */}
        <mesh position={[0, 2.78, 0]}>
          <sphereGeometry args={[0.15, 10, 10]} />
          <meshStandardMaterial color="#D8BD83" metalness={0.7} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
}
