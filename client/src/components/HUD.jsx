import React from 'react';
import {
  Home,
  BookOpen,
  Backpack,
  Map,
  Volume2,
  VolumeX,
  Settings,
  Sparkles,
} from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import InventoryBar from './InventoryBar';
import InteractionPrompt from './InteractionPrompt';
import MiniMap from './MiniMap';

export default function HUD() {
  const returnToWelcome = useGameStore((s) => s.returnToWelcome);
  const openJournal = useGameStore((s) => s.openJournal);
  const toggleMiniMap = useGameStore((s) => s.toggleMiniMap);
  const showMiniMap = useGameStore((s) => s.showMiniMap);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const toggleSettings = useGameStore((s) => s.toggleSettings);
  const collectedItems = useGameStore((s) => s.collectedItems);
  const discoveredLocations = useGameStore((s) => s.discoveredLocations);
  const secretDoorUnlocked = useGameStore((s) => s.secretDoorUnlocked);
  const getExplorationPercent = useGameStore((s) => s.getExplorationPercent);

  // Trigger re-computation cleanly when progress changes
  const progressPct = getExplorationPercent();
  void discoveredLocations;
  void secretDoorUnlocked;

  return (
    <div className="hud-layer">
      {/* Top Floating Bar */}
      <header className="hud-top">
        <div className="hud-top-left">
          <button
            type="button"
            className="hud-pill"
            onClick={returnToWelcome}
            aria-label="Return to Main Menu"
          >
            <Home size={15} />
            <span>Menu</span>
          </button>

          <div className="hud-progress-chip" title="Overall Wonderland Exploration Progress">
            <Sparkles size={14} />
            <span>{progressPct}%</span>
            <div className="hud-progress-bar">
              <div className="hud-progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
        </div>

        <nav className="hud-top-right" aria-label="Wonderland Navigation Controls">
          <button
            type="button"
            className="hud-pill"
            onClick={() => openJournal('inventory')}
            title="Inventory (I)"
          >
            <Backpack size={15} />
            <span>Inventory ({collectedItems.length}/3)</span>
          </button>

          <button
            type="button"
            className="hud-pill"
            onClick={() => openJournal('journal')}
            title="Discovery Journal (J)"
          >
            <BookOpen size={15} />
            <span>Journal</span>
          </button>

          <button
            type="button"
            className={`hud-pill hud-pill-icon ${showMiniMap ? 'active' : ''}`}
            onClick={toggleMiniMap}
            title="Toggle Mini-Map (M)"
            aria-label="Toggle Mini-Map"
          >
            <Map size={16} />
          </button>

          <button
            type="button"
            className={`hud-pill hud-pill-icon ${soundEnabled ? 'active' : ''}`}
            onClick={toggleSound}
            title={soundEnabled ? 'Mute Audio' : 'Enable Audio'}
            aria-label={soundEnabled ? 'Mute Audio' : 'Enable Audio'}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          <button
            type="button"
            className="hud-pill hud-pill-icon"
            onClick={toggleSettings}
            title="Settings"
            aria-label="Open Settings"
          >
            <Settings size={16} />
          </button>
        </nav>
      </header>

      {/* Bottom Left: Quick Inventory + Subtle Controls Hint */}
      <div className="hud-bottom-left">
        <InventoryBar />
        <div className="hud-controls-bar">
          <span>
            <span className="hud-key">WASD</span>Walk
          </span>
          <span>
            <span className="hud-key">Drag</span>Look
          </span>
          <span>
            <span className="hud-key">E</span>Interact
          </span>
          <span>
            <span className="hud-key">J</span>Journal
          </span>
        </div>
      </div>

      {/* Bottom Center: Dynamic Interaction Prompt */}
      <InteractionPrompt />

      {/* Bottom Right: Live Mini-Map */}
      <MiniMap />
    </div>
  );
}
