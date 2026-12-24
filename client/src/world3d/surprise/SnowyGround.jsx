import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { getSnowHeight } from './snowTerrainMath';
import { CandyCaneProp, SmallGroundLantern } from '../Decorations';

/**
 * Rolling snowy ground filling roughly the bottom third of the viewport,
 * dotted with subtle snow sparkles, distant frosted pine silhouettes,
 * and reusable candy canes / ground lanterns from Decorations.jsx.
 */
export default function SnowyGround({ layout, quality = 'high' }) {
  const segments = quality === 'low' ? 40 : 68;

  const { terrainGeo, sparkleGeo, distantPines } = useMemo(() => {
    const geo = new THREE.PlaneGeometry(110, 62, segments, Math.round(segments * 0.65));
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const lowCol = new THREE.Color('#8BA4C9');
    const midCol = new THREE.Color('#C4D6ED');
    const peakCol = new THREE.Color('#EEF5FF');
    const tmpCol = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i) - 12; // extend further behind for smooth horizon
      const y = getSnowHeight(x, z);
      pos.setY(i, y);
      pos.setZ(i, z);

      const hNorm = THREE.MathUtils.clamp((y + 0.8) / 2.8, 0, 1);
      if (hNorm < 0.5) {
        tmpCol.lerpColors(lowCol, midCol, hNorm * 2);
      } else {
        tmpCol.lerpColors(midCol, peakCol, (hNorm - 0.5) * 2);
      }
      // Subtle warm glow pool beneath the right-side Christmas tree
      const dTree = Math.hypot(x - layout.treePos[0], z - layout.treePos[2]);
      if (dTree < 7.5) {
        const w = Math.pow(1 - dTree / 7.5, 2) * 0.25;
        tmpCol.lerp(new THREE.Color('#FFE4AD'), w);
      }
      colors[i * 3] = tmpCol.r;
      colors[i * 3 + 1] = tmpCol.g;
      colors[i * 3 + 2] = tmpCol.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    // Subtle glinting snow crystals across the foreground drifts
    const sparkleCount = quality === 'low' ? 60 : quality === 'balanced' ? 120 : 200;
    const sPos = new Float32Array(sparkleCount * 3);
    for (let i = 0; i < sparkleCount; i++) {
      const sx = (Math.random() - 0.5) * 46;
      const sz = -22 + Math.random() * 34;
      sPos[i * 3] = sx;
      sPos[i * 3 + 1] = getSnowHeight(sx, sz) + 0.06;
      sPos[i * 3 + 2] = sz;
    }
    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));

    // Distant framing pine tree silhouettes along the far ridge (kept away from title & hero tree)
    const pines = [
      { x: -18, z: -19, s: 1.05 },
      { x: -15.2, z: -21, s: 1.32 },
      { x: -12.6, z: -18.5, s: 0.85 },
      { x: -10.2, z: -23, s: 1.1 },
      { x: 14.5, z: -18, s: 1.0 },
      { x: 17.5, z: -19.5, s: 1.35 },
      { x: 20.5, z: -17, s: 0.95 },
    ];

    return { terrainGeo: geo, sparkleGeo: sGeo, distantPines: pines };
  }, [segments, quality, layout.treePos]);

  useEffect(() => {
    return () => {
      terrainGeo.dispose();
      sparkleGeo.dispose();
    };
  }, [terrainGeo, sparkleGeo]);

  // Small accents near the tree base reused from Decorations.jsx
  const treeX = layout.treePos[0];
  const treeZ = layout.treePos[2];
  const lanternCoords = [
    [treeX - 3.6 * layout.treeScale, treeZ + 2.4 * layout.treeScale, 0.2],
    [treeX + 2.8 * layout.treeScale, treeZ + 3.1 * layout.treeScale, 1.8],
  ];
  const candyCoords = [
    [treeX + 3.5 * layout.treeScale, treeZ + 1.1 * layout.treeScale, -0.35],
    [treeX - 2.6 * layout.treeScale, treeZ + 3.4 * layout.treeScale, 0.3],
  ];

  return (
    <group>
      {/* Rolling Snow Terrain */}
      <mesh geometry={terrainGeo} receiveShadow>
        <meshStandardMaterial
          vertexColors
          roughness={0.88}
          metalness={0.04}
        />
      </mesh>

      {/* Subtle Frost Sparkles */}
      <points geometry={sparkleGeo}>
        <pointsMaterial
          size={0.13}
          color="#FFFFFF"
          transparent
          opacity={0.72}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Distant Frosted Ridge Pines */}
      {distantPines.map((p, idx) => {
        const py = getSnowHeight(p.x, p.z);
        return (
          <group key={idx} position={[p.x, py, p.z]} scale={p.s}>
            <mesh position={[0, 0.45, 0]}>
              <cylinderGeometry args={[0.14, 0.2, 0.9, 6]} />
              <meshStandardMaterial color="#273044" roughness={0.95} />
            </mesh>
            <mesh position={[0, 1.65, 0]}>
              <coneGeometry args={[1.15, 2.3, 8]} />
              <meshStandardMaterial color="#18363A" roughness={0.92} />
            </mesh>
            <mesh position={[0, 2.65, 0]}>
              <coneGeometry args={[0.82, 1.85, 8]} />
              <meshStandardMaterial color="#1E4347" roughness={0.92} />
            </mesh>
            <mesh position={[0, 3.05, 0]}>
              <coneGeometry args={[0.56, 1.1, 8]} />
              <meshStandardMaterial color="#DCE8F8" roughness={0.95} />
            </mesh>
          </group>
        );
      })}

      {/* Reused Ground Lanterns & Candy Canes near the Christmas Tree */}
      {lanternCoords.map(([lx, lz, phase], idx) => (
        <SmallGroundLantern
          key={`lantern-${idx}`}
          position={[lx, getSnowHeight(lx, lz) - 0.02, lz]}
          phase={phase}
        />
      ))}
      {candyCoords.map(([cx, cz, rotY], idx) => (
        <CandyCaneProp
          key={`cane-${idx}`}
          position={[cx, getSnowHeight(cx, cz) - 0.04, cz]}
          rotationY={rotY}
          scale={layout.treeScale * 1.1}
        />
      ))}
    </group>
  );
}
