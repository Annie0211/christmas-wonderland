import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const DROP_START = 6.8;
const DROP_LAND = 8.35;
const BOUNCE_END = 8.7;

/**
 * Interactive 3D Gift Box dropped by Santa at 8-9s.
 * - Hinged golden-bow lid opens smoothly when clicked (or triggered via Enter key).
 * - Emits a glowing aura once landed & ready to click.
 * - Releases a radiant beam of golden light + rising sparkles when opened.
 * - Reports screen-space coordinates to the accessible HTML overlay button.
 */
export default function InteractiveGiftBox({
  elapsedRef,
  animRunId,
  giftPos,
  santaHandWorldRef,
  isOpened,
  onOpenGift,
  onScreenPosUpdate,
  quality = 'high',
  reducedMotion = false,
}) {
  const { camera, size } = useThree();
  const rootRef = useRef();
  const lidPivotRef = useRef();
  const haloMatRef = useRef();
  const giftLightRef = useRef();
  const beamMatRef = useRef();
  const sparklesRef = useRef();
  const puffRef = useRef();
  const openProgressRef = useRef(0);
  const lastReportRef = useRef({ x: -1, y: -1 });
  const [hovered, setHovered] = useState(false);

  const glowTexture = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    g.addColorStop(0, 'rgba(255, 245, 200, 0.95)');
    g.addColorStop(0.45, 'rgba(255, 210, 110, 0.42)');
    g.addColorStop(1, 'rgba(255, 200, 90, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }, []);

  const sparkleCount = quality === 'low' ? 28 : 56;
  const sparkleData = useMemo(
    () =>
      Array.from({ length: sparkleCount }, (_, i) => ({
        angle: (i / sparkleCount) * Math.PI * 2 + Math.random() * 0.4,
        radius: 0.25 + Math.random() * 0.72,
        speed: 1.4 + Math.random() * 1.8,
        offset: Math.random() * 2.5,
      })),
    [sparkleCount]
  );

  const puffCount = quality === 'low' ? 12 : 22;
  const puffData = useMemo(
    () =>
      Array.from({ length: puffCount }, (_, i) => ({
        angle: (i / puffCount) * Math.PI * 2 + Math.random() * 0.3,
        speed: 0.9 + Math.random() * 1.4,
        size: 0.08 + Math.random() * 0.1,
      })),
    [puffCount]
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const projVec = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    return () => {
      glowTexture.dispose();
    };
  }, [glowTexture]);

  useEffect(() => {
    openProgressRef.current = 0;
    document.body.style.cursor = 'auto';
  }, [animRunId]);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 12.5 : elapsedRef.current;
    const clock = state.clock.elapsedTime;

    const targetX = giftPos[0];
    const targetY = giftPos[1];
    const targetZ = giftPos[2];

    let x = targetX;
    let y = targetY;
    let z = targetZ;
    let rotY = -0.32;
    let rotX = 0;
    let rotZ = 0;
    let scaleX = 1;
    let scaleY = 1;
    let scaleZ = 1;
    let visible = false;

    if (t >= DROP_START) {
      visible = true;
      if (t < DROP_LAND) {
        const p = (t - DROP_START) / (DROP_LAND - DROP_START);
        const start = santaHandWorldRef.current;
        x = THREE.MathUtils.lerp(start.x, targetX, p);
        z = THREE.MathUtils.lerp(start.z, targetZ, p);
        const arc = Math.sin(p * Math.PI) * 2.4;
        y = THREE.MathUtils.lerp(start.y, targetY, p * p) + arc;
        rotY = -0.32 + (1 - p) * 2.2;
        rotZ = Math.sin(p * Math.PI * 2) * 0.25;
      } else if (t < BOUNCE_END) {
        const b = (t - DROP_LAND) / (BOUNCE_END - DROP_LAND);
        // Cute soft bounce and squash-stretch on landing
        const bounce = Math.sin(b * Math.PI) * (1 - b) * 0.38;
        y = targetY + bounce;
        const squash = Math.sin(b * Math.PI * 2) * (1 - b) * 0.14;
        scaleY = 1 - squash;
        scaleX = 1 + squash * 0.6;
        scaleZ = 1 + squash * 0.6;
      } else {
        const hoverLift = hovered && !isOpened ? 0.1 : 0;
        const hoverScale = hovered && !isOpened ? 1.07 : 1.0;
        y = targetY + hoverLift;
        scaleX = hoverScale;
        scaleY = hoverScale;
        scaleZ = hoverScale;
      }
    }

    if (rootRef.current) {
      rootRef.current.visible = visible;
      rootRef.current.position.set(x, y, z);
      rootRef.current.rotation.set(rotX, rotY, rotZ);
      rootRef.current.scale.set(scaleX, scaleY, scaleZ);
    }

    // Smoothly hinge open the lid when clicked
    const targetOpen = isOpened ? 1 : 0;
    if (reducedMotion) {
      openProgressRef.current = targetOpen;
    } else {
      openProgressRef.current += (targetOpen - openProgressRef.current) * (1 - Math.exp(-5.5 * dt));
    }
    const op = openProgressRef.current;

    if (lidPivotRef.current) {
      lidPivotRef.current.rotation.x = -op * 2.15;
    }

    // Landing snow puff ring (8.68 - 9.45s)
    if (puffRef.current) {
      const puffAge = t - DROP_LAND;
      const showPuff = !reducedMotion && puffAge >= 0 && puffAge < 0.78;
      puffRef.current.visible = showPuff;
      if (showPuff) {
        const u = puffAge / 0.78;
        puffData.forEach((pd, i) => {
          const r = 0.3 + u * pd.speed;
          dummy.position.set(
            targetX + Math.cos(pd.angle) * r,
            targetY + Math.sin(u * Math.PI) * 0.55 + 0.08,
            targetZ + Math.sin(pd.angle) * r
          );
          dummy.scale.setScalar(pd.size * (1 - u * 0.85));
          dummy.updateMatrix();
          puffRef.current.setMatrixAt(i, dummy.matrix);
        });
        puffRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    // Gift glow halo & orbiting magical particles (activates as soon as gift lands!)
    const readyGlow = t >= DROP_LAND ? THREE.MathUtils.clamp((t - DROP_LAND) / 0.7, 0, 1) : 0;
    const pulse = reducedMotion ? 1 : 0.72 + 0.28 * Math.sin(clock * 3.4);
    if (haloMatRef.current) {
      haloMatRef.current.opacity = readyGlow * (isOpened ? 0.85 : 0.56 * pulse);
    }
    if (giftLightRef.current) {
      giftLightRef.current.intensity =
        readyGlow * (isOpened ? 16 : 7.5 * pulse) + op * 12;
    }
    if (beamMatRef.current) {
      beamMatRef.current.opacity = op * (reducedMotion ? 0.35 : 0.44 + 0.1 * Math.sin(clock * 2.5));
    }

    // Orbiting magical particles around the landed gift + rising sparkles when opened
    if (sparklesRef.current) {
      const showSparkles = readyGlow > 0.05;
      sparklesRef.current.visible = showSparkles;
      if (showSparkles) {
        sparkleData.forEach((sp, i) => {
          const cyc = ((clock * sp.speed + sp.offset) % 3.2) / 3.2;
          const r = op > 0.04 ? sp.radius * (0.35 + cyc * 1.5) : 0.72 + sp.radius * 0.65;
          const a = sp.angle + (reducedMotion ? 0 : clock * (op > 0.04 ? 0.8 : 0.55));
          const py =
            op > 0.04
              ? 0.6 + cyc * 3.8 * op
              : 0.35 + Math.sin(clock * 2.2 + sp.offset * 2.0) * 0.35 + cyc * 0.75;
          dummy.position.set(Math.cos(a) * r, py, Math.sin(a) * r);
          const s =
            op > 0.04
              ? Math.sin(cyc * Math.PI) * 0.095 * op
              : (0.045 + 0.03 * Math.sin(clock * 4 + sp.offset)) * readyGlow;
          dummy.scale.setScalar(Math.max(0.001, s));
          dummy.updateMatrix();
          sparklesRef.current.setMatrixAt(i, dummy.matrix);
        });
        sparklesRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    // Report screen coordinates of the gift center for the accessible focusable button
    if (onScreenPosUpdate && visible) {
      projVec.set(targetX, targetY + 0.62, targetZ).project(camera);
      const sx = Math.round(((projVec.x + 1) / 2) * size.width);
      const sy = Math.round(((-projVec.y + 1) / 2) * size.height);
      if (Math.abs(sx - lastReportRef.current.x) > 1 || Math.abs(sy - lastReportRef.current.y) > 1) {
        lastReportRef.current = { x: sx, y: sy };
        onScreenPosUpdate({ x: sx, y: sy });
      }
    }
  });

  const handleClick = (e) => {
    e.stopPropagation();
    const t = reducedMotion ? 12.5 : elapsedRef.current;
    if (t < BOUNCE_END || isOpened) return;
    onOpenGift();
  };

  return (
    <group>
      {/* Landing Snow Puff */}
      <instancedMesh ref={puffRef} args={[null, null, puffCount]} visible={false}>
        <sphereGeometry args={[1, 6, 6]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.85} />
      </instancedMesh>

      {/* Main Interactive Gift Box */}
      <group
        ref={rootRef}
        visible={false}
        onClick={handleClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        {/* Warm Base Halo Sprite */}
        <sprite position={[0, 0.72, 0]} scale={[3.4, 3.4, 1]}>
          <spriteMaterial
            ref={haloMatRef}
            map={glowTexture}
            color="#FFE291"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>

        {/* Warm Gift Light */}
        <pointLight ref={giftLightRef} position={[0, 1.05, 0.4]} color="#FFD678" intensity={0} distance={9} decay={2} />

        {/* Radiant Light Beam rising out when opened */}
        <mesh position={[0, 2.2, 0]}>
          <cylinderGeometry args={[1.35, 0.42, 3.6, 20, 1, true]} />
          <meshBasicMaterial
            ref={beamMatRef}
            color="#FFE9A8"
            transparent
            opacity={0}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Rising Golden Sparkles */}
        <instancedMesh ref={sparklesRef} args={[null, null, sparkleCount]} visible={false}>
          <octahedronGeometry args={[1, 0]} />
          <meshBasicMaterial color="#FFF3C4" toneMapped={false} />
        </instancedMesh>

        {/* Gift Box Body */}
        <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.18, 0.92, 1.18]} />
          <meshStandardMaterial color="#A92038" roughness={0.42} metalness={0.12} />
        </mesh>

        {/* Glowing Inner Core (visible when lid opens!) */}
        <mesh position={[0, 0.84, 0]}>
          <boxGeometry args={[0.98, 0.16, 0.98]} />
          <meshBasicMaterial color="#FFF0B8" toneMapped={false} />
        </mesh>

        {/* Golden Vertical Ribbons on Body */}
        <mesh position={[0, 0.46, 0]}>
          <boxGeometry args={[1.22, 0.94, 0.19]} />
          <meshStandardMaterial color="#F6D889" metalness={0.78} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.46, 0]}>
          <boxGeometry args={[0.19, 0.94, 1.22]} />
          <meshStandardMaterial color="#F6D889" metalness={0.78} roughness={0.25} />
        </mesh>

        {/* Hinged Lid Pivot (back edge of the box) */}
        <group ref={lidPivotRef} position={[0, 0.92, -0.61]}>
          <group position={[0, 0.11, 0.61]}>
            {/* Lid Cap */}
            <mesh castShadow>
              <boxGeometry args={[1.3, 0.24, 1.3]} />
              <meshStandardMaterial color="#B82640" roughness={0.38} metalness={0.14} />
            </mesh>
            {/* Lid Gold Cross Ribbons */}
            <mesh>
              <boxGeometry args={[1.34, 0.26, 0.2]} />
              <meshStandardMaterial color="#F8DF98" metalness={0.8} roughness={0.22} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.2, 0.26, 1.34]} />
              <meshStandardMaterial color="#F8DF98" metalness={0.8} roughness={0.22} />
            </mesh>

            {/* Sculpted Ribbon Bow Loops on Top */}
            <group position={[0, 0.16, 0]}>
              {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((ang, idx) => (
                <mesh
                  key={idx}
                  position={[Math.cos(ang) * 0.2, 0.1, Math.sin(ang) * 0.2]}
                  rotation={[0, -ang, 0.42]}
                >
                  <torusGeometry args={[0.16, 0.048, 8, 18]} />
                  <meshStandardMaterial color="#FFE295" metalness={0.78} roughness={0.22} />
                </mesh>
              ))}
              {/* Center Bow Knot */}
              <mesh position={[0, 0.1, 0]}>
                <sphereGeometry args={[0.1, 10, 10]} />
                <meshStandardMaterial color="#FFF0BA" metalness={0.8} roughness={0.2} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
