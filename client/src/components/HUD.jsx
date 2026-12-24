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
  Globe,
} from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { useTranslation } from '../i18n/translations';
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
  const { t, language, toggleLanguage } = useTranslation();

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
            aria-label={t('hud.menu')}
          >
            <Home size={15} />
            <span>{t('hud.menu')}</span>
          </button>

          <div className="hud-progress-chip" title={t('hud.progressTitle')}>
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
            title={t('hud.inventory', { count: collectedItems.length })}
          >
            <Backpack size={15} />
            <span>{t('hud.inventory', { count: collectedItems.length })}</span>
          </button>

          <button
            type="button"
            className="hud-pill"
            onClick={() => openJournal('journal')}
            title={`${t('hud.journal')} (J)`}
          >
            <BookOpen size={15} />
            <span>{t('hud.journal')}</span>
          </button>

          <button
            type="button"
            className="hud-pill"
            onClick={toggleLanguage}
            title={t('settings.languageLabel')}
            aria-label="Toggle Language"
          >
            <Globe size={15} />
            <span>{language === 'en' ? 'EN / VI' : 'VI / EN'}</span>
          </button>

          <button
            type="button"
            className={`hud-pill hud-pill-icon ${showMiniMap ? 'active' : ''}`}
            onClick={toggleMiniMap}
            title={t('hud.toggleMap')}
            aria-label={t('hud.toggleMap')}
          >
            <Map size={16} />
          </button>

          <button
            type="button"
            className={`hud-pill hud-pill-icon ${soundEnabled ? 'active' : ''}`}
            onClick={toggleSound}
            title={soundEnabled ? t('common.soundOff') : t('common.soundOn')}
            aria-label={soundEnabled ? t('common.soundOff') : t('common.soundOn')}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          <button
            type="button"
            className="hud-pill hud-pill-icon"
            onClick={toggleSettings}
            title={t('hud.settings')}
            aria-label={t('hud.settings')}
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
            <span className="hud-key">WASD</span>
            {t('hud.walk')}
          </span>
          <span>
            <span className="hud-key">Drag</span>
            {t('hud.look')}
          </span>
          <span>
            <span className="hud-key">E</span>
            {t('hud.interact')}
          </span>
          <span>
            <span className="hud-key">J</span>
            {t('hud.journal')}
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
