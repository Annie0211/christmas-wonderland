import React from 'react';
import { X, Sparkles, Award } from 'lucide-react';
import { HIDDEN_DOOR, COLLECTIBLES } from '../data/worldData';
import { useGameStore } from '../store/useGameStore';

export default function SecretDoorModal() {
  const show = useGameStore((s) => s.showSecretDoorModal);
  const close = useGameStore((s) => s.closeSecretDoorModal);
  const collectedItems = useGameStore((s) => s.collectedItems);

  if (!show) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="secret-door-title"
      onClick={close}
    >
      <div
        className="magic-panel modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="modal-header">
          <div>
            <div className="modal-eyebrow">
              <Award size={14} />
              <span>Secret Discovery Unlocked</span>
            </div>
            <h2 id="secret-door-title" className="modal-title">
              {HIDDEN_DOOR.name}
            </h2>
            <p className="modal-subtitle">{HIDDEN_DOOR.subtitle}</p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={close}
            aria-label="Close Sanctum panel"
          >
            <X size={18} />
          </button>
        </header>

        <p className="story-paragraph">{HIDDEN_DOOR.story}</p>

        <div className="story-hint-box">
          <Sparkles size={19} color="#F4DCA4" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong style={{ color: '#F4DCA4', fontFamily: 'var(--font-heading)' }}>
              Title Earned: {HIDDEN_DOOR.rewardTitle}
            </strong>
            <div style={{ marginTop: 4 }}>
              Relics gathered: {collectedItems.length} of {COLLECTIBLES.length}. Step back
              to admire the awakened aurora constellation glowing inside the stone archway!
            </div>
          </div>
        </div>

        <footer className="modal-footer">
          <button type="button" className="btn-gold" onClick={close}>
            Admire the Sanctum
          </button>
        </footer>
      </div>
    </div>
  );
}
