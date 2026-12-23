import React, { useMemo } from 'react';
import * as THREE from 'three';

/**
 * Snowy ground, gently rolling perimeter snow hills, stone plaza,
 * connecting village paths, and the Enchanted Forest's Frozen Wishing Pond.
 */
export default function TerrainAndPaths() {
  // Subtle procedural snow terrain: flat in playable village (r < 34), gently rising hills around outer border
  const groundGeometry = useMemo(() => {
    const geom = new THREE.PlaneGeometry(180, 180, 72, 72);
    geom.rotateX(-Math.PI / 2);
    const pos = geom.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const dist = Math.hypot(x, z);

      let y = 0;
      if (dist > 34) {
        const edgeFactor = Math.min(1, (dist - 34) / 36);
        const hills =
          Math.sin(x * 0.08) * Math.cos(z * 0.08) * 3.8 +
          Math.sin(x * 0.15 + z * 0.11) * 1.6 +
          2.6;
        y = edgeFactor * edgeFactor * Math.max(0.4, hills);
      } else {
        // Ultra-subtle micro-undulation away from paths
        y = Math.sin(x * 0.18) * Math.cos(z * 0.18) * 0.04;
      }
      pos.setY(i, y);
    }
    geom.computeVertexNormals();
    return geom;
  }, []);

  // Cobblestone path stepping pads connecting key areas
  const pathSegments = useMemo(() => {
    const segments = [];
    const addPathLine = (x1, z1, x2, z2, count, width = 2.6) => {
      for (let i = 0; i <= count; i++) {
        const t = i / count;
        const x = x1 + (x2 - x1) * t;
        const z = z1 + (z2 - z1) * t;
        const angle = Math.atan2(x2 - x1, z2 - z1);
        segments.push({ x, z, angle, width, len: 2.3 });
      }
    };

    // South Entrance Promenade -> Plaza
    addPathLine(0, 28, 0, 10.5, 9, 3.4);
    // Plaza -> Santa's Workshop (West-NW)
    addPathLine(-9.5, -2.5, -16.5, -6.5, 5, 2.8);
    // Plaza -> Cocoa Bakery (West-SW)
    addPathLine(-8.8, 5.2, -15.5, 9.6, 5, 2.5);
    // Plaza -> Enchanted Forest (East-NE)
    addPathLine(9.5, -2.5, 21.5, -12.0, 7, 2.6);
    // Plaza -> Bellmaker's Cottage (East-SE)
    addPathLine(8.8, 5.2, 15.5, 9.6, 5, 2.5);
    // Plaza -> Toymaker's Inn (North)
    addPathLine(0, -10.5, 0, -20.2, 5, 2.9);
    // North trail -> Ancient Starlight Door
    addPathLine(3.5, -18.5, 9.5, -26.8, 5, 2.1);

    return segments;
  }, []);

  // Decorative snow mounds framing the plaza and forest edges
  const snowMounds = useMemo(
    () => [
      [-12, 18, 2.8, 0.85],
      [13, 19, 3.2, 0.9],
      [-26, 2, 3.6, 1.15],
      [27, 2, 3.4, 1.0],
      [-12, -23, 3.2, 1.05],
      [17, -26, 3.5, 1.2],
      [3.5, -31, 3.8, 1.3],
      [15, -31, 3.6, 1.25],
    ],
    []
  );

  return (
    <group>
      {/* Main Snow Ground */}
      <mesh geometry={groundGeometry} receiveShadow>
        <meshStandardMaterial
          color="#DCE6F2"
          roughness={0.9}
          metalness={0.04}
        />
      </mesh>

      {/* Central Christmas Plaza Cobblestone Disc */}
      <group position={[0, 0.04, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[10.8, 48]} />
          <meshStandardMaterial color="#37496D" roughness={0.85} metalness={0.08} />
        </mesh>

        {/* Inner golden-stone ring */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
          <ringGeometry args={[10.2, 10.95, 48]} />
          <meshStandardMaterial
            color="#D8BD83"
            emissive="#D8BD83"
            emissiveIntensity={0.25}
            roughness={0.6}
            metalness={0.3}
          />
        </mesh>

        {/* Inner Starburst Plaza Ring */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
          <ringGeometry args={[5.4, 5.85, 48]} />
          <meshStandardMaterial
            color="#B8A276"
            roughness={0.7}
            metalness={0.2}
          />
        </mesh>
      </group>

      {/* Snow-Dusted Cobblestone Roads */}
      {pathSegments.map((seg, idx) => (
        <mesh
          key={idx}
          position={[seg.x, 0.035, seg.z]}
          rotation={[0, seg.angle, 0]}
          receiveShadow
        >
          <boxGeometry args={[seg.width, 0.06, seg.len]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? '#41557A' : '#4C6085'}
            roughness={0.88}
            metalness={0.05}
          />
        </mesh>
      ))}

      {/* Enchanted Forest Frozen Wishing Pond */}
      <group position={[25.5, 0.05, -17.5]}>
        <mesh rotation={[-Math.PI / 2, 0, 0.35]}>
          <circleGeometry args={[4.4, 32]} />
          <meshStandardMaterial
            color="#7CC6E8"
            emissive="#3A76A8"
            emissiveIntensity={0.45}
            roughness={0.14}
            metalness={0.65}
          />
        </mesh>
        {/* Frosted snow bank ring around pond */}
        <mesh rotation={[-Math.PI / 2, 0, 0.35]} position={[0, 0.02, 0]}>
          <ringGeometry args={[4.1, 4.9, 32]} />
          <meshStandardMaterial color="#EFF5FC" roughness={0.92} />
        </mesh>
      </group>

      {/* Soft Snow Mounds */}
      {snowMounds.map(([x, z, r, h], idx) => (
        <mesh key={idx} position={[x, h * 0.25, z]} scale={[r, h, r * 0.85]} receiveShadow>
          <sphereGeometry args={[1, 16, 12]} />
          <meshStandardMaterial color="#E6EEF7" roughness={0.92} />
        </mesh>
      ))}
    </group>
  );
}
