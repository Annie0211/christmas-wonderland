import React, { useEffect } from 'react';
import { useGameStore } from '../store/useGameStore';
import NightSky from './NightSky';
import AuroraEffect from './AuroraEffect';
import TerrainAndPaths from './TerrainAndPaths';
import GiantChristmasTree from './GiantChristmasTree';
import WishTree from './WishTree';
import VillageBuildings from './VillageBuildings';
import LanternsAndLights from './LanternsAndLights';
import PineForest from './PineForest';
import Decorations from './Decorations';
import Snowfall from './Snowfall';
import SnowFootprints from './SnowFootprints';
import NPCManager from './NPCManager';
import PlayerCharacter from './PlayerCharacter';
import LocationMarkers from './LocationMarkers';
import Collectibles from './Collectibles';
import HiddenDoor from './HiddenDoor';
import MagicalSnowman from './MagicalSnowman';

/**
 * Main 3D Scene Composition for Christmas Wonderland
 */
export default function WonderlandScene() {
  const quality = useGameStore((s) => s.quality);
  const setSceneReady = useGameStore((s) => s.setSceneReady);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      setSceneReady(true);
    });
    return () => window.cancelAnimationFrame(id);
  }, [setSceneReady]);

  const shadowsEnabled = quality !== 'low';

  return (
    <>
      {/* Dreamy Midnight Blue & Purple Atmospheric Fog */}
      <color attach="background" args={['#101B38']} />
      <fogExp2 attach="fog" args={['#182246', quality === 'low' ? 0.015 : 0.012]} />

      {/* Balanced Storybook Lighting */}
      <ambientLight intensity={0.48} color="#9BB2E0" />
      <hemisphereLight args={['#8A9CE0', '#233252', 0.68]} />

      {/* Moonlit Directional Light */}
      <directionalLight
        position={[-28, 38, -32]}
        intensity={1.18}
        color="#DCE8FF"
        castShadow={shadowsEnabled}
        shadow-mapSize-width={quality === 'high' ? 2048 : 1024}
        shadow-mapSize-height={quality === 'high' ? 2048 : 1024}
        shadow-camera-near={5}
        shadow-camera-far={120}
        shadow-camera-left={-44}
        shadow-camera-right={44}
        shadow-camera-top={44}
        shadow-camera-bottom={-44}
        shadow-bias={-0.0004}
      />

      {/* World Environment */}
      <NightSky quality={quality} />
      {quality !== 'low' && <AuroraEffect position={[0, 32, -88]} />}
      <TerrainAndPaths quality={quality} />
      <GiantChristmasTree quality={quality} />
      <WishTree />
      <VillageBuildings />
      <LanternsAndLights quality={quality} />
      <PineForest quality={quality} />
      <Decorations />
      <Snowfall quality={quality} />
      <SnowFootprints />

      {/* Gameplay & Secrets */}
      <NPCManager />
      <PlayerCharacter />
      <LocationMarkers />
      <Collectibles />
      <MagicalSnowman />
      <HiddenDoor />
    </>
  );
}
