import React from 'react';
import { X, Sparkles, Award } from 'lucide-react';
import { COLLECTIBLES } from '../data/worldData';
import { useGameStore } from '../store/useGameStore';
import { useTranslation } from '../i18n/translations';

export default function SecretDoorModal() {
  const show = useGameStore((s) => s.showSecretDoorModal);
  const close = useGameStore((s) => s.closeSecretDoorModal);
  const enterSecretWorld = useGameStore((s) => s.enterSecretWorld);
  const collectedItems = useGameStore((s) => s.collectedItems);
  const { t } = useTranslation();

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
              <span>{t('door.eyebrow')}</span>
            </div>
            <h2 id="secret-door-title" className="modal-title">
              {t('door.name')}
            </h2>
            <p className="modal-subtitle">{t('door.subtitle')}</p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={close}
            aria-label={t('common.close')}
          >
            <X size={18} />
          </button>
        </header>

        <p className="story-paragraph">{t('door.story')}</p>

        <div className="story-hint-box">
          <Sparkles size={19} color="#F4DCA4" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong style={{ color: '#F4DCA4', fontFamily: 'var(--font-heading)' }}>
              {t('door.rewardTitle')}
            </strong>
            <div style={{ marginTop: 4 }}>
              {t('door.relicsCount', {
                count: collectedItems.length,
                total: COLLECTIBLES.length,
              })}
            </div>
          </div>
        </div>

        <footer className="modal-footer" style={{ gap: 10 }}>
          <button type="button" className="hud-pill" onClick={close}>
            {t('door.stayVillage')}
          </button>
          <button type="button" className="btn-gold" onClick={enterSecretWorld}>
            {t('door.enterWorld')}
          </button>
        </footer>
      </div>
    </div>
  );
}
