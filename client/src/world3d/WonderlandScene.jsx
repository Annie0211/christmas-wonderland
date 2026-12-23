import React, { useEffect } from 'react';
import { useGameStore } from '../store/useGameStore';
import NightSky from './NightSky';
import TerrainAndPaths from './TerrainAndPaths';
import GiantChristmasTree from './GiantChristmasTree';
import VillageBuildings from './VillageBuildings';
import LanternsAndLights from './LanternsAndLights';
import PineForest from './PineForest';
import Decorations from './Decorations';
import Snowfall from './Snowfall';
import PlayerCharacter from './PlayerCharacter';
import LocationMarkers from './LocationMarkers';
import Collectibles from './Collectibles';
import HiddenDoor from './HiddenDoor';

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
        intensity={1.15}
        color="#DCE8FF"
        castShadow={shadowsEnabled}
        shadow-mapSize-width={quality === 'high' ? 1024 : 512}
        shadow-mapSize-height={quality === 'high' ? 1024 : 512}
        shadow-camera-near={5}
        shadow-camera-far={120}
        shadow-camera-left={-42}
        shadow-camera-right={42}
        shadow-camera-top={42}
        shadow-camera-bottom={-42}
        shadow-bias={-0.0005}
      />

      {/* World Environment */}
      <NightSky quality={quality} />
      <TerrainAndPaths />
      <GiantChristmasTree />
      <VillageBuildings />
      <LanternsAndLights />
      <PineForest quality={quality} />
      <Decorations />
      <Snowfall quality={quality} />

      {/* Gameplay & Secrets */}
      <PlayerCharacter />
      <LocationMarkers />
      <Collectibles />
      <HiddenDoor />
    </>
  );
}
