import React, { useMemo } from 'react';
import { getSnowHeight } from './snowTerrainMath';
import Cottage from '../Cottage';
import { CandyCaneProp, GiftBoxProp, SmallGroundLantern } from '../Decorations';

/**
 * Distant Enchanted Fairytale Castle on the snowy ridge
 */
function DistantMagicalCastle({ position = [16.5, 0, -26], scale = 1 }) {
  return (
    <group position={position} rotation={[0, -0.35, 0]} scale={scale}>
      {/* Main Castle Keep */}
      <mesh position={[0, 2.6, 0]} castShadow>
        <boxGeometry args={[5.2, 5.2, 3.8]} />
        <meshStandardMaterial color="#3A4C76" roughness={0.85} />
      </mesh>
      {/* Keep Roof */}
      <mesh position={[0, 6.2, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[3.4, 2.4, 4]} />
        <meshStandardMaterial color="#25365E" roughness={0.8} />
      </mesh>
      <mesh position={[0, 6.32, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[3.48, 2.2, 4]} />
        <meshStandardMaterial color="#ECF4FF" roughness={0.94} />
      </mesh>

      {/* Tall Central Spire */}
      <mesh position={[0, 5.2, -0.4]}>
        <cylinderGeometry args={[0.85, 1.05, 5.4, 12]} />
        <meshStandardMaterial color="#465A8A" roughness={0.84} />
      </mesh>
      <mesh position={[0, 9.1, -0.4]}>
        <coneGeometry args={[1.15, 2.7, 12]} />
        <meshStandardMaterial color="#6D3862" roughness={0.76} />
      </mesh>
      <mesh position={[0, 10.55, -0.4]}>
        <octahedronGeometry args={[0.32, 0]} />
        <meshStandardMaterial
          color="#FFF3C8"
          emissive="#FFD470"
          emissiveIntensity={2.8}
          toneMapped={false}
        />
      </mesh>

      {/* Flanking Turrets */}
      {[-2.8, 2.8].map((tx, idx) => (
        <group key={idx} position={[tx, 0, 0.4]}>
          <mesh position={[0, 2.8, 0]}>
            <cylinderGeometry args={[0.78, 0.92, 5.6, 12]} />
            <meshStandardMaterial color="#3E517C" roughness={0.85} />
          </mesh>
          <mesh position={[0, 6.45, 0]}>
            <coneGeometry args={[1.04, 2.1, 12]} />
            <meshStandardMaterial color="#5A3458" roughness={0.78} />
          </mesh>
          <mesh position={[0, 6.56, 0]}>
            <coneGeometry args={[1.08, 1.9, 12]} />
            <meshStandardMaterial color="#ECF4FF" roughness={0.94} />
          </mesh>
          <mesh position={[0, 4.1, 0.8]}>
            <planeGeometry args={[0.45, 0.72]} />
            <meshStandardMaterial
              color="#FFE5A3"
              emissive="#FFC05E"
              emissiveIntensity={2.2}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Glowing Castle Gate & Hall Windows */}
      <mesh position={[0, 1.25, 1.92]}>
        <boxGeometry args={[1.4, 2.3, 0.14]} />
        <meshStandardMaterial
          color="#FFE39E"
          emissive="#FFB954"
          emissiveIntensity={1.6}
          toneMapped={false}
        />
      </mesh>
      {[-1.3, 1.3].map((wx, idx) => (
        <mesh key={idx} position={[wx, 3.2, 1.92]}>
          <planeGeometry args={[0.62, 0.96]} />
          <meshStandardMaterial
            color="#FFE8AE"
            emissive="#FFC566"
            emissiveIntensity={2.1}
            toneMapped={false}
          />
        </mesh>
      ))}

      <pointLight position={[0, 5.2, 2.5]} color="#FFD282" intensity={18} distance={22} decay={1.8} />
    </group>
  );
}

/**
 * Ornate Celebration Lamp Post with warm golden halo
 */
function CelebrationLamp({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.14, 0.22, 0.44, 8]} />
        <meshStandardMaterial color="#1E2840" metalness={0.65} roughness={0.42} />
      </mesh>
      <mesh position={[0, 1.75, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.095, 2.8, 8]} />
        <meshStandardMaterial color="#23304C" metalness={0.65} roughness={0.4} />
      </mesh>
      <mesh position={[0, 3.25, 0]}>
        <cylinderGeometry args={[0.22, 0.16, 0.46, 6]} />
        <meshStandardMaterial
          color="#FFF5D4"
          emissive="#FFC766"
          emissiveIntensity={2.8}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 3.6, 0]}>
        <coneGeometry args={[0.32, 0.26, 6]} />
        <meshStandardMaterial color="#1B2338" roughness={0.5} />
      </mesh>
      <mesh position={[0, 3.68, 0]}>
        <coneGeometry args={[0.29, 0.2, 6]} />
        <meshStandardMaterial color="#EEF5FF" roughness={0.94} />
      </mesh>
      <pointLight position={[0, 3.1, 0]} color="#FFC96B" intensity={8.5} distance={11} decay={2} />
    </group>
  );
}

/**
 * Rich, layered Secret Christmas World Celebration Environment:
 * - Decorated cobblestone Christmas Plaza
 * - Warm glowing cottages on left & right midground
 * - Distant magical fairytale castle on snowy ridge
 * - Layered snow-capped mountains beneath the aurora
 * - Snow-covered pine forest groves, glowing crystals, presents & candy canes
 */
export default function CelebrationEnvironment({ layout, quality = 'high' }) {
  const plazaX = 0.6;
  const plazaZ = 1.65;
  const plazaY = getSnowHeight(plazaX, plazaZ) + 0.05;

  const pineClusters = useMemo(() => {
    const coords = [
      // Left foreground & midground framing
      [-12.5, 4.2, 1.05],
      [-15.4, 1.5, 1.3],
      [-14.8, -4.5, 1.15],
      [-17.5, -9.5, 1.4],
      [-9.2, -11.5, 1.0],
      [-18.8, -16.2, 1.25],
      [-14.2, -19.5, 1.1],
      [-8.5, -18.8, 0.95],
      // Right foreground & midground framing
      [14.8, 3.8, 1.1],
      [17.5, 0.5, 1.35],
      [16.2, -5.2, 1.15],
      [19.2, -9.8, 1.4],
      [12.5, -13.5, 1.0],
      [18.8, -16.5, 1.25],
      [13.4, -18.8, 1.05],
      // Center-back depth ridge
      [-4.2, -21.5, 1.15],
      [0.8, -22.2, 0.95],
      [5.5, -20.8, 1.2],
    ];
    return coords.map(([x, z, s]) => ({
      x,
      y: getSnowHeight(x, z) - 0.08,
      z,
      s,
    }));
  }, []);

  const mountains = useMemo(
    () => [
      { pos: [-34, getSnowHeight(-34, -36) + 8, -36], r: 15, h: 22 },
      { pos: [-16, getSnowHeight(-16, -40) + 10, -40], r: 18, h: 26 },
      { pos: [4, getSnowHeight(4, -42) + 11, -42], r: 20, h: 28 },
      { pos: [26, getSnowHeight(26, -38) + 10, -38], r: 18, h: 25 },
      { pos: [40, getSnowHeight(40, -28) + 8, -28], r: 15, h: 21 },
      { pos: [-40, getSnowHeight(-40, -24) + 8, -24], r: 15, h: 20 },
    ],
    []
  );

  const plazaGifts = useMemo(
    () => [
      { x: -3.2, z: 3.1, size: [0.68, 0.62, 0.68], color: '#A92438', ribbon: '#FFE291', rot: 0.35 },
      { x: -2.45, z: 3.55, size: [0.52, 0.48, 0.52], color: '#2B5B8C', ribbon: '#FFF0C4', rot: -0.4 },
      { x: [3.4][0], z: 2.8, size: [0.65, 0.58, 0.65], color: '#2D6A4F', ribbon: '#F4DCA4', rot: 0.25 },
      { x: 4.1, z: 2.2, size: [0.48, 0.44, 0.48], color: '#D8BD83', ribbon: '#A92438', rot: -0.5 },
    ],
    []
  );

  const crystals = useMemo(
    () => [
      { x: -6.8, z: -2.8, color: '#7CF2E0', s: 0.9 },
      { x: 6.4, z: -6.5, color: '#B49BFF', s: 1.05 },
      { x: -9.5, z: -13.5, color: '#FFE099', s: 1.15 },
      { x: 9.8, z: -14.2, color: '#7CF2E0', s: 1.1 },
    ],
    []
  );

  const lampCoords = [
    [-4.8, 3.2],
    [5.6, 2.9],
    [-6.6, -2.5],
    [1.8, -5.2],
  ];

  const leftCottagePos = [-12.2, getSnowHeight(-12.2, -7.8) - 0.15, -7.8];
  const rightCottagePos = [14.6, getSnowHeight(14.6, -11.5) - 0.15, -11.5];
  const castlePos = [15.5, getSnowHeight(15.5, -26.5) - 0.6, -26.5];

  return (
    <group>
      {/* Decorated Cobblestone Christmas Celebration Plaza */}
      <group position={[plazaX, plazaY, plazaZ]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[5.8, 44]} />
          <meshStandardMaterial color="#384A6E" roughness={0.84} metalness={0.08} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
          <ringGeometry args={[5.35, 5.88, 44]} />
          <meshStandardMaterial
            color="#E8C77B"
            emissive="#D8BD83"
            emissiveIntensity={0.35}
            roughness={0.48}
            metalness={0.35}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
          <ringGeometry args={[2.6, 2.92, 40]} />
          <meshStandardMaterial color="#BFA46F" roughness={0.62} metalness={0.22} />
        </mesh>
      </group>

      {/* Cozy Fairytale Cottages framing Midground */}
      <Cottage
        position={leftCottagePos}
        rotationY={Math.PI * 0.24}
        width={5.4}
        depth={4.6}
        height={3.1}
        wallColor="#6A443A"
        trimColor="#2D1B1A"
        roofColor="#263B62"
        doorColor="#8B3B51"
        hasChimney
        hasAwning
        awningColor="#8B3B51"
      />
      <pointLight
        position={[leftCottagePos[0] + 1.8, leftCottagePos[1] + 2.8, leftCottagePos[2] + 2.5]}
        color="#FFC26B"
        intensity={14}
        distance={14}
        decay={2}
      />

      {!layout.isMobile && (
        <>
          <Cottage
            position={rightCottagePos}
            rotationY={-Math.PI * 0.28}
            width={5.2}
            depth={4.4}
            height={3.0}
            wallColor="#455375"
            trimColor="#1F2940"
            roofColor="#4E3548"
            doorColor="#8B3B51"
            hasChimney
          />
          <pointLight
            position={[rightCottagePos[0] - 1.8, rightCottagePos[1] + 2.8, rightCottagePos[2] + 2.4]}
            color="#FFC26B"
            intensity={12}
            distance={14}
            decay={2}
          />
        </>
      )}

      {/* Distant Magical Castle on the Ridge */}
      <DistantMagicalCastle position={castlePos} scale={layout.isMobile ? 0.85 : 1.08} />

      {/* Snow-Covered Mountains beneath the Sparkling Aurora */}
      {mountains.map((m, idx) => (
        <group key={idx} position={m.pos}>
          <mesh>
            <coneGeometry args={[m.r, m.h, 7]} />
            <meshStandardMaterial color="#233258" roughness={0.94} />
          </mesh>
          <mesh position={[0, m.h * 0.25, 0]}>
            <coneGeometry args={[m.r * 0.56, m.h * 0.52, 7]} />
            <meshStandardMaterial color="#E6F0FC" roughness={0.95} />
          </mesh>
        </group>
      ))}

      {/* Snow-Covered Pine Forest Groves */}
      {pineClusters.map((p, idx) => (
        <group key={idx} position={[p.x, p.y, p.z]} scale={p.s}>
          <mesh position={[0, 0.5, 0]} castShadow={quality !== 'low'}>
            <cylinderGeometry args={[0.16, 0.24, 1.0, 7]} />
            <meshStandardMaterial color="#3A281E" roughness={0.95} />
          </mesh>
          <mesh position={[0, 1.65, 0]} castShadow={quality !== 'low'}>
            <coneGeometry args={[1.25, 2.3, 8]} />
            <meshStandardMaterial color="#1E4B42" roughness={0.88} />
          </mesh>
          <mesh position={[0, 2.75, 0]}>
            <coneGeometry args={[0.92, 1.9, 8]} />
            <meshStandardMaterial color="#285E53" roughness={0.88} />
          </mesh>
          <mesh position={[0, 3.3, 0]}>
            <coneGeometry args={[0.62, 1.25, 8]} />
            <meshStandardMaterial color="#E2EEFA" roughness={0.94} />
          </mesh>
        </group>
      ))}

      {/* Warm Plaza Lamp Posts */}
      {lampCoords.map(([lx, lz], idx) => (
        <CelebrationLamp
          key={`lamp-${idx}`}
          position={[lx, getSnowHeight(lx, lz) - 0.04, lz]}
        />
      ))}

      {/* Colorful Plaza Gift Clusters & Candy Canes */}
      {plazaGifts.map((g, idx) => (
        <GiftBoxProp
          key={`pgift-${idx}`}
          position={[g.x, getSnowHeight(g.x, g.z) + g.size[1] * 0.5, g.z]}
          size={g.size}
          color={g.color}
          ribbon={g.ribbon}
          rotationY={g.rot}
        />
      ))}

      {[
        [-5.2, 2.1, 0.35],
        [4.8, 1.5, -0.35],
        [-7.8, -5.8, 0.2],
      ].map(([cx, cz, rot], idx) => (
        <CandyCaneProp
          key={`pcane-${idx}`}
          position={[cx, getSnowHeight(cx, cz) - 0.04, cz]}
          rotationY={rot}
          scale={0.92}
        />
      ))}

      {/* Glowing Crystal Clusters */}
      {crystals.map((c, idx) => (
        <group key={`crys-${idx}`} position={[c.x, getSnowHeight(c.x, c.z), c.z]} scale={c.s}>
          <mesh position={[0, 0.55, 0]} rotation={[0.1, idx, 0.08]}>
            <coneGeometry args={[0.2, 1.1, 5]} />
            <meshStandardMaterial
              color={c.color}
              emissive={c.color}
              emissiveIntensity={1.55}
              roughness={0.2}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0.22, 0.38, 0.1]} rotation={[-0.18, 0.3, -0.4]}>
            <coneGeometry args={[0.14, 0.78, 5]} />
            <meshStandardMaterial
              color={c.color}
              emissive={c.color}
              emissiveIntensity={1.4}
              roughness={0.2}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Small Pathway Ground Lanterns */}
      {[
        [-2.8, 4.4, 0.4],
        [2.9, 4.3, 1.6],
      ].map(([gx, gz, ph], idx) => (
        <SmallGroundLantern
          key={`glant-${idx}`}
          position={[gx, getSnowHeight(gx, gz) - 0.02, gz]}
          phase={ph}
        />
      ))}
    </group>
  );
}
