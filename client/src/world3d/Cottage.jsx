import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

/**
 * Reusable Procedural Fairytale Wooden Cottage
 * Half-timbered walls, snow-blanketed pitched roof, warm glowing multipane windows,
 * festive door wreath, glowing porch lanterns, and optional smoking chimney & awning.
 */
export default function Cottage({
  position = [0, 0, 0],
  rotationY = 0,
  width = 6.2,
  depth = 5.2,
  height = 3.5,
  wallColor = '#5E4234',
  trimColor = '#2E1E16',
  roofColor = '#283A5E',
  doorColor = '#733144',
  hasChimney = true,
  hasAwning = false,
  awningColor = '#8B3B51',
}) {
  const smoke1Ref = useRef();
  const smoke2Ref = useRef();
  const smoke3Ref = useRef();

  const roofHeight = height * 0.78;
  const halfW = width / 2;
  const halfD = depth / 2;

  useFrame((state) => {
    if (!hasChimney) return;
    const t = state.clock.elapsedTime;
    const puffs = [smoke1Ref.current, smoke2Ref.current, smoke3Ref.current];
    puffs.forEach((puff, idx) => {
      if (!puff) return;
      const cycle = (t * 0.42 + idx * 0.33) % 1;
      puff.position.y = height + roofHeight + 0.8 + cycle * 3.4;
      puff.position.x = halfW * 0.45 + Math.sin(t + idx) * 0.25 + cycle * 0.45;
      const s = 0.28 + cycle * 0.55;
      puff.scale.setScalar(s);
      puff.material.opacity = (1 - cycle) * 0.32;
    });
  });

  const renderWindow = (pos, rotY = 0) => (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* Warm glowing glass */}
      <mesh>
        <planeGeometry args={[1.15, 1.15]} />
        <meshStandardMaterial
          color="#FFE3A3"
          emissive="#FFB852"
          emissiveIntensity={1.9}
          toneMapped={false}
        />
      </mesh>
      {/* Window outer wood frame & cross mullions */}
      <mesh position={[0, 0, 0.03]}>
        <boxGeometry args={[1.28, 0.1, 0.08]} />
        <meshStandardMaterial color={trimColor} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0, 0.03]}>
        <boxGeometry args={[0.1, 1.28, 0.08]} />
        <meshStandardMaterial color={trimColor} roughness={0.85} />
      </mesh>
      {/* Snow-dusted windowsill */}
      <mesh position={[0, -0.62, 0.1]}>
        <boxGeometry args={[1.38, 0.14, 0.24]} />
        <meshStandardMaterial color="#EFF5FC" roughness={0.92} />
      </mesh>
    </group>
  );

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Stone Foundation */}
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[width + 0.3, 0.6, depth + 0.3]} />
        <meshStandardMaterial color="#435069" roughness={0.92} />
      </mesh>

      {/* Main Timber Walls */}
      <mesh position={[0, 0.6 + height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} />
      </mesh>

      {/* Timber Corner Pillars */}
      {[
        [-halfW, -halfD],
        [halfW, -halfD],
        [-halfW, halfD],
        [halfW, halfD],
      ].map(([cx, cz], idx) => (
        <mesh key={idx} position={[cx, 0.6 + height / 2, cz]}>
          <boxGeometry args={[0.26, height + 0.05, 0.26]} />
          <meshStandardMaterial color={trimColor} roughness={0.9} />
        </mesh>
      ))}

      {/* Steep Pitched Roof (4-sided pyramid stretched to match cottage footprint) */}
      <group position={[0, 0.6 + height + roofHeight / 2 - 0.1, 0]}>
        <mesh
          rotation={[0, Math.PI / 4, 0]}
          scale={[width * 0.86, 1, depth * 0.86]}
          castShadow
        >
          <coneGeometry args={[1, roofHeight + 0.5, 4]} />
          <meshStandardMaterial color={roofColor} roughness={0.82} />
        </mesh>
        {/* Thick Snow Blanket on Roof */}
        <mesh
          position={[0, 0.16, 0]}
          rotation={[0, Math.PI / 4, 0]}
          scale={[width * 0.89, 0.96, depth * 0.89]}
        >
          <coneGeometry args={[1, roofHeight + 0.48, 4]} />
          <meshStandardMaterial color="#F1F6FC" roughness={0.94} />
        </mesh>
      </group>

      {/* Festive Evergreen Garland & Fairy Bulbs along Front Roof Eave */}
      <group position={[0, 0.6 + height + 0.04, halfD + 0.16]}>
        <mesh>
          <boxGeometry args={[width * 0.96, 0.16, 0.18]} />
          <meshStandardMaterial color="#275245" roughness={0.86} />
        </mesh>
        {[-0.4, -0.24, -0.08, 0.08, 0.24, 0.4].map((frac, bIdx) => (
          <mesh key={bIdx} position={[width * frac, -0.06, 0.1]}>
            <sphereGeometry args={[0.065, 8, 8]} />
            <meshStandardMaterial
              color="#FFF3C6"
              emissive={bIdx % 2 === 0 ? '#FFD073' : '#FF8A9E'}
              emissiveIntensity={2.2}
              toneMapped={false}
            />
          </mesh>
        ))}
        {/* Glistening Roof Icicles */}
        {[-0.44, -0.3, -0.14, 0.14, 0.3, 0.44].map((frac, iIdx) => (
          <mesh
            key={`icicle-${iIdx}`}
            position={[width * frac, -0.22, 0.08]}
            rotation={[Math.PI, 0, 0]}
          >
            <coneGeometry args={[0.045, 0.24 + (iIdx % 2) * 0.1, 5]} />
            <meshStandardMaterial
              color="#D4F0FF"
              emissive="#7EC8E3"
              emissiveIntensity={0.35}
              roughness={0.14}
              metalness={0.2}
            />
          </mesh>
        ))}
      </group>

      {/* Front Wooden Door */}
      <group position={[0, 1.55, halfD + 0.04]}>
        <mesh>
          <boxGeometry args={[1.3, 2.05, 0.12]} />
          <meshStandardMaterial color={doorColor} roughness={0.78} />
        </mesh>
        {/* Door Frame */}
        <mesh position={[0, 1.06, 0.04]}>
          <boxGeometry args={[1.55, 0.18, 0.2]} />
          <meshStandardMaterial color={trimColor} roughness={0.85} />
        </mesh>
        {/* Christmas Wreath on Door */}
        <mesh position={[0, 0.35, 0.1]}>
          <torusGeometry args={[0.3, 0.09, 8, 16]} />
          <meshStandardMaterial color="#3B6956" roughness={0.82} />
        </mesh>
        {/* Golden Ribbon Bow */}
        <mesh position={[0, 0.06, 0.14]}>
          <boxGeometry args={[0.22, 0.14, 0.06]} />
          <meshStandardMaterial color="#D8BD83" emissive="#D8BD83" emissiveIntensity={0.4} />
        </mesh>

        {/* Warm Porch Wall Lanterns */}
        {[-0.95, 0.95].map((lx, idx) => (
          <group key={idx} position={[lx, 0.55, 0.16]}>
            <mesh>
              <cylinderGeometry args={[0.12, 0.1, 0.3, 6]} />
              <meshStandardMaterial
                color="#FFF0C2"
                emissive="#FFBD59"
                emissiveIntensity={2.5}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[0, 0.2, 0]}>
              <coneGeometry args={[0.17, 0.14, 6]} />
              <meshStandardMaterial color="#1C2438" roughness={0.5} metalness={0.6} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Optional Striped Workshop Awning */}
      {hasAwning && (
        <group position={[0, 2.88, halfD + 0.72]} rotation={[0.32, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[width * 0.76, 0.14, 1.55]} />
            <meshStandardMaterial color={awningColor} roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.1, 0]}>
            <boxGeometry args={[width * 0.77, 0.08, 1.52]} />
            <meshStandardMaterial color="#F3E8D2" roughness={0.92} />
          </mesh>
        </group>
      )}

      {/* Glowing Multi-Pane Windows: Front, Left, Right, Back */}
      {renderWindow([-halfW * 0.58, 2.25, halfD + 0.03], 0)}
      {renderWindow([halfW * 0.58, 2.25, halfD + 0.03], 0)}
      {renderWindow([halfW + 0.03, 2.25, 0], Math.PI / 2)}
      {renderWindow([-halfW - 0.03, 2.25, 0], -Math.PI / 2)}
      {renderWindow([0, 2.25, -halfD - 0.03], Math.PI)}

      {/* Chimney with Rising Cozy Smoke Puffs */}
      {hasChimney && (
        <group>
          <mesh
            position={[halfW * 0.45, height + roofHeight * 0.65, -halfD * 0.25]}
            castShadow
          >
            <boxGeometry args={[0.92, 2.5, 0.92]} />
            <meshStandardMaterial color="#585468" roughness={0.92} />
          </mesh>
          <mesh
            position={[halfW * 0.45, height + roofHeight * 0.65 + 1.28, -halfD * 0.25]}
          >
            <boxGeometry args={[1.08, 0.18, 1.08]} />
            <meshStandardMaterial color="#EFF5FC" roughness={0.95} />
          </mesh>

          {[smoke1Ref, smoke2Ref, smoke3Ref].map((ref, idx) => (
            <mesh
              key={idx}
              ref={ref}
              position={[halfW * 0.45, height + roofHeight + 1 + idx, -halfD * 0.25]}
            >
              <sphereGeometry args={[0.5, 8, 8]} />
              <meshBasicMaterial color="#DCE6F5" transparent opacity={0.22} depthWrite={false} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
