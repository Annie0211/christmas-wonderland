import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { LOCATIONS } from '../data/worldData';
import { useGameStore } from '../store/useGameStore';

/**
 * Glowing magical rune rings & floating diamond beacons marking the
 * three explorable locations (Christmas Plaza, Santa's Workshop, Enchanted Forest).
 */
export default function LocationMarkers() {
  const discoveredLocations = useGameStore((s) => s.discoveredLocations);
  const beaconRefs = useRef([]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    beaconRefs.current.forEach((group, idx) => {
      if (!group) return;
      group.rotation.y = t * 1.1 + idx;
      group.position.y = 1.95 + Math.sin(t * 2.2 + idx * 1.3) * 0.22;
    });
  });

  return (
    <group>
      {LOCATIONS.map((loc, idx) => {
        const discovered = discoveredLocations.includes(loc.id);
        const accent = discovered ? '#85D6B8' : loc.color;

        return (
          <group key={loc.id} position={loc.position}>
            {/* Glowing Ground Ring */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.07, 0]}>
              <ringGeometry args={[1.45, 1.72, 32]} />
              <meshBasicMaterial
                color={accent}
                transparent
                opacity={discovered ? 0.55 : 0.8}
                depthWrite={false}
              />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
              <circleGeometry args={[1.45, 32]} />
              <meshBasicMaterial
                color={accent}
                transparent
                opacity={0.12}
                depthWrite={false}
              />
            </mesh>

            {/* Floating Crystal Location Beacon */}
            <group
              ref={(el) => {
                beaconRefs.current[idx] = el;
              }}
              position={[0, 1.95, 0]}
            >
              <mesh>
                <octahedronGeometry args={[0.32, 0]} />
                <meshStandardMaterial
                  color="#FFF9EE"
                  emissive={accent}
                  emissiveIntensity={2.1}
                  roughness={0.2}
                  metalness={0.5}
                  toneMapped={false}
                />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
}
