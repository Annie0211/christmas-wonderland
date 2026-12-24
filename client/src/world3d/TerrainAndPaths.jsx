import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';

/**
 * Snowy ground, gently rolling perimeter snow hills, distant alpine horizon peaks,
 * stone plaza, cobblestone paths, frozen Wishing Pond with crystal rim, and snow sparkle glints.
 */
export default function TerrainAndPaths({ quality = 'high' }) {
  const groundGeometry = useMemo(() => {
    const segs = quality === 'low' ? 48 : 80;
    const geom = new THREE.PlaneGeometry(185, 185, segs, segs);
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
        y = Math.sin(x * 0.18) * Math.cos(z * 0.18) * 0.04;
      }
      pos.setY(i, y);
    }
    geom.computeVertexNormals();
    return geom;
  }, [quality]);

  // Subtle procedural snow grain bump texture so snow catches moonlight realistically
  const snowBumpTexture = useMemo(() => {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(size, size);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 115 + Math.floor(Math.random() * 45);
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(28, 28);
    tex.needsUpdate = true;
    return tex;
  }, []);

  // Glinting snow surface crystal sparkles
  const snowGlintsGeo = useMemo(() => {
    const count = quality === 'low' ? 70 : quality === 'balanced' ? 160 : 280;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 4 + Math.random() * 38;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = 0.07;
      pos[i * 3 + 2] = Math.sin(a) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, [quality]);

  useEffect(() => {
    return () => {
      groundGeometry.dispose();
      snowBumpTexture.dispose();
      snowGlintsGeo.dispose();
    };
  }, [groundGeometry, snowBumpTexture, snowGlintsGeo]);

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

    addPathLine(0, 28, 0, 10.5, 9, 3.4);
    addPathLine(-9.5, -2.5, -16.5, -6.5, 5, 2.8);
    addPathLine(-8.8, 5.2, -15.5, 9.6, 5, 2.5);
    addPathLine(9.5, -2.5, 21.5, -12.0, 7, 2.6);
    addPathLine(8.8, 5.2, 15.5, 9.6, 5, 2.5);
    addPathLine(0, -10.5, 0, -20.2, 5, 2.9);
    addPathLine(3.5, -18.5, 9.5, -26.8, 5, 2.1);

    return segments;
  }, []);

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

  // Distant alpine peaks framing the fairytale valley horizon
  const horizonMountains = useMemo(
    () => [
      { pos: [-78, 12, -62], r: 24, h: 32 },
      { pos: [-44, 14, -76], r: 28, h: 38 },
      { pos: [48, 13, -72], r: 26, h: 36 },
      { pos: [82, 11, -48], r: 24, h: 30 },
      { pos: [-84, 10, 18], r: 22, h: 28 },
      { pos: [84, 10, 22], r: 23, h: 29 },
      { pos: [-52, 11, 74], r: 25, h: 31 },
      { pos: [54, 11, 72], r: 26, h: 32 },
    ],
    []
  );

  return (
    <group>
      {/* Main Snow Ground with subtle grain */}
      <mesh geometry={groundGeometry} receiveShadow>
        <meshStandardMaterial
          color="#DCE7F5"
          bumpMap={snowBumpTexture}
          bumpScale={0.04}
          roughness={0.88}
          metalness={0.05}
        />
      </mesh>

      {/* Surface Frost Glints */}
      <points geometry={snowGlintsGeo}>
        <pointsMaterial
          size={0.14}
          color="#FFFFFF"
          transparent
          opacity={0.65}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Distant Snow-Capped Mountains */}
      {horizonMountains.map((m, idx) => (
        <group key={idx} position={m.pos}>
          <mesh>
            <coneGeometry args={[m.r, m.h, 7]} />
            <meshStandardMaterial color="#1F2E52" roughness={0.95} />
          </mesh>
          <mesh position={[0, m.h * 0.26, 0]}>
            <coneGeometry args={[m.r * 0.54, m.h * 0.5, 7]} />
            <meshStandardMaterial color="#DCE8F8" roughness={0.94} />
          </mesh>
        </group>
      ))}

      {/* Central Christmas Plaza Cobblestone Disc */}
      <group position={[0, 0.04, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[10.8, 48]} />
          <meshStandardMaterial color="#37496D" roughness={0.82} metalness={0.1} />
        </mesh>

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
          <ringGeometry args={[10.2, 10.95, 48]} />
          <meshStandardMaterial
            color="#D8BD83"
            emissive="#D8BD83"
            emissiveIntensity={0.28}
            roughness={0.52}
            metalness={0.35}
          />
        </mesh>

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
          <ringGeometry args={[5.4, 5.85, 48]} />
          <meshStandardMaterial color="#B8A276" roughness={0.65} metalness={0.25} />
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
            roughness={0.86}
            metalness={0.08}
          />
        </mesh>
      ))}

      {/* Enchanted Forest Frozen Wishing Pond with Ice Crystals */}
      <group position={[25.5, 0.05, -17.5]}>
        <mesh rotation={[-Math.PI / 2, 0, 0.35]}>
          <circleGeometry args={[4.4, 36]} />
          <meshStandardMaterial
            color="#88D4F5"
            emissive="#3A7AB0"
            emissiveIntensity={0.5}
            roughness={0.1}
            metalness={0.78}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0.35]} position={[0, 0.02, 0]}>
          <ringGeometry args={[4.1, 4.9, 36]} />
          <meshStandardMaterial color="#EFF5FC" roughness={0.92} />
        </mesh>
        {[0.5, 1.9, 3.4, 4.9].map((ang, i) => (
          <mesh
            key={i}
            position={[Math.cos(ang) * 4.55, 0.38, Math.sin(ang) * 4.55]}
            rotation={[0.14, ang, -0.18]}
          >
            <coneGeometry args={[0.24, 0.85, 5]} />
            <meshStandardMaterial
              color="#9AF0E8"
              emissive="#5CD4CE"
              emissiveIntensity={0.95}
              roughness={0.18}
              metalness={0.2}
            />
          </mesh>
        ))}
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
