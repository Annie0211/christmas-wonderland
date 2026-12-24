import React, { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useGameStore } from '../store/useGameStore';
import { useTranslation } from '../i18n/translations';

/**
 * 3D Hanging Letter Card or Glowing Glass Ornament attached to a selected
 * branch position on the Giant Christmas Tree. Clickable to read content & sender name.
 */
export default function WishOrnament({ wish, index = 0 }) {
  const openWishRead = useGameStore((s) => s.openWishRead);
  const isSelectingTreeSpot = useGameStore((s) => s.isSelectingTreeSpot);
  const { t } = useTranslation();
  const pivotRef = useRef();
  const [hovered, setHovered] = useState(false);

  const [x, y, z] = wish.branchPos || [2.8, 2.5, 2.2];
  const phase = index * 1.37;
  const senderLabel = wish.senderName || 'Winter Traveler';

  useEffect(() => {
    if (hovered && !isSelectingTreeSpot) {
      document.body.style.cursor = 'pointer';
      return () => {
        document.body.style.cursor = 'auto';
      };
    }
    return undefined;
  }, [hovered, isSelectingTreeSpot]);

  useFrame((state, delta) => {
    if (!pivotRef.current) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    pivotRef.current.rotation.z = Math.sin(t * 1.8 + phase) * 0.08;
    pivotRef.current.rotation.x = Math.cos(t * 1.4 + phase) * 0.05;
    pivotRef.current.rotation.y = Math.atan2(x, z) + Math.sin(t * 0.7 + phase) * 0.14;
    const targetScale = hovered && !isSelectingTreeSpot ? 1.18 : 1.0;
    const nextScale = THREE.MathUtils.lerp(pivotRef.current.scale.x, targetScale, 1 - Math.exp(-14 * dt));
    pivotRef.current.scale.setScalar(nextScale);
  });

  const handleClick = (e) => {
    if (isSelectingTreeSpot) return;
    e.stopPropagation();
    openWishRead(wish);
  };

  return (
    <group
      ref={pivotRef}
      position={[x, y, z]}
      onClick={handleClick}
      onPointerOver={(e) => {
        if (isSelectingTreeSpot) return;
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Branch Hook Ring + Golden Hanging Cord */}
      <mesh position={[0, 0.34, 0]}>
        <torusGeometry args={[0.045, 0.014, 6, 12]} />
        <meshStandardMaterial color="#FFE29E" metalness={0.82} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.32, 6]} />
        <meshStandardMaterial color="#F4DCA4" metalness={0.75} roughness={0.25} />
      </mesh>

      {wish.ornamentType === 'card' ? (
        /* Decorative Handwritten Glowing Paper Letter Card */
        <group position={[0, -0.1, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.34, 0.42, 0.045]} />
            <meshStandardMaterial
              color="#FFF7E2"
              emissive={hovered ? '#FFE18A' : wish.color || '#E8B85B'}
              emissiveIntensity={hovered ? 0.85 : 0.42}
              roughness={0.55}
            />
          </mesh>
          {/* Decorative Gold Border */}
          <mesh position={[0, 0, 0.025]}>
            <boxGeometry args={[0.28, 0.36, 0.008]} />
            <meshStandardMaterial color="#F4DCA4" metalness={0.6} roughness={0.3} />
          </mesh>
          {/* Crimson Wax Seal */}
          <mesh position={[0, 0.12, 0.036]}>
            <sphereGeometry args={[0.048, 8, 8]} />
            <meshStandardMaterial
              color="#A83C52"
              emissive="#E06D82"
              emissiveIntensity={0.65}
            />
          </mesh>
        </group>
      ) : (
        /* Glowing Glass Ornament with Attached Letter Tag */
        <group position={[0, -0.12, 0]}>
          <mesh>
            <sphereGeometry args={[0.21, 14, 14]} />
            <meshStandardMaterial
              color={wish.color || '#E8B85B'}
              emissive={wish.color || '#E8B85B'}
              emissiveIntensity={hovered ? 1.4 : 0.95}
              roughness={0.16}
              metalness={0.65}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, 0.21, 0]}>
            <cylinderGeometry args={[0.055, 0.065, 0.07, 8]} />
            <meshStandardMaterial color="#F4DCA4" metalness={0.8} roughness={0.2} />
          </mesh>
          {/* Tiny Parchment Tag dangling below */}
          <mesh position={[0.14, -0.18, 0.08]} rotation={[0, 0, -0.22]}>
            <boxGeometry args={[0.16, 0.2, 0.025]} />
            <meshStandardMaterial color="#FFF6DE" emissive="#FFE19C" emissiveIntensity={0.35} />
          </mesh>
        </group>
      )}

      {/* Hover Tooltip */}
      {hovered && !isSelectingTreeSpot && (
        <Html position={[0, 0.56, 0]} center distanceFactor={11} zIndexRange={[15, 0]} style={{ pointerEvents: 'none' }}>
          <div
            style={{
              background: 'rgba(12, 20, 44, 0.92)',
              border: '1px solid rgba(255, 224, 140, 0.72)',
              color: '#FFF6DE',
              padding: '5px 10px',
              borderRadius: '10px',
              fontSize: '11px',
              whiteSpace: 'nowrap',
              boxShadow: '0 4px 16px rgba(0,0,0,0.45)',
            }}
          >
            {t('prompts.clickToReadFrom')} <strong>{senderLabel}</strong>
          </div>
        </Html>
      )}
    </group>
  );
}
