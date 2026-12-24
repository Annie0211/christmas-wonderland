import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ArrowLeft, Heart, Sparkles, Volume2, VolumeX, Eye, EyeOff } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { useKeyboardControls } from '../hooks/useKeyboardControls';
import NightSky from '../world3d/NightSky';
import SecretArea from '../world3d/SecretArea';
import Snowfall from '../world3d/Snowfall';
import VrmPlayerAvatar from '../world3d/VrmPlayerAvatar';
import LoadingScreen from '../components/LoadingScreen';
import MusicManager from '../components/MusicManager';
import '../styles/hud.css';

function SecretPlayerController() {
  const keysRef = useKeyboardControls();
  const { camera, gl } = useThree();
  const selectedCharacter = useGameStore((s) => s.selectedCharacter);
  const modelPath = selectedCharacter === 'female' ? '/models/Me.vrm' : '/models/me1.vrm';

  const groupRef = useRef();
  const posRef = useRef(new THREE.Vector3(0, 0, 16));
  const velRef = useRef({ x: 0, z: 0 });
  const yawRef = useRef(Math.PI);
  const walkCycleRef = useRef(0);
  const isMovingRef = useRef(false);
  const speedRatioRef = useRef(0);
  const introTimerRef = useRef(0);

  const orbitRef = useRef({
    yaw: 0,
    pitch: 0.2,
    distance: 10.6,
    isDragging: false,
    lastX: 0,
    lastY: 0,
  });

  const camTargetRef = useRef(new THREE.Vector3(0, 0, 16));
  const camPosRef = useRef(new THREE.Vector3(-12, 8, 22));
  const camLookRef = useRef(new THREE.Vector3(0, 5.5, 0));

  useEffect(() => {
    const dom = gl.domElement;
    const onDown = (e) => {
      orbitRef.current.isDragging = true;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
    };
    const onMove = (e) => {
      if (!orbitRef.current.isDragging) return;
      const dx = e.clientX - orbitRef.current.lastX;
      const dy = e.clientY - orbitRef.current.lastY;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
      orbitRef.current.yaw -= dx * 0.0046;
      orbitRef.current.pitch = Math.max(0.08, Math.min(0.8, orbitRef.current.pitch + dy * 0.0046));
    };
    const onUp = () => {
      orbitRef.current.isDragging = false;
    };
    const onWheel = (e) => {
      orbitRef.current.distance = Math.max(5.5, Math.min(18, orbitRef.current.distance + e.deltaY * 0.006));
    };

    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    dom.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      dom.removeEventListener('wheel', onWheel);
    };
  }, [gl]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const keys = keysRef.current;
    const pos = posRef.current;
    const orbit = orbitRef.current;

    introTimerRef.current += dt;
    const inIntro = introTimerRef.current < 3.4;

    let targetVelX = 0;
    let targetVelZ = 0;
    if (!inIntro) {
      const fwd = (keys.forward ? 1 : 0) - (keys.backward ? 1 : 0);
      const str = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      if (fwd !== 0 || str !== 0) {
        const len = Math.hypot(fwd, str);
        const nf = fwd / len;
        const ns = str / len;
        const speed = keys.sprint ? 8.6 : 5.8;
        targetVelX = (-Math.sin(orbit.yaw) * nf + Math.cos(orbit.yaw) * ns) * speed;
        targetVelZ = (-Math.cos(orbit.yaw) * nf - Math.sin(orbit.yaw) * ns) * speed;
      }
    }

    const velSmooth = 1 - Math.exp(-13 * dt);
    velRef.current.x += (targetVelX - velRef.current.x) * velSmooth;
    velRef.current.z += (targetVelZ - velRef.current.z) * velSmooth;

    const curSpeed = Math.hypot(velRef.current.x, velRef.current.z);
    const moving = curSpeed > 0.18;
    isMovingRef.current = moving;
    speedRatioRef.current = curSpeed / 5.8;

    if (curSpeed > 0.02) {
      pos.x += velRef.current.x * dt;
      pos.z += velRef.current.z * dt;

      // Avoid Giant Tree base at (0,0) and keep inside valley radius
      const treeDist = Math.hypot(pos.x, pos.z);
      if (treeDist < 4.7 && treeDist > 1e-5) {
        pos.x = (pos.x / treeDist) * 4.7;
        pos.z = (pos.z / treeDist) * 4.7;
      } else if (treeDist > 29) {
        pos.x = (pos.x / treeDist) * 29;
        pos.z = (pos.z / treeDist) * 29;
      }

      if (Math.hypot(targetVelX, targetVelZ) > 0.1) {
        const targetYaw = Math.atan2(targetVelX, targetVelZ);
        let diff = targetYaw - yawRef.current;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        yawRef.current += diff * (1 - Math.exp(-11 * dt));
      }
      if (moving) {
        walkCycleRef.current += dt * Math.max(5.2, curSpeed * 1.42);
      }
    }

    if (groupRef.current) {
      groupRef.current.position.set(pos.x, 0, pos.z);
      groupRef.current.rotation.y = yawRef.current;
    }

    if (inIntro) {
      const p = introTimerRef.current / 3.4;
      const a = -0.55 + p * 0.9;
      const desired = new THREE.Vector3(Math.sin(a) * 21, 7.5 + Math.sin(p * Math.PI) * 2.5, Math.cos(a) * 21);
      const look = new THREE.Vector3(0, 5.2, 0);
      camPosRef.current.lerp(desired, 1 - Math.exp(-3.2 * dt));
      camLookRef.current.lerp(look, 1 - Math.exp(-3.2 * dt));
    } else {
      camTargetRef.current.lerp(pos, 1 - Math.exp(-12 * dt));
      const tx = camTargetRef.current.x;
      const tz = camTargetRef.current.z;
      const hDist = Math.cos(orbit.pitch) * orbit.distance;
      const vDist = Math.sin(orbit.pitch) * orbit.distance + 2.1;
      const desired = new THREE.Vector3(
        tx + Math.sin(orbit.yaw) * hDist,
        Math.max(1.35, vDist),
        tz + Math.cos(orbit.yaw) * hDist
      );
      const look = new THREE.Vector3(
        tx - Math.sin(orbit.yaw) * 1.4,
        2.65,
        tz - Math.cos(orbit.yaw) * 1.4
      );
      const smooth = 1 - Math.exp(-9.0 * dt);
      camPosRef.current.lerp(desired, smooth);
      camLookRef.current.lerp(look, smooth);
    }

    camera.position.copy(camPosRef.current);
    camera.lookAt(camLookRef.current);
  });

  return (
    <group ref={groupRef} position={[0, 0, 16]}>
      <Suspense fallback={null}>
        <VrmPlayerAvatar
          key={modelPath}
          modelPath={modelPath}
          isMovingRef={isMovingRef}
          walkCycleRef={walkCycleRef}
          isSitting={false}
          speedRatioRef={speedRatioRef}
        />
      </Suspense>
    </group>
  );
}

function SecretWorldScene({ quality }) {
  const setSceneReady = useGameStore((s) => s.setSceneReady);
  useEffect(() => {
    const id = window.requestAnimationFrame(() => setSceneReady(true));
    return () => window.cancelAnimationFrame(id);
  }, [setSceneReady]);

  return (
    <>
      <color attach="background" args={['#0B132B']} />
      <fogExp2 attach="fog" args={['#141D3D', 0.01]} />
      <ambientLight intensity={0.5} color="#9BB2E0" />
      <hemisphereLight args={['#8A9CE0', '#233252', 0.72]} />
      <directionalLight position={[-24, 34, -26]} intensity={1.15} color="#DCE8FF" castShadow={quality !== 'low'} />
      <NightSky quality={quality} />
      <SecretArea position={[0, 0, 0]} />
      <Snowfall quality={quality} />
      <SecretPlayerController />
    </>
  );
}

export default function SecretWorldPage() {
  const sceneReady = useGameStore((s) => s.sceneReady);
  const quality = useGameStore((s) => s.quality);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const returnToVillage = useGameStore((s) => s.returnToVillage);
  const [showGreeting, setShowGreeting] = useState(true);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      <LoadingScreen visible={!sceneReady} />

      <Canvas
        shadows={quality !== 'low'}
        dpr={quality === 'low' ? [0.75, 1] : [1, 1.65]}
        camera={{ position: [-12, 8, 22], fov: 58, near: 0.2, far: 240 }}
        gl={{ antialias: quality !== 'low', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.15 }}
      >
        <Suspense fallback={null}>
          <SecretWorldScene quality={quality} />
        </Suspense>
      </Canvas>

      {/* Top Controls: Return to Village + Sound + Greeting Toggle */}
      <div className="hud-layer">
        <header className="hud-top">
          <div className="hud-top-left">
            <button type="button" className="hud-pill" onClick={returnToVillage}>
              <ArrowLeft size={15} />
              <span>Return to Village</span>
            </button>
          </div>
          <nav className="hud-top-right">
            <button
              type="button"
              className="hud-pill"
              onClick={() => setShowGreeting((v) => !v)}
            >
              {showGreeting ? <EyeOff size={15} /> : <Eye size={15} />}
              <span>{showGreeting ? 'Hide Greeting' : 'Christmas Greeting'}</span>
            </button>
            <button
              type="button"
              className={`hud-pill hud-pill-icon ${soundEnabled ? 'active' : ''}`}
              onClick={toggleSound}
              aria-label={soundEnabled ? 'Mute Audio' : 'Enable Audio'}
            >
              {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>
          </nav>
        </header>

        {/* Meaningful Christmas Greeting Overlay */}
        {showGreeting && (
          <div
            style={{
              position: 'absolute',
              bottom: 24,
              left: '50%',
              transform: 'translateX(-50%)',
              maxWidth: 640,
              width: 'calc(100% - 32px)',
              pointerEvents: 'auto',
            }}
          >
            <div
              className="magic-panel"
              style={{
                padding: '20px 24px',
                textAlign: 'center',
                background: 'rgba(13, 22, 48, 0.84)',
                border: '1px solid rgba(244, 220, 164, 0.48)',
                borderRadius: 18,
                backdropFilter: 'blur(12px)',
                boxShadow: '0 12px 36px rgba(0, 0, 0, 0.5)',
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  color: '#F4DCA4',
                  fontSize: '0.82rem',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  marginBottom: 6,
                }}
              >
                <Sparkles size={14} />
                <span>Starlight Sanctum · Secret Christmas World</span>
                <Heart size={14} />
              </div>
              <h2
                style={{
                  margin: '0 0 8px',
                  fontSize: '1.45rem',
                  color: '#FFF7DF',
                  fontFamily: 'var(--font-heading, Georgia, serif)',
                }}
              >
                Merry Christmas &amp; Peaceful New Year ✨
              </h2>
              <p
                style={{
                  margin: 0,
                  color: 'rgba(243, 232, 210, 0.92)',
                  fontSize: '0.98rem',
                  lineHeight: 1.6,
                }}
              >
                Giữa bầu trời cực quang lấp lánh và tiếng chuông đêm Giáng Sinh an lành,
                chúc bạn và những người thân yêu luôn giữ được ngọn lửa ấm áp trong tim,
                bình an trong từng khoảnh khắc, mạnh mẽ vượt qua mọi thử thách và đón một năm mới tràn đầy yêu thương, hy vọng và những điều kỳ diệu.
              </p>
            </div>
          </div>
        )}
      </div>

      <MusicManager />
    </div>
  );
}
