import React, { Suspense, Component } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../store/useGameStore';
import LoadingScreen from '../components/LoadingScreen';
import HUD from '../components/HUD';
import LocationModal from '../components/LocationModal';
import NPCDialogue from '../components/NPCDialogue';
import JournalModal from '../components/JournalModal';
import SettingsModal from '../components/SettingsModal';
import SecretDoorModal from '../components/SecretDoorModal';
import WishModal from '../components/WishModal';
import StarlightMiniGameModal from '../components/StarlightMiniGameModal';
import MagicalSnowmanModal from '../components/MagicalSnowmanModal';
import NotificationToast from '../components/NotificationToast';
import MusicManager from '../components/MusicManager';
import WonderlandScene from '../world3d/WonderlandScene';
import '../styles/hud.css';
import '../styles/modals.css';

/**
 * Graceful WebGL Error Boundary fallback for weaker/unsupported devices
 */
class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'grid',
            placeItems: 'center',
            padding: 24,
            background: '#101B38',
          }}
        >
          <div className="magic-panel" style={{ padding: 32, maxWidth: 460, textAlign: 'center' }}>
            <h2 className="modal-title" style={{ marginBottom: 12 }}>
              3D Graphics Unavailable
            </h2>
            <p className="story-paragraph" style={{ fontSize: '1.05rem' }}>
              Your browser or device could not initialize WebGL for the 3D Christmas Village.
              Try enabling hardware acceleration or switching to Lite mode in Settings.
            </p>
            <button
              type="button"
              className="btn-gold"
              onClick={this.props.onReturn}
            >
              Return to Welcome Screen
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function WonderlandPage() {
  const sceneReady = useGameStore((s) => s.sceneReady);
  const quality = useGameStore((s) => s.quality);
  const returnToWelcome = useGameStore((s) => s.returnToWelcome);

  const dpr = quality === 'low' ? [0.75, 1] : quality === 'balanced' ? [1, 1.35] : [1, 1.75];

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      <LoadingScreen visible={!sceneReady} />

      <WebGLErrorBoundary onReturn={returnToWelcome}>
        <Canvas
          shadows={quality !== 'low'}
          dpr={dpr}
          camera={{ position: [0, 4.4, 26.1], fov: 58, near: 0.2, far: 240 }}
          gl={{
            antialias: quality !== 'low',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.12,
            powerPreference: 'high-performance',
          }}
        >
          <Suspense fallback={null}>
            <WonderlandScene />
          </Suspense>
        </Canvas>
      </WebGLErrorBoundary>

      <HUD />
      <LocationModal />
      <NPCDialogue />
      <JournalModal />
      <SettingsModal />
      <SecretDoorModal />
      <WishModal />
      <StarlightMiniGameModal />
      <MagicalSnowmanModal />
      <NotificationToast />
      <MusicManager />
    </div>
  );
}
