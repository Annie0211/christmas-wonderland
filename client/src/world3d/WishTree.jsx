import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { useGameStore } from '../store/useGameStore';
import { useTranslation } from '../i18n/translations';
import { TREE_HANG_SLOTS } from '../data/worldData';
import WishOrnament from './WishOrnament';

function HangingSlotIndicator({ slot, index, onSelect, tooltipText }) {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef();
  const ringRef = useRef();

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = 'pointer';
      return () => {
        document.body.style.cursor = 'auto';
      };
    }
    return undefined;
  }, [hovered]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const pulse = 1 + Math.sin(t * 3.4 + index * 0.7) * 0.14;
    if (groupRef.current) {
      const s = (hovered ? 1.38 : 1.0) * pulse;
      groupRef.current.scale.setScalar(s);
      groupRef.current.rotation.y = t * 1.1 + index;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = -t * 1.4;
    }
  });

  return (
    <group
      position={slot.position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(slot.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Generous invisible hit sphere for easy clicking */}
      <mesh visible={false}>
        <sphereGeometry args={[0.45, 8, 8]} />
        <meshBasicMaterial />
      </mesh>

      <group ref={groupRef}>
        <mesh>
          <octahedronGeometry args={[0.2, 0]} />
          <meshStandardMaterial
            color={hovered ? '#FFFFFF' : '#FFE494'}
            emissive={hovered ? '#88F0D8' : '#FFD166'}
            emissiveIntensity={hovered ? 3.2 : 2.1}
            toneMapped={false}
          />
        </mesh>
        <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.3, 0.028, 8, 20]} />
          <meshBasicMaterial color={hovered ? '#88F0D8' : '#FFE7A3'} transparent opacity={0.85} />
        </mesh>
      </group>

      {hovered && (
        <Html position={[0, 0.52, 0]} center distanceFactor={11} zIndexRange={[15, 0]} style={{ pointerEvents: 'none' }}>
          <div
            style={{
              background: 'rgba(12, 20, 44, 0.92)',
              border: '1px solid #88F0D8',
              color: '#FFF8E6',
              padding: '4px 10px',
              borderRadius: '10px',
              fontSize: '11px',
              whiteSpace: 'nowrap',
              boxShadow: '0 4px 14px rgba(0,0,0,0.45)',
            }}
          >
            {tooltipText}
          </div>
        </Html>
      )}
    </group>
  );
}

/**
 * Interactive Christmas Wish Tree layer attached to the Giant Christmas Tree (0,0,0).
 * - Locked until the Christmas Tree Puzzle is completed.
 * - Shows available 3D hanging slot indicators when hanging a letter.
 * - Renders all persisted clickable 3D hanging letters.
 */
export default function WishTree() {
  const miniGameCompleted = useGameStore((s) => s.miniGameCompleted);
  const wishTreeUnlocked = useGameStore((s) => s.wishTreeUnlocked);
  const wishes = useGameStore((s) => s.wishes);
  const isSelectingTreeSpot = useGameStore((s) => s.isSelectingTreeSpot);
  const attachLetterToSlot = useGameStore((s) => s.attachLetterToSlot);
  const playerPosition = useGameStore((s) => s.playerPosition);
  const anyModalOpen = useGameStore((s) => s.hasAnyModalOpen());
  const { t } = useTranslation();
  const lockRef = useRef();

  const unlocked = miniGameCompleted && wishTreeUnlocked;
  const distToTree = Math.hypot(playerPosition[0], playerPosition[2]);
  const showLockHint = !unlocked && !anyModalOpen && distToTree < 11.5;

  const availableSlots = useMemo(() => {
    if (!isSelectingTreeSpot) return [];
    return TREE_HANG_SLOTS.filter((slot) => {
      return !wishes.some((w) => {
        if (w.slotId && w.slotId === slot.id) return true;
        if (!w.branchPos) return false;
        return (
          Math.hypot(
            w.branchPos[0] - slot.position[0],
            w.branchPos[1] - slot.position[1],
            w.branchPos[2] - slot.position[2]
          ) < 1.05
        );
      });
    });
  }, [isSelectingTreeSpot, wishes]);

  useFrame((state) => {
    if (lockRef.current) {
      const t = state.clock.elapsedTime;
      lockRef.current.position.y = 2.65 + Math.sin(t * 2.2) * 0.1;
      lockRef.current.rotation.y = t * 0.9;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Locked Emblem before completing the Christmas Tree Puzzle */}
      {!unlocked && (
        <group ref={lockRef} position={[0, 2.65, 4.35]}>
          <mesh>
            <octahedronGeometry args={[0.26, 0]} />
            <meshStandardMaterial
              color="#FFE29E"
              emissive="#D8BD83"
              emissiveIntensity={1.6}
              toneMapped={false}
            />
          </mesh>
          {showLockHint && (
            <Html position={[0, 0.72, 0]} center distanceFactor={12} zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
              <div
                style={{
                  background: 'rgba(18, 28, 56, 0.9)',
                  border: '1px solid rgba(244, 220, 164, 0.65)',
                  color: '#FFF6DE',
                  padding: '6px 12px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontFamily: 'var(--font-body, sans-serif)',
                  whiteSpace: 'nowrap',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
                }}
              >
                {t('prompts.treeLockedTooltip')}
              </div>
            </Html>
          )}
        </group>
      )}

      {/* Available 3D Hanging Slot Indicators during Hang Your Letter mode */}
      {isSelectingTreeSpot &&
        availableSlots.map((slot, idx) => (
          <HangingSlotIndicator
            key={slot.id}
            slot={slot}
            index={idx}
            onSelect={attachLetterToSlot}
            tooltipText={t('prompts.clickToHang')}
          />
        ))}

      {/* 3D Hanging Letter Ornaments & Cards */}
      {wishes.map((wish, idx) => (
        <WishOrnament key={wish.id} wish={wish} index={idx} />
      ))}
    </group>
  );
}
