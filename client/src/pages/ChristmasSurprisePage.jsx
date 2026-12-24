import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ArrowLeft, BookOpen, Globe, Heart, Music, RotateCcw, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { useTranslation } from '../i18n/translations';
import { useKeyboardControls } from '../hooks/useKeyboardControls';
import { soundEngine } from '../utils/soundEngine';
import NightSky from '../world3d/NightSky';
import AuroraEffect from '../world3d/AuroraEffect';
import Snowfall from '../world3d/Snowfall';
import GiantChristmasTree from '../world3d/GiantChristmasTree';
import VrmPlayerAvatar from '../world3d/VrmPlayerAvatar';
import LoadingScreen from '../components/LoadingScreen';
import { getSnowHeight } from '../world3d/surprise/snowTerrainMath';
import SnowyGround from '../world3d/surprise/SnowyGround';
import CelebrationEnvironment from '../world3d/surprise/CelebrationEnvironment';
import SurpriseSnowman from '../world3d/surprise/SurpriseSnowman';
import SantaSleighRig from '../world3d/surprise/SantaSleighRig';
import InteractiveGiftBox from '../world3d/surprise/InteractiveGiftBox';
import FireworksAndTitleSparks from '../world3d/surprise/FireworksAndTitleSparks';
import '../styles/hud.css';

const FADE_IN_DURATION = 1.6;
const GIFT_READY_TIME = 8.45;

/**
 * Computes responsive fixed-camera layout so the player character, tree, snowman,
 * sky sleigh, gift, storybook letter, and "MERRY CHRISTMAS" sky title frame cleanly.
 */
function computeLayout(width, height) {
  const aspect = width / Math.max(1, height);
  const isMobile = aspect < 1.15;

  if (isMobile) {
    const camZ = Math.min(28, Math.max(21, 17.2 / Math.max(0.55, aspect * 0.88)));
    const treeX = 4.9;
    const treeZ = -3.4;
    const snowX = 2.4;
    const snowZ = -0.8;
    const playerX = 1.2;
    const playerZ = 2.25;
    const giftX = -1.05;
    const giftZ = 1.85;
    return {
      isMobile: true,
      camPos: [0, 3.0, camZ],
      camLook: [0, 4.4, -4],
      camFov: 52,
      treePos: [treeX, getSnowHeight(treeX, treeZ) - 0.14, treeZ],
      treeScale: 0.6,
      snowmanPos: [snowX, getSnowHeight(snowX, snowZ) - 0.08, snowZ],
      snowmanScale: 0.78,
      playerPos: [playerX, getSnowHeight(playerX, playerZ) - 0.04, playerZ],
      playerRotY: -0.45,
      sleighStop: [-4.4, 8.2, -6.8],
      sleighScale: 0.76,
      giftPos: [giftX, getSnowHeight(giftX, giftZ) + 0.02, giftZ],
      titleWorldPos: [0, 9.6, -8.5],
      titleWidth: 10.6,
      titleHeight: 1.85,
    };
  }

  const treeX = 9.0;
  const treeZ = -2.8;
  const snowX = 5.4;
  const snowZ = -0.35;
  const playerX = 1.65;
  const playerZ = 2.15;
  const giftX = -1.15;
  const giftZ = 1.85;
  return {
    isMobile: false,
    camPos: [0, 2.65, 17.6],
    camLook: [0, 4.25, -5],
    camFov: 48,
    treePos: [treeX, getSnowHeight(treeX, treeZ) - 0.18, treeZ],
    treeScale: 0.78,
    snowmanPos: [snowX, getSnowHeight(snowX, snowZ) - 0.1, snowZ],
    snowmanScale: 0.94,
    playerPos: [playerX, getSnowHeight(playerX, playerZ) - 0.04, playerZ],
    playerRotY: -0.42,
    sleighStop: [-8.6, 7.6, -6.0],
    sleighScale: 0.96,
    giftPos: [giftX, getSnowHeight(giftX, giftZ) + 0.02, giftZ],
    titleWorldPos: [-0.8, 8.3, -8.5],
    titleWidth: 11.4,
    titleHeight: 1.98,
  };
}

function FixedCameraRig({ layout }) {
  const { camera } = useThree();
  useEffect(() => {
    camera.position.set(layout.camPos[0], layout.camPos[1], layout.camPos[2]);
    camera.fov = layout.camFov;
    camera.lookAt(layout.camLook[0], layout.camLook[1], layout.camLook[2]);
    camera.updateProjectionMatrix();
  }, [camera, layout]);
  return null;
}

function FloatingAmbientStardust({ quality, reducedMotion }) {
  const pointsRef = useRef();
  const count = quality === 'low' ? 45 : quality === 'balanced' ? 90 : 140;

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 42;
      arr[i * 3 + 1] = 0.8 + Math.random() * 17;
      arr[i * 3 + 2] = -3 - Math.random() * 20;
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    if (reducedMotion || !pointsRef.current) return;
    pointsRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.12) * 0.1;
  });

  return (
    <points ref={pointsRef} key={`stardust-${count}`}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={0.14}
        color="#FFE7A6"
        transparent
        opacity={0.74}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/**
 * Visible Main Player Character (preserves male/female selection) standing
 * in the Secret Christmas Plaza and able to walk around to approach the gift!
 * Uses walking animation only (no running animation).
 */
function SurprisePlayerAvatar({ layout, selectedCharacter, giftReady, giftOpened, onPlayerNearGift }) {
  const keysRef = useKeyboardControls();
  const modelPath = selectedCharacter === 'female' ? '/models/Me.vrm' : '/models/me1.vrm';
  const groupRef = useRef();
  const posRef = useRef(new THREE.Vector3(...layout.playerPos));
  const yawRef = useRef(layout.playerRotY);
  const velRef = useRef({ x: 0, z: 0 });
  const isMovingRef = useRef(false);
  const walkCycleRef = useRef(0);
  const speedRatioRef = useRef(0);
  const nearGiftRef = useRef(false);

  useEffect(() => {
    posRef.current.set(...layout.playerPos);
    yawRef.current = layout.playerRotY;
    velRef.current = { x: 0, z: 0 };
  }, [layout.playerPos, layout.playerRotY]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const keys = keysRef.current;
    const pos = posRef.current;

    const fwd = (keys.forward ? 1 : 0) - (keys.backward ? 1 : 0);
    const str = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    let targetVx = 0;
    let targetVz = 0;

    if (fwd !== 0 || str !== 0) {
      const len = Math.hypot(fwd, str);
      const speed = 4.6; // Gentle walking speed (no running animation)
      targetVx = (str / len) * speed;
      targetVz = (-fwd / len) * speed;
    }

    const smooth = 1 - Math.exp(-12 * dt);
    velRef.current.x += (targetVx - velRef.current.x) * smooth;
    velRef.current.z += (targetVz - velRef.current.z) * smooth;

    const curSpeed = Math.hypot(velRef.current.x, velRef.current.z);
    const moving = curSpeed > 0.16;
    isMovingRef.current = moving;
    speedRatioRef.current = curSpeed / 4.6;

    if (curSpeed > 0.02) {
      pos.x = THREE.MathUtils.clamp(pos.x + velRef.current.x * dt, -5.2, 5.8);
      pos.z = THREE.MathUtils.clamp(pos.z + velRef.current.z * dt, -3.5, 5.2);

      // Avoid clipping into the Christmas tree base or Snowman
      const dTree = Math.hypot(pos.x - layout.treePos[0], pos.z - layout.treePos[2]);
      if (dTree < 3.4 && dTree > 1e-4) {
        pos.x = layout.treePos[0] + ((pos.x - layout.treePos[0]) / dTree) * 3.4;
        pos.z = layout.treePos[2] + ((pos.z - layout.treePos[2]) / dTree) * 3.4;
      }

      if (Math.hypot(targetVx, targetVz) > 0.1) {
        const targetYaw = Math.atan2(targetVx, targetVz);
        let diff = targetYaw - yawRef.current;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        yawRef.current += diff * (1 - Math.exp(-10 * dt));
      }

      if (moving) {
        walkCycleRef.current += dt * Math.max(5.0, curSpeed * 1.45);
      }
    }

    const groundY = getSnowHeight(pos.x, pos.z) - 0.04;
    if (groupRef.current) {
      groupRef.current.position.set(pos.x, groundY, pos.z);
      groupRef.current.rotation.y = yawRef.current;
    }

    if (giftReady && !giftOpened && onPlayerNearGift) {
      const distGift = Math.hypot(pos.x - layout.giftPos[0], pos.z - layout.giftPos[2]);
      const isNear = distGift < 3.2;
      if (isNear !== nearGiftRef.current) {
        nearGiftRef.current = isNear;
        onPlayerNearGift(isNear);
      }
    }
  });

  const fallbackAvatar = (
    <group>
      <mesh position={[0, 0.92, 0]} castShadow>
        <coneGeometry args={[0.42, 1.15, 12]} />
        <meshStandardMaterial color="#213560" roughness={0.78} />
      </mesh>
      <mesh position={[0, 1.66, 0]} castShadow>
        <sphereGeometry args={[0.24, 14, 14]} />
        <meshStandardMaterial color="#F3DCC4" roughness={0.75} />
      </mesh>
    </group>
  );

  return (
    <group ref={groupRef} position={layout.playerPos} rotation={[0, layout.playerRotY, 0]}>
      <Suspense fallback={fallbackAvatar}>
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

function SurpriseTimelineController({
  elapsedRef,
  lightProgressRef,
  fadeVeilRef,
  animRunId,
  reducedMotion,
  onGiftReady,
}) {
  const giftReadyRef = useRef(false);

  useEffect(() => {
    if (reducedMotion) {
      elapsedRef.current = 10.0;
      lightProgressRef.current = 1;
      giftReadyRef.current = true;
      if (fadeVeilRef.current) fadeVeilRef.current.style.opacity = '0';
      onGiftReady(true);
    } else {
      elapsedRef.current = 0;
      lightProgressRef.current = 0;
      giftReadyRef.current = false;
      if (fadeVeilRef.current) fadeVeilRef.current.style.opacity = '1';
      onGiftReady(false);
    }
  }, [animRunId, reducedMotion, elapsedRef, lightProgressRef, fadeVeilRef, onGiftReady]);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    const t = elapsedRef.current;

    if (fadeVeilRef.current) {
      const veilOpacity = Math.max(0, 1 - t / FADE_IN_DURATION);
      const eased = veilOpacity * veilOpacity;
      fadeVeilRef.current.style.opacity = eased.toFixed(3);
      fadeVeilRef.current.style.pointerEvents = eased > 0.08 ? 'auto' : 'none';
    }

    lightProgressRef.current = THREE.MathUtils.clamp((t - 0.1) / 1.7, 0, 1);

    if (!giftReadyRef.current && t >= GIFT_READY_TIME) {
      giftReadyRef.current = true;
      onGiftReady(true);
    }
  });

  return null;
}

function TitlePositionProjector({ titleWorldPos, layout, onTitleScreenPos }) {
  const { camera, size } = useThree();
  const vec = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    vec.set(titleWorldPos[0], titleWorldPos[1], titleWorldPos[2]).project(camera);
    const x = ((vec.x + 1) / 2) * size.width;
    const y = ((-vec.y + 1) / 2) * size.height;
    onTitleScreenPos({ x: Math.round(x), y: Math.round(y), width: size.width, height: size.height });
  }, [camera, size.width, size.height, titleWorldPos, layout, vec, onTitleScreenPos]);

  return null;
}

function SurpriseScene({
  quality,
  selectedCharacter,
  animRunId,
  layout,
  reducedMotion,
  giftReady,
  giftOpened,
  fireworksStartTime,
  elapsedRef,
  onOpenGift,
  fadeVeilRef,
  onGiftReady,
  onTitleFormed,
  onGiftScreenPos,
  onTitleScreenPos,
  onPlayerNearGift,
}) {
  const setSceneReady = useGameStore((s) => s.setSceneReady);
  const lightProgressRef = useRef(reducedMotion ? 1 : 0);
  const santaHandWorldRef = useRef(
    new THREE.Vector3(layout.sleighStop[0], layout.sleighStop[1], layout.sleighStop[2])
  );

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setSceneReady(true));
    return () => window.cancelAnimationFrame(id);
  }, [setSceneReady]);

  return (
    <>
      <color attach="background" args={['#060C20']} />
      <fogExp2 attach="fog" args={['#0C1634', 0.01]} />

      <ambientLight intensity={0.52} color="#9BB4E3" />
      <hemisphereLight args={['#8AA2E2', '#1C294A', 0.76]} />
      <directionalLight
        position={[-16, 26, 14]}
        intensity={1.25}
        color="#DCE9FF"
        castShadow={quality !== 'low'}
        shadow-mapSize={[1024, 1024]}
      />

      <FixedCameraRig layout={layout} />
      <TitlePositionProjector
        titleWorldPos={layout.titleWorldPos}
        layout={layout}
        onTitleScreenPos={onTitleScreenPos}
      />
      <SurpriseTimelineController
        elapsedRef={elapsedRef}
        lightProgressRef={lightProgressRef}
        fadeVeilRef={fadeVeilRef}
        animRunId={animRunId}
        reducedMotion={reducedMotion}
        onGiftReady={onGiftReady}
      />

      {/* Aurora Night Sky & Falling Snow */}
      <NightSky quality={quality} />
      <AuroraEffect position={[0, 15.0, -34]} />
      <Snowfall quality={quality} />
      <FloatingAmbientStardust quality={quality} reducedMotion={reducedMotion} />

      {/* Snowy Rolling Ground + Rich Celebration Plaza, Cottages, Castle & Mountains */}
      <SnowyGround layout={layout} quality={quality} />
      <CelebrationEnvironment layout={layout} quality={quality} />

      {/* Right Side: GiantChristmasTree + Snowman */}
      <GiantChristmasTree
        position={layout.treePos}
        scale={layout.treeScale}
        lightProgressRef={lightProgressRef}
        showPlanter={false}
        showPresents
        showLight
        quality={quality}
      />
      <SurpriseSnowman
        position={layout.snowmanPos}
        rotationY={-0.36}
        scale={layout.snowmanScale}
        reducedMotion={reducedMotion}
      />

      {/* Selected Male/Female Player Character Visible & Walkable in the World */}
      <SurprisePlayerAvatar
        layout={layout}
        selectedCharacter={selectedCharacter}
        giftReady={giftReady}
        giftOpened={giftOpened}
        onPlayerNearGift={onPlayerNearGift}
      />

      {/* Scene A: Animated Santa Flying L->R in Night Sky, Stopping at Left Sky Corner */}
      <SantaSleighRig
        elapsedRef={elapsedRef}
        animRunId={animRunId}
        layout={layout}
        quality={quality}
        reducedMotion={reducedMotion}
        santaHandWorldRef={santaHandWorldRef}
      />

      {/* Scene A & B: Glowing Gift Dropped near Player, Interactive on Click / E */}
      <InteractiveGiftBox
        elapsedRef={elapsedRef}
        animRunId={animRunId}
        giftPos={layout.giftPos}
        santaHandWorldRef={santaHandWorldRef}
        isOpened={giftOpened}
        onOpenGift={onOpenGift}
        onScreenPosUpdate={onGiftScreenPos}
        quality={quality}
        reducedMotion={reducedMotion}
      />

      {/* Scene C: Fireworks + Sparks Gathering into "MERRY CHRISTMAS" (triggered after gift open) */}
      <FireworksAndTitleSparks
        elapsedRef={elapsedRef}
        fireworksStartTime={fireworksStartTime}
        animRunId={animRunId}
        titleWorldPos={layout.titleWorldPos}
        titleWidth={layout.titleWidth}
        titleHeight={layout.titleHeight}
        quality={quality}
        reducedMotion={reducedMotion}
        onTitleFormed={onTitleFormed}
      />
    </>
  );
}

export default function ChristmasSurprisePage() {
  const sceneReady = useGameStore((s) => s.sceneReady);
  const quality = useGameStore((s) => s.quality);
  const selectedCharacter = useGameStore((s) => s.selectedCharacter);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const returnToVillage = useGameStore((s) => s.returnToVillage);
  const { t, language, toggleLanguage } = useTranslation();

  const fadeVeilRef = useRef();
  const elapsedRef = useRef(0);

  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 720,
  }));

  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [animRunId, setAnimRunId] = useState(1);
  const [giftReady, setGiftReady] = useState(reducedMotion);
  const [giftOpened, setGiftOpened] = useState(false);
  const [letterOpen, setLetterOpen] = useState(false);
  const [fireworksStartTime, setFireworksStartTime] = useState(null);
  const [showSkyTitle, setShowSkyTitle] = useState(false);
  const [giftScreenPos, setGiftScreenPos] = useState(null);
  const [titleScreenPos, setTitleScreenPos] = useState(null);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [nearGift, setNearGift] = useState(false);

  const layout = useMemo(
    () => computeLayout(viewport.width, viewport.height),
    [viewport.width, viewport.height]
  );

  useEffect(() => {
    const onResize = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (e) => setReducedMotion(e.matches);
    setReducedMotion(mq.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    soundEngine.setTrackMode('secret');
    if (useGameStore.getState().soundEnabled) {
      soundEngine.setEnabled(true);
      if (soundEngine.isAudioBlocked()) {
        setAutoplayBlocked(true);
      }
    } else {
      setAutoplayBlocked(true);
    }

    return () => {
      document.body.style.cursor = 'auto';
      soundEngine.setTrackMode('village');
    };
  }, []);

  const handleOpenGift = useCallback(() => {
    if (giftOpened) return;
    setGiftOpened(true);
    setLetterOpen(true);
    setFireworksStartTime(elapsedRef.current);
    soundEngine.playGiftOpen();
    if (reducedMotion) {
      setShowSkyTitle(true);
    }
  }, [giftOpened, reducedMotion]);

  // Allow pressing E or Enter to open the gift once it lands
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code === 'KeyE' && giftReady && !giftOpened) {
        handleOpenGift();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [giftReady, giftOpened, handleOpenGift]);

  const handleTitleFormed = useCallback(() => {
    setShowSkyTitle(true);
  }, []);

  const handleReplay = useCallback(() => {
    setGiftOpened(false);
    setLetterOpen(false);
    setFireworksStartTime(null);
    setShowSkyTitle(false);
    setGiftReady(reducedMotion);
    setAnimRunId((n) => n + 1);
  }, [reducedMotion]);

  const handleManualPlayMusic = () => {
    soundEngine.tryResumeAudio();
    if (!soundEnabled) {
      toggleSound();
    }
    setAutoplayBlocked(false);
  };

  const titleAnchorTop = titleScreenPos
    ? Math.max(66, Math.min(titleScreenPos.y - 36, viewport.height * 0.22))
    : layout.isMobile
      ? 68
      : 74;
  const titleAnchorLeft = layout.isMobile
    ? '50%'
    : titleScreenPos
      ? `${Math.round(Math.max(viewport.width * 0.36, Math.min(viewport.width * 0.5, titleScreenPos.x)))}px`
      : '47%';

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      <LoadingScreen visible={!sceneReady} />

      <Canvas
        shadows={quality !== 'low'}
        dpr={quality === 'low' ? [0.75, 1] : [1, 1.65]}
        camera={{ position: layout.camPos, fov: layout.camFov, near: 0.2, far: 240 }}
        gl={{
          antialias: quality !== 'low',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
      >
        <Suspense fallback={null}>
          <SurpriseScene
            quality={quality}
            selectedCharacter={selectedCharacter}
            animRunId={animRunId}
            layout={layout}
            reducedMotion={reducedMotion}
            giftReady={giftReady}
            giftOpened={giftOpened}
            fireworksStartTime={fireworksStartTime}
            elapsedRef={elapsedRef}
            onOpenGift={handleOpenGift}
            fadeVeilRef={fadeVeilRef}
            onGiftReady={setGiftReady}
            onTitleFormed={handleTitleFormed}
            onGiftScreenPos={setGiftScreenPos}
            onTitleScreenPos={setTitleScreenPos}
            onPlayerNearGift={setNearGift}
          />
        </Suspense>
      </Canvas>

      {/* Warm White Glow Fade-In Veil */}
      <div
        ref={fadeVeilRef}
        className="surprise-warm-veil"
        style={{ opacity: reducedMotion ? 0 : 1 }}
        aria-hidden="true"
      />

      {/* HUD Layer */}
      <div className="hud-layer">
        <header className="hud-top">
          <div className="hud-top-left">
            <button type="button" className="hud-pill" onClick={returnToVillage}>
              <ArrowLeft size={15} />
              <span>{t('surprise.returnVillage')}</span>
            </button>
            <button type="button" className="hud-pill" onClick={handleReplay}>
              <RotateCcw size={14} />
              <span>{t('surprise.replayScene')}</span>
            </button>
            {giftOpened && !letterOpen && (
              <button type="button" className="hud-pill active" onClick={() => setLetterOpen(true)}>
                <BookOpen size={14} />
                <span>{t('surprise.readLetter')}</span>
              </button>
            )}
          </div>

          <nav className="hud-top-right">
            <button
              type="button"
              className="hud-pill"
              onClick={toggleLanguage}
              aria-label="Toggle Language"
            >
              <Globe size={14} />
              <span>{language === 'en' ? 'EN / VI' : 'VI / EN'}</span>
            </button>
            {autoplayBlocked && (
              <button
                type="button"
                className="btn-gold"
                onClick={handleManualPlayMusic}
                style={{ padding: '7px 14px', fontSize: '0.8rem' }}
              >
                <Music size={14} />
                <span>{t('common.playMusic')}</span>
              </button>
            )}
            <button
              type="button"
              className={`hud-pill ${soundEnabled ? 'active' : ''}`}
              onClick={() => {
                toggleSound();
                setAutoplayBlocked(false);
              }}
              aria-label={soundEnabled ? t('common.soundOff') : t('common.soundOn')}
            >
              {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
              <span>{soundEnabled ? t('common.soundOn') : t('common.soundOff')}</span>
            </button>
          </nav>
        </header>

        {/* Scene C: "MERRY CHRISTMAS" Fireworks Sky Title (triggered after gift is opened!) */}
        {giftOpened && showSkyTitle && (
          <div
            className={`surprise-sky-overlay ${layout.isMobile ? 'is-mobile' : ''}`}
            style={{ top: `${titleAnchorTop}px`, left: titleAnchorLeft }}
          >
            <div className={`surprise-title-wrap ${reducedMotion ? 'reduced' : ''}`}>
              <h1 className="surprise-merry-title">MERRY CHRISTMAS</h1>
            </div>
          </div>
        )}

        {/* Scene B: Elegant Storybook-Style Christmas Greeting Letter */}
        {giftOpened && letterOpen && (
          <div className="storybook-letter-wrap">
            <article className="storybook-letter-card" aria-label={t('surprise.letterEyebrow')}>
              <button
                type="button"
                className="storybook-letter-close"
                onClick={() => setLetterOpen(false)}
                aria-label={t('common.close')}
                title={t('surprise.admireSkyBtn')}
              >
                <X size={16} />
              </button>

              <div className="storybook-wax-seal" aria-hidden="true">
                <Sparkles size={16} />
              </div>

              <div className="storybook-letter-eyebrow">
                <span>{t('surprise.letterEyebrow')}</span>
              </div>

              <h2 className="storybook-letter-heading">
                {t('surprise.letterHeading')}
              </h2>

              <div className="storybook-letter-divider" aria-hidden="true">
                <span />
                <Heart size={13} color="#A92438" fill="#A92438" />
                <span />
              </div>

              <div className="storybook-letter-body">
                <p>{t('surprise.greetingBody')}</p>
              </div>

              <div className="storybook-letter-footer">
                <span className="storybook-letter-signature">
                  {t('surprise.greetingClosing')}
                </span>
                <button
                  type="button"
                  className="btn-gold"
                  onClick={() => setLetterOpen(false)}
                  style={{ padding: '7px 15px', fontSize: '0.78rem' }}
                >
                  <Sparkles size={14} />
                  <span>{t('surprise.admireSkyBtn')}</span>
                </button>
              </div>
            </article>
          </div>
        )}

        {/* Subtle bottom walking hint before gift is opened */}
        {!giftOpened && (
          <div className="hud-bottom-left" style={{ pointerEvents: 'none' }}>
            <div className="hud-controls-bar">{t('surprise.walkHint')}</div>
          </div>
        )}

        {/* Scene A->B: Interactive Gift Box Prompt once landed near player */}
        {giftReady && !giftOpened && giftScreenPos && (
          <button
            type="button"
            className="surprise-gift-trigger"
            style={{
              left: `${giftScreenPos.x}px`,
              top: `${giftScreenPos.y}px`,
              transform: nearGift ? 'translate(-50%, -50%) scale(1.06)' : 'translate(-50%, -50%)',
            }}
            onClick={handleOpenGift}
            aria-label={t('surprise.openGiftHint')}
          >
            <span className="surprise-gift-hitbox" aria-hidden="true" />
            <span className={`surprise-gift-hint ${reducedMotion ? 'reduced' : ''}`}>
              <Sparkles size={13} />
              <span>{t('surprise.openGiftHint')}</span>
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
