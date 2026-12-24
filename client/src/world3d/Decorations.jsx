import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BENCHES } from '../data/worldData';

/**
 * Reusable festive candy cane prop.
 */
export function CandyCaneProp({ position = [0, 0, 0], rotationY = 0, scale = 1 }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh position={[0, 0.85, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.1, 1.7, 10]} />
        <meshStandardMaterial color="#F3E8D2" roughness={0.45} />
      </mesh>
      {[0.3, 0.75, 1.2, 1.6].map((sy, sIdx) => (
        <mesh key={sIdx} position={[0, sy, 0]}>
          <cylinderGeometry args={[0.106, 0.106, 0.18, 10]} />
          <meshStandardMaterial color="#8B3B51" roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[0.24, 1.7, 0]}>
        <torusGeometry args={[0.24, 0.1, 8, 16, Math.PI]} />
        <meshStandardMaterial color="#8B3B51" roughness={0.4} />
      </mesh>
    </group>
  );
}

/**
 * Reusable wrapped gift box prop.
 */
export function GiftBoxProp({
  position = [0, 0, 0],
  size = [0.65, 0.65, 0.65],
  color = '#8B3B51',
  ribbon = '#D8BD83',
  rotationY = 0,
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial color={color} roughness={0.55} />
      </mesh>
      <mesh>
        <boxGeometry args={[size[0] + 0.03, size[1] + 0.03, 0.11]} />
        <meshStandardMaterial color={ribbon} roughness={0.35} metalness={0.35} />
      </mesh>
      <mesh>
        <boxGeometry args={[0.11, size[1] + 0.03, size[2] + 0.03]} />
        <meshStandardMaterial color={ribbon} roughness={0.35} metalness={0.35} />
      </mesh>
    </group>
  );
}

/**
 * Reusable small flickering pathway lantern.
 */
export function SmallGroundLantern({ position = [0, 0, 0], phase = 0 }) {
  const glowRef = useRef();
  useFrame((state) => {
    if (!glowRef.current) return;
    glowRef.current.material.emissiveIntensity =
      1.9 + 0.6 * Math.sin(state.clock.elapsedTime * 4.2 + phase);
  });
  return (
    <group position={position}>
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[0.34, 0.16, 0.34]} />
        <meshStandardMaterial color="#232E47" roughness={0.7} />
      </mesh>
      <mesh ref={glowRef} position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.12, 0.1, 0.28, 6]} />
        <meshStandardMaterial
          color="#FFF4D0"
          emissive="#FFBE5C"
          emissiveIntensity={2.1}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 0.48, 0]}>
        <coneGeometry args={[0.18, 0.14, 6]} />
        <meshStandardMaterial color="#182034" roughness={0.5} />
      </mesh>
    </group>
  );
}

/**
 * Festive village details: candy canes, snow-covered benches, gift boxes,
 * small pathway lanterns, wreaths, and storybook directional signposts.
 */
export default function Decorations() {
  const smallLanternRefs = useRef([]);

  const candyCanes = useMemo(
    () => [
      [-4.2, 11.2, 0.2],
      [4.2, 11.2, -0.2],
      [-14.5, -5.8, 0.5],
      [-16.4, -3.5, -0.4],
      [-3.8, -11.5, 0.3],
      [3.8, -11.5, -0.3],
      [-15.2, 10.4, 0.25],
      [15.2, 10.4, -0.25],
    ],
    []
  );

  const giftClusters = useMemo(
    () => [
      { pos: [-14.8, 0.34, 11.2], size: [0.68, 0.68, 0.68], color: '#8B3B51', ribbon: '#D8BD83', rot: 0.4 },
      { pos: [-14.1, 0.26, 11.6], size: [0.52, 0.52, 0.52], color: '#263B62', ribbon: '#F3E8D2', rot: -0.3 },
      { pos: [14.8, 0.34, 10.8], size: [0.65, 0.65, 0.65], color: '#536C61', ribbon: '#F4DCA4', rot: 0.2 },
      { pos: [15.4, 0.24, 11.3], size: [0.48, 0.48, 0.48], color: '#8B3B51', ribbon: '#F3E8D2', rot: -0.5 },
      { pos: [-6.4, 0.45, 22.8], size: [0.58, 0.58, 0.58], color: '#D8BD83', ribbon: '#8B3B51', rot: 0.3 },
      { pos: [2.8, 0.32, -20.5], size: [0.62, 0.62, 0.62], color: '#263B62', ribbon: '#D8BD83', rot: 0.6 },
    ],
    []
  );

  const smallLanterns = useMemo(
    () => [
      [-1.9, 13.0],
      [1.9, 13.0],
      [-5.2, 8.6],
      [5.2, 8.6],
      [7.4, -24.8],
      [11.6, -24.8],
      [21.6, -15.2],
    ],
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    smallLanternRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      mesh.material.emissiveIntensity = 1.9 + 0.6 * Math.sin(t * 4.2 + idx * 1.4);
    });
  });

  return (
    <group>
      {/* Giant Striped Candy Canes */}
      {candyCanes.map(([x, z, rotY], idx) => (
        <group key={idx} position={[x, 0, z]} rotation={[0, rotY, 0]}>
          <mesh position={[0, 0.85, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 1.7, 10]} />
            <meshStandardMaterial color="#F3E8D2" roughness={0.45} />
          </mesh>
          {[0.3, 0.75, 1.2, 1.6].map((sy, sIdx) => (
            <mesh key={sIdx} position={[0, sy, 0]}>
              <cylinderGeometry args={[0.106, 0.106, 0.18, 10]} />
              <meshStandardMaterial color="#8B3B51" roughness={0.4} />
            </mesh>
          ))}
          <mesh position={[0.24, 1.7, 0]}>
            <torusGeometry args={[0.24, 0.1, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#8B3B51" roughness={0.4} />
          </mesh>
        </group>
      ))}

      {/* Snow-Covered Interactive Benches */}
      {BENCHES.map((b) => (
        <group key={b.id} position={b.pos} rotation={[0, b.rot, 0]}>
          {/* Seat */}
          <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.1, 0.12, 0.66]} />
            <meshStandardMaterial color="#593E2E" roughness={0.85} />
          </mesh>
          {/* Light snow rim along seat corners */}
          <mesh position={[-0.88, 0.63, 0]}>
            <boxGeometry args={[0.3, 0.04, 0.64]} />
            <meshStandardMaterial color="#EFF5FC" roughness={0.94} />
          </mesh>
          <mesh position={[0.88, 0.63, 0]}>
            <boxGeometry args={[0.3, 0.04, 0.64]} />
            <meshStandardMaterial color="#EFF5FC" roughness={0.94} />
          </mesh>
          {/* Armrests */}
          {[-0.98, 0.98].map((ax, aIdx) => (
            <group key={aIdx} position={[ax, 0.76, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.12, 0.08, 0.64]} />
                <meshStandardMaterial color="#1F293F" metalness={0.5} roughness={0.5} />
              </mesh>
              <mesh position={[0, 0.05, 0]}>
                <boxGeometry args={[0.13, 0.04, 0.62]} />
                <meshStandardMaterial color="#EFF5FC" roughness={0.94} />
              </mesh>
            </group>
          ))}
          {/* Backrest */}
          <mesh position={[0, 0.98, -0.26]} rotation={[-0.14, 0, 0]} castShadow>
            <boxGeometry args={[2.1, 0.52, 0.1]} />
            <meshStandardMaterial color="#593E2E" roughness={0.85} />
          </mesh>
          {/* Snow dusting on backrest */}
          <mesh position={[0, 1.26, -0.27]}>
            <boxGeometry args={[2.14, 0.09, 0.14]} />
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

      {/* Decorative Gift Boxes around Village */}
      {giftClusters.map((g, idx) => (
        <group key={idx} position={g.pos} rotation={[0, g.rot, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={g.size} />
            <meshStandardMaterial color={g.color} roughness={0.55} />
          </mesh>
          <mesh>
            <boxGeometry args={[g.size[0] + 0.03, g.size[1] + 0.03, 0.11]} />
            <meshStandardMaterial color={g.ribbon} roughness={0.35} metalness={0.35} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.11, g.size[1] + 0.03, g.size[2] + 0.03]} />
            <meshStandardMaterial color={g.ribbon} roughness={0.35} metalness={0.35} />
          </mesh>
        </group>
      ))}

      {/* Small Pathway Ground Lanterns */}
      {smallLanterns.map(([lx, lz], idx) => (
        <group key={idx} position={[lx, 0, lz]}>
          <mesh position={[0, 0.08, 0]}>
            <boxGeometry args={[0.34, 0.16, 0.34]} />
            <meshStandardMaterial color="#232E47" roughness={0.7} />
          </mesh>
          <mesh ref={(el) => (smallLanternRefs.current[idx] = el)} position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.12, 0.1, 0.28, 6]} />
            <meshStandardMaterial
              color="#FFF4D0"
              emissive="#FFBE5C"
              emissiveIntensity={2.1}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, 0.48, 0]}>
            <coneGeometry args={[0.18, 0.14, 6]} />
            <meshStandardMaterial color="#182034" roughness={0.5} />
          </mesh>
        </group>
      ))}

      {/* Village Crossroad Signpost near South Plaza Entry */}
      <group position={[4.6, 0, 10.6]} rotation={[0, -0.35, 0]}>
        <mesh position={[0, 1.35, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.12, 2.7, 8]} />
          <meshStandardMaterial color="#4A3224" roughness={0.9} />
        </mesh>
        <mesh position={[-0.65, 2.25, 0]} rotation={[0, 0.2, 0]}>
          <boxGeometry args={[1.45, 0.34, 0.1]} />
          <meshStandardMaterial color="#6A4834" roughness={0.85} />
        </mesh>
        <mesh position={[0.65, 1.82, 0]} rotation={[0, -0.2, 0]}>
          <boxGeometry args={[1.45, 0.34, 0.1]} />
          <meshStandardMaterial color="#536C61" roughness={0.85} />
        </mesh>
        {/* Festive Wreath on Signpost */}
        <mesh position={[0, 1.15, 0.12]}>
          <torusGeometry args={[0.2, 0.055, 8, 16]} />
          <meshStandardMaterial color="#2D5A4B" roughness={0.8} />
        </mesh>
        <mesh position={[0, 2.78, 0]}>
          <sphereGeometry args={[0.15, 10, 10]} />
          <meshStandardMaterial color="#D8BD83" metalness={0.7} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
}
